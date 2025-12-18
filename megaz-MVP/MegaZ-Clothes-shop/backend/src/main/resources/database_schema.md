# MegaZ 데이터베이스 스키마 문서

## 개요
MegaZ 의류 쇼핑몰의 데이터베이스 스키마 구조를 정리한 문서입니다.

## 데이터베이스 정보
- **DBMS**: MySQL 8.0
- **데이터베이스명**: `megaz_db`
- **문자셋**: UTF-8
- **DDL 자동 생성**: `hibernate.ddl-auto: update` (개발 환경)

---

## 테이블 목록

1. [users](#1-users-테이블) - 사용자 정보
2. [products](#2-products-테이블) - 상품 정보
3. [orders](#3-orders-테이블) - 주문 정보

---

## 1. users 테이블

사용자(회원 및 관리자) 정보를 저장하는 테이블입니다.

### 테이블 구조

| 컬럼명 | 타입 | 제약조건 | 설명 |
|--------|------|----------|------|
| `id` | BIGINT | PRIMARY KEY, AUTO_INCREMENT | 사용자 고유 ID |
| `username` | VARCHAR(255) | NOT NULL, UNIQUE | 이메일 주소 (로그인 ID) |
| `password` | VARCHAR(255) | NOT NULL | 암호화된 비밀번호 (BCrypt) |
| `role` | VARCHAR(255) | NOT NULL | 사용자 권한 (`ROLE_USER`, `ROLE_ADMIN`) |
| `region` | VARCHAR(255) | NULL | 지역 정보 (`KR`, `GLOBAL`) |

### 인덱스
- PRIMARY KEY: `id`
- UNIQUE: `username`

### 관계
- **1:N** → `orders` (한 사용자는 여러 주문을 가질 수 있음)

### 예시 데이터
```sql
-- 관리자 계정
username: 'admin01'
password: '$2b$12$mdyw83TqiCBmbNb47lTsN.g4EHjTz3xGJC.7mA24fsGq9Era5wc5e' (원본: Admin12#$)
role: 'ROLE_ADMIN'
region: 'KR'
```

---

## 2. products 테이블

상품 정보를 저장하는 테이블입니다.

### 테이블 구조

| 컬럼명 | 타입 | 제약조건 | 설명 |
|--------|------|----------|------|
| `id` | BIGINT | PRIMARY KEY, AUTO_INCREMENT | 상품 고유 ID |
| `name` | VARCHAR(255) | NOT NULL | 상품명 |
| `price` | BIGINT | NOT NULL | 상품 가격 (원) |
| `stock` | INT | NOT NULL | 재고 수량 |
| `image_url` | VARCHAR(255) | NULL | 상품 이미지 URL 경로 |
| `description` | VARCHAR(1000) | NULL | 상품 설명 |

### 인덱스
- PRIMARY KEY: `id`

### 관계
- **1:N** → `orders` (한 상품은 여러 주문에 포함될 수 있음)

### 비즈니스 로직
- `decreaseStock(quantity)`: 재고 감소 (주문 시)
- `increaseStock(quantity)`: 재고 증가 (주문 취소 시)
- `update(...)`: 상품 정보 업데이트

---

## 3. orders 테이블

주문 정보를 저장하는 테이블입니다.

### 테이블 구조

| 컬럼명 | 타입 | 제약조건 | 설명 |
|--------|------|----------|------|
| `id` | BIGINT | PRIMARY KEY, AUTO_INCREMENT | 주문 고유 ID |
| `user_id` | BIGINT | NOT NULL, FOREIGN KEY | 주문한 사용자 ID (users.id 참조) |
| `product_id` | BIGINT | NOT NULL, FOREIGN KEY | 주문한 상품 ID (products.id 참조) |
| `quantity` | INT | NOT NULL | 주문 수량 |
| `status` | VARCHAR(50) | NOT NULL, DEFAULT 'ORDERED' | 주문 상태 (`ORDERED`, `CANCELED`) |
| `order_date` | DATETIME | NULL | 주문 일시 |

### 인덱스
- PRIMARY KEY: `id`
- FOREIGN KEY: `user_id` → `users(id)` ON DELETE CASCADE
- FOREIGN KEY: `product_id` → `products(id)` ON DELETE CASCADE
- INDEX: `idx_user_id` (사용자별 주문 조회 최적화)
- INDEX: `idx_product_id` (상품별 주문 조회 최적화)
- INDEX: `idx_order_date` (날짜별 주문 조회 최적화)

### 관계
- **N:1** → `users` (여러 주문이 한 사용자에 속함)
- **N:1** → `products` (여러 주문이 한 상품에 속함)

### 비즈니스 로직
- `cancel()`: 주문 취소 시 상태 변경 및 상품 재고 복구

### 주문 상태 (OrderStatus Enum)
- `ORDERED`: 주문 완료
- `CANCELED`: 주문 취소

---

## ERD (Entity Relationship Diagram)

```
┌─────────────┐
│   users     │
├─────────────┤
│ id (PK)     │◄────┐
│ username    │     │
│ password    │     │
│ role        │     │
│ region      │     │
└─────────────┘     │
                    │
┌─────────────┐     │
│  products   │     │
├─────────────┤     │
│ id (PK)     │◄────┼──┐
│ name        │     │  │
│ price       │     │  │
│ stock       │     │  │
│ image_url   │     │  │
│ description │     │  │
└─────────────┘     │  │
                    │  │
┌─────────────┐     │  │
│   orders    │     │  │
├─────────────┤     │  │
│ id (PK)     │     │  │
│ user_id(FK) ├─────┘  │
│ product_id  ├────────┘
│ quantity    │
│ status      │
│ order_date  │
└─────────────┘
```

---

## 데이터 무결성 규칙

### 외래 키 제약조건
- `orders.user_id` → `users.id` (CASCADE DELETE)
- `orders.product_id` → `products.id` (CASCADE DELETE)

### 비즈니스 규칙
1. **재고 관리**: 주문 시 재고가 부족하면 예외 발생
2. **주문 취소**: 취소 시 상품 재고가 자동으로 복구됨
3. **사용자 권한**: `ROLE_ADMIN`은 관리자, `ROLE_USER`는 일반 사용자

---

## 샘플 데이터

### 초기 관리자 계정
- **Username**: `admin01`
- **Password**: `Admin12#$` (BCrypt 해시로 저장됨)
- **Role**: `ROLE_ADMIN`
- **Region**: `KR`

### 초기 상품 데이터
10개의 샘플 상품이 `sample_data.sql`에 포함되어 있습니다:
- 티셔츠 (2개)
- 신발 (4개)
- 재킷 (2개)
- 청바지 (2개)

---

## 마이그레이션 및 스키마 관리

### 현재 설정
- **Hibernate DDL**: `update` 모드 (자동 스키마 업데이트)
- **초기화 스크립트**: `sample_data.sql` (Docker 컨테이너 시작 시 실행)

### 스키마 변경 시 주의사항
1. 프로덕션 환경에서는 `ddl-auto: validate` 또는 `none` 사용 권장
2. 스키마 변경 시 마이그레이션 스크립트 작성 필요
3. 외래 키 관계 변경 시 데이터 무결성 확인 필요

---

## 성능 최적화

### 인덱스 전략
- `orders` 테이블에 사용자별, 상품별, 날짜별 인덱스 추가
- 자주 조회되는 컬럼에 인덱스 적용

### 쿼리 최적화 권장사항
- 사용자별 주문 조회: `idx_user_id` 활용
- 상품별 주문 통계: `idx_product_id` 활용
- 기간별 주문 조회: `idx_order_date` 활용

---

## 보안 고려사항

1. **비밀번호**: BCrypt 해시 알고리즘 사용
2. **SQL Injection 방지**: JPA/Hibernate 사용으로 자동 방지
3. **권한 관리**: Spring Security를 통한 역할 기반 접근 제어

---

## 향후 확장 가능성

### 추가 가능한 테이블
- `cart` (장바구니)
- `order_items` (주문 상세 항목 - 현재는 1:1 관계)
- `categories` (상품 카테고리)
- `reviews` (상품 리뷰)
- `payments` (결제 정보)
- `addresses` (배송지 정보)

### 샤딩 전략
- `users.region` 필드를 활용한 지역별 데이터 분리
- 향후 `db-kr`, `db-global` 등 물리적 DB 분리 가능

