-- Create tables if they do not exist
CREATE TABLE IF NOT EXISTS users (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(255) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    role VARCHAR(255) NOT NULL,
    region VARCHAR(255)
);

CREATE TABLE IF NOT EXISTS products (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    price BIGINT NOT NULL,
    stock INT NOT NULL,
    image_url VARCHAR(255),
    description VARCHAR(1000)
);

CREATE TABLE IF NOT EXISTS orders (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    product_id BIGINT NOT NULL,
    quantity INT NOT NULL,
    status VARCHAR(50) NOT NULL DEFAULT 'ORDERED',
    order_date DATETIME,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE,
    INDEX idx_user_id (user_id),
    INDEX idx_product_id (product_id),
    INDEX idx_order_date (order_date)
);

-- Admin User (Password: Admin12#$)
INSERT INTO users (username, password, role, region) VALUES
('admin01', '$2b$12$mdyw83TqiCBmbNb47lTsN.g4EHjTz3xGJC.7mA24fsGq9Era5wc5e', 'ROLE_ADMIN', 'KR');

INSERT INTO products (name, price, stock, image_url, description) VALUES
('Classic White T-Shirt', 29000, 100, '/images/sample/tshirt.png', 'A comfortable and stylish classic white t-shirt made from 100% cotton.'),
('Urban Graphic Tee', 35000, 50, '/images/sample/tshirt.png', 'Stand out with this urban style graphic tee. Perfect for casual wear.'),
('Sporty Running Shoes', 89000, 30, '/images/sample/shoes.png', 'High-performance running shoes designed for comfort and speed.'),
('Casual Sneakers', 59000, 45, '/images/sample/shoes.png', 'Versatile casual sneakers that go well with any outfit.'),
('Vintage Denim Jacket', 120000, 20, '/images/sample/jacket.png', 'A timeless vintage denim jacket that adds character to your look.'),
('Modern Denim Jacket', 115000, 25, '/images/sample/jacket.png', 'Sleek and modern denim jacket design for a contemporary style.'),
('Slim Fit Jeans', 49000, 80, '/images/sample/jeans.png', 'Perfectly tailored slim fit jeans for a sharp silhouette.'),
('Relaxed Fit Denim', 49000, 75, '/images/sample/jeans.png', 'Comfortable relaxed fit denim for everyday wear.'),
('Canvas Street Shoes', 45000, 60, '/images/sample/shoes.png', 'Durable and trendy canvas shoes for the street fashion enthusiast.'),
('Essential Black T-Shirt', 29000, 90, '/images/sample/tshirt.png', ' The must-have essential black t-shirt for your wardrobe.');
