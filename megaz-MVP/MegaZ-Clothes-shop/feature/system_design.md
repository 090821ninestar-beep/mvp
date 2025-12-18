# MegaZ 시스템 설계 및 아키텍처 (System Architecture & Design)

본 문서는 글로벌 쇼핑몰 "MegaZ"의 인프라 및 백엔드 시스템 설계를 다룹니다.
**3티어 아키텍처**, **정적/동적 자원 분리**, **도커 컨테이너화**, 그리고 **물리적 데이터 분리**를 핵심 원칙으로 설계되었습니다.

---

## 1. 전체 시스템 아키텍처 (System Architecture)

시스템은 클라이언트(Frontend), 서버(Backend), 데이터베이스(Database)의 3계층으로 구성되며, 모든 컴포넌트는 Docker Container로 실행됩니다.

### 아키텍처 다이어그램 (Conceptual)

```mermaid
graph TD
    subgraph "Client Layer"
        User[Customer (Browser)]
        Admin[Admin (Browser)]
    end

    subgraph "Presentation Layer (Docker)"
        FE_Shop["Shop Frontend (Nginx + React)\nPort: 80"]
        FE_Admin["Admin Frontend (Nginx + React)\nPort: 8080"]
    end

    subgraph "Application Layer (Docker)"
        LB[Load Balancer / Gateway]
        API["Backend API Server (Spring Boot / Node.js)"]
    end

    subgraph "Data Layer (Docker)"
        DB_KR[("Database (KR)\nPostgreSQL")]
        DB_Global[("Database (Global)\nPostgreSQL")]
    end

    User -->|HTTP/80| FE_Shop
    Admin -->|HTTP/8080| FE_Admin
    
    FE_Shop -->|/api/*| API
    FE_Admin -->|/api/*| API
    
    API -->|Routing Strategy| DB_KR
    API -->|Routing Strategy| DB_Global
```

---

## 2. 계층별 역할 분리 (Role Definitions)

### A. Frontend (Presentation Layer)
- **기술 스택**: React.js (SPA), Nginx (Web Server)
- **역할**:
  - UI 렌더링 및 UX 인터랙션 제공.
  - 정적 자원(HTML, CSS, JS, Images) 제공.
  - API 자원에 대한 비동기 요청 (Fetch/Axios).
  - **정적/동적 분리**: Nginx가 정적 파일을 직접 서빙하고, `/api`로 시작하는 요청만 백엔드로 리버스 프록시(Reverse Proxy) 합니다.

### B. Backend (Application Layer)
- **기술 스택**: Java (Spring Boot)
- **역할**:
  - 비즈니스 로직 수행 (주문, 재고 관리, 회원 로직).
  - 인증(Authentication) 및 인가(Authorization) 처리.
  - 데이터베이스 트랜잭션 관리.
  - DB 라우팅 (한국/해외 분기 처리).

### C. Database (Data Layer)
- **기술 스택**: MySQL
- **역할**:
  - 영구적인 데이터 저장.
  - 관계형 데이터 무결성 보장.
  - 국가별 물리적 데이터 격리.

---

## 3. 판매 페이지 vs 관리자 페이지 구성

두 서비스는 **서로 다른 포트**와 **서로 다른 목적**을 가지므로, 별도의 웹 서버 컨테이너로 구성합니다.

| 구분 | 판매 페이지 (Customer Shop) | 관리자 페이지 (Admin Dashboard) |
| :--- | :--- | :--- |
| **Port** | `80` (HTTP 기본 포트) | `8080` |
| **접근 대상** | 일반 고객 (비회원/회원) | 내부 운영자 (관리자 계정) |
| **주요 기능** | 상품 조회, 구매, 장바구니 | 회원별 주문 조회, 매출 현황, 상품 관리 |
| **UI 특징** | UX/디자인 중심, 반응형 웹 | 데이터 그리드, 차트 중심, 데스크탑 최적화 |
| **Docker** | `z-shop-frontend` 컨테이너 | `z-admin-frontend` 컨테이너 |

---

## 4. 한국/해외 고객 DB 분리 전략 (Data Sharding Strategy)

요구사항인 **"물리적 데이터 분리"**를 위해 어플리케이션 레벨의 **샤딩(Sharding)** 또는 **DB 라우팅**을 적용합니다.

### 분리 전략
1. **DB 인스턴스 분리**: `db-kr`(한국)과 `db-global`(해외) 두 개의 컨테이너를 실행합니다.
2. **라우팅 기준 (Routing Key)**:
   - **회원가입 시**: 사용자가 선택한 `국가(Country Code)` 정보를 기반으로 저장할 DB를 결정합니다.
   - **로그인 시**: 이메일/ID 조회 시 메타데이터 서버(또는 캐시)를 경유하거나, 로그인 요청 시 지역 선택을 받습니다. (단순화를 위해 요청 헤더의 `X-Region` 또는 User Context 활용)
   - **관리자 조회 시**: 관리자는 필요에 따라 두 DB 데이터를 모두 조회(Aggregation)하거나, 특정 지역을 선택하여 조회합니다.

### 구현 방식 (Backend)
- **Multi-DataSource**: 백엔드 애플리케이션에 2개의 DataSource(`primary(kr)`, `secondary(global)`)를 등록합니다.
- **AbstractRoutingDataSource**: 런타임에 트랜잭션 컨텍스트(지역 정보)에 따라 동적으로 사용할 DataSource를 결정합니다.

---

## 5. 재고 관리 및 동시성 제어 (Inventory & Concurrency)

쇼핑몰의 핵심인 재고 정확성을 위해 동시성 처리가 필수적입니다.

### 문제 상황
- 재고가 1개 남았을 때, 고객 A와 B가 동시에 "구매" 버튼을 누르면 둘 다 성공하여 재고가 -1이 되는 **Race Condition** 발생 가능.

### 해결 전략: DB 락 (Database Locking)
가장 보편적이고 안정적인 **비관적 락(Pessimistic Lock)** 또는 **원자적 업데이트 쿼리**를 사용합니다.

#### 시나리오 1: 단순 원자적 업데이트 (추천)
DB의 `UPDATE` 문은 기본적으로 해당 행(Row)에 Lock을 걺을 이용합니다.
```sql
UPDATE products 
SET stock = stock - 1 
WHERE id = :productId AND stock > 0;
```
- **결과**: `affected row count`가 1이면 성공, 0이면 재고 부족으로 실패 처리.
- **장점**: 별도의 Lock 설정 없이 DB 엔진의 일관성 이용, 성능 우수.

#### 시나리오 2: 상품 상태 표시 로직
- 판매 페이지는 정확한 수량 대신 상태만 표시하므로, 조회 시 `stock > 0` 여부만 `boolean`으로 반환합니다.
- API 응답 예시: `{"status": "AVAILABLE"}` or `{"status": "SOLD_OUT"}`

---

## 6. 인증/인가 구조 (Authentication w/ JWT)

### 인증 프로세스
1. **로그인**: `POST /auth/login` → ID/PW 검증 → DB 확인 → 유효하면 **AccessToken(JWT)** 발급.
2. **요청 인증**: 클라이언트는 API 요청 시 Header에 `Authorization: Bearer {token}` 포함.
3. **토큰 검증**: 백엔드 인터셉터/필터에서 JWT 서명 검증 및 만료 확인.

### 권한 분리 (Authorization)
- JWT Payload 내에 `role` 클레임 포함 (`ROLE_USER`, `ROLE_ADMIN`).
- **판매 페이지 API**: `ROLE_USER` 이상 접근 가능 (일부 비로그인 허용).
- **관리자 페이지 API**: `ROLE_ADMIN` 필수.

---

## 7. 주요 API 명세 (Key API Specs)

### 7.1 인증 (Authentication)
*   `POST /api/auth/signup`: 회원 가입 (DB 분기 저장)
*   `POST /api/auth/login`: 로그인 (JWT 발급)

### 7.2 상품 (Product)
*   `GET /api/products`: 상품 목록 조회 (재고 상태 포함)

### 7.3 주문 (Order)
*   `POST /api/orders`: 주문 생성
*   `POST /api/orders/{orderId}/cancel`: 주문 취소 (본인 또는 Admin 권한 필요)
*   `DELETE /api/orders/{orderId}`: 취소된 주문 삭제 (CANCELED 상태만 가능, 본인 또는 Admin 권한 필요)
*   `GET /api/orders/my`: 내 주문 목록 조회 (총 구매 금액 표시)

### 7.4 관리자 (Admin)
*   `GET /api/admin/all`: 전체 주문 목록 조회 (총 매출 금액 표시)
*   `GET /api/admin/search?username={username}`: 특정 사용자 주문 검색
*   `GET /api/admin/users/{userId}`: 특정 사용자 ID로 주문 검색

### 7.5 주요 화면 구성 (Frontend Pages)
*   **HomePage (`/`)**: 상품 목록 표시 ("SOLD OUT" 표시, 재고 수량 숨김), 로그인 상태에 따라 GNB 변경
*   **LoginPage (`/login`)**: 아이디/비밀번호 입력, JWT 토큰 발급 및 저장
*   **SignupPage (`/signup`)**: 회원가입 폼 (Region 선택 포함)
*   **MyPage (`/my`)**: 내 주문 내역 확인, 총 구매 금액 표시, 주문 취소(ORDERED) 및 내역 삭제(CANCELED) 기능
*   **AdminLogin (`/admin`)**: 관리자 전용 로그인 페이지
*   **Dashboard (`/admin/dashboard`)**:
    *   주문 관리: 전체 주문 목록/검색, 주문 취소(Admin 권한), 총 매출 확인, 취소된 주문 내역 삭제
    *   상품 관리: 상품 목록/등록/수정/삭제, 재고 관리

---

## 8. 배포 및 인프라 전략 (Deployment Infrastructure)

시스템은 **Docker 컨테이너 기반**을 기본으로 하되, 레거시 환경이나 베어메탈 서버(Bare Metal)에서의 **직접 구동(Nginx/Tomcat)** 또한 지원하도록 설계합니다.

### A. Docker 컨테이너 전략 (Recommended)
`docker-compose` 또는 Kubernetes를 활용한 표준 배포 방식입니다.
1. **Frontend**: `nginx:alpine` 이미지 기반으로 빌드된 정적 파일 서빙.
2. **Backend**: `openjdk:17-slim` 또는 `node:18-alpine` 기반 실행.
3. **Database**: 공식 PostgreSQL 이미지 사용.

### B. 전통적 배포 전략 (Traditional / On-Premise)
도커를 사용할 수 없는 환경을 위해 **단일 서버(Single Server)**에서 Nginx 설정을 통해 두 서비스를 운영하는 방법을 지원합니다. 서버를 2대 구축할 필요 없이, Nginx의 **Virtual Host** 기능을 사용하여 포트별로 서비스를 분리합니다.

#### 1. Nginx 설정 예시 (`/etc/nginx/conf.d/megaz.conf`)
하나의 서버에서 포트 80(쇼핑몰)과 8080(관리자)을 동시에 서비스하는 설정입니다.

```nginx
# 1. 판매 페이지 (Shop) - Port 80
server {
    listen 80;
    server_name localhost;

    # 판매 페이지 정적 파일 경로 (React Build 결과물)
    root /var/www/megaz/shop;
    index index.html;

    location / {
        try_files $uri $uri/ /index.html;
    }

    # 백엔드 API 프록시 (Localhost의 3000번 포트로 전달)
    location /api {
        proxy_pass http://localhost:3000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }
}

# 2. 관리자 페이지 (Admin) - Port 8080
server {
    listen 8080;
    server_name localhost;

    # 관리자 페이지 정적 파일 경로 (React Build 결과물)
    root /var/www/megaz/admin;
    index index.html;

    location / {
        try_files $uri $uri/ /index.html;
    }

    # 백엔드 API 프록시
    location /api {
        proxy_pass http://localhost:3000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }
}
```

#### 2. 배포 디렉토리 구조
```bash
/var/www/megaz/
├── shop/      # Shop Frontend `npm run build` 결과물 (dist 폴더 내용)
└── admin/     # Admin Frontend `npm run build` 결과물 (dist 폴더 내용)

/opt/megaz/
└── backend/
    └── app.jar # Spring Boot 실행 파일
```

#### 3. 실행 방법
1. **Frontend**: 위 Nginx 설정 적용 후 Nginx 재시작 (`sudo systemctl restart nginx`).
2. **Backend**: `java -jar app.jar` 명령어로 실행 (3000번 포트 점유).
3. **Database**: 로컬 또는 원격 MySQL 실행.

---

## 9. UI/UX 디자인 방향성 (Design Guidelines)

**"무신사(Musinsa)"** 스타일의 모던하고 심플한 패션 커머스 UX를 지향합니다.

### 디자인 키워드
- **Monochrome & Minimal**: 블랙/화이트/그레이 중심의 절제된 컬러 팔레트 사용.
- **Image-Centric**: 텍스트를 줄이고, 고화질 상품 이미지를 강조하는 레이아웃.
- **Typography**: 가독성 높은 산세리프(San-serif) 폰트 (예: Pretendard, Inter) 사용.

### 페이지별 특징
1. **판매 페이지 (Customer)**
   - **헤더**: 로고와 핵심 메뉴(카테고리, 검색, 장바구니)만 간결하게 배치.
   - **메인**: 큰 배너 슬라이더 + 그리드 형태의 상품 큐레이션.
   - **상품 상세**: Sticky 구매 버튼, 대형 이미지 스크롤, 직관적인 옵션 선택.
2. **관리자 페이지 (Admin)**
   - **대시보드**: 데이터 시각화(차트) 위주의 깔끔한 카드 UI.
   - **테이블**: 조밀하지만 가독성 있는 데이터 그리드 (무한 스크롤 대신 페이지네이션).

---

## 10. 로컬 환경 실행 흐름 (Execution Flow)

1. **소스 코드 클론 및 환경 설정**: `.env` 파일에 DB 비밀번호 등 설정.
2. **빌드 (Build)**:
   - Frontend Shop/Admin 각각 `npm run build` → `./dist` 생성.
      - Shop Pages: `HomePage`, `LoginPage`, `SignupPage`, `MyPage`
      - Admin Pages: `AdminLogin`, `Dashboard`
   - Backend `gradle build` or `npm run build`.
3. **실행 (선택)**:
   - **Docker**: `docker-compose up -d --build`
   - **Manual**:
     - DB 실행 (로컬 PostgreSQL)
     - Backend 실행 (`java -jar ...`)
     - Frontend 실행 (`npm run preview` or 로컬 Nginx 설정 연동)
4. **접속 테스트**:
   - **판매 페이지**: `http://localhost` 접속.
   - **관리자 페이지**: `http://localhost:8080` 접속.

