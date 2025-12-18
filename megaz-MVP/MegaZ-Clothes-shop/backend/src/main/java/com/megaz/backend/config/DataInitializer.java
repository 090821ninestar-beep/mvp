package com.megaz.backend.config;

import com.megaz.backend.domain.User;
import com.megaz.backend.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.util.Arrays;

@Slf4j
@Component
@RequiredArgsConstructor
public class DataInitializer implements CommandLineRunner {

    private final UserRepository userRepository;
    private final com.megaz.backend.repository.ProductRepository productRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) throws Exception {
        // Initialize Admin for single region (KR as default/unified)
        initializeAdmin("KR");
    }

    private void initializeAdmin(String region) {
        try {
            createAdminUserIfAbsent("admin01", "Admin12#$", region);
            seedProducts();
        } catch (Exception e) {
            log.error("Failed to initialize admin/data", e);
        }
    }

    @Transactional
    public void createAdminUserIfAbsent(String username, String rawPassword, String region) {
        if (userRepository.findByUsername(username).isEmpty()) {
            User admin = User.builder()
                    .username(username)
                    .password(passwordEncoder.encode(rawPassword))
                    .role("ROLE_ADMIN")
                    .region(region)
                    .build();
            
            userRepository.save(admin);
            log.info("Created admin user '{}' for region '{}'", username, region);
        } else {
            log.info("Admin user '{}' already exists in region '{}'", username, region);
        }
    }

    @Transactional
    public void seedProducts() {
        if (productRepository.count() == 0) {
            log.info("Seeding sample products...");
            
            // Outerwear
            createProduct("Classic Wool Coat", 250000, 50, "/images/outer.png", "A timeless classic wool coat perfect for winter. Made with 100% premium wool.");
            createProduct("Puffer Down Jacket", 180000, 30, "/images/outer.png", "Warm and stylish puffer jacket with goose down filling.");
            createProduct("Trench Coat", 210000, 40, "/images/outer.png", "Classic beige trench coat suitable for spring and autumn.");

            // Tops
            createProduct("Cashmere Sweater", 120000, 100, "/images/top.png", "Soft and luxurious cashmere sweater.");
            createProduct("Oxford Shirt", 69000, 150, "/images/top.png", "Crisp cotton oxford shirt, essential for any wardrobe.");
            createProduct("Overfit Hoodie", 79000, 200, "/images/top.png", "Comfortable overfit hoodie made with heavy cotton fabric.");

            // Pants
            createProduct("Slim Fit Jeans", 89000, 100, "/images/pants.png", "Classic slim fit jeans with a comfortable stretch.");
            createProduct("Wide Slacks", 59000, 120, "/images/pants.png", "Trendy wide-leg slacks suitable for office and casual wear.");
            createProduct("Cargo Pants", 75000, 80, "/images/pants.png", "Functional cargo pants with multiple pockets.");

            // Shoes
            createProduct("Leather Chelsea Boots", 150000, 60, "/images/shoes.png", "Sleek leather chelsea boots with a durable sole.");
            
            log.info("Seeded 10 sample products.");
        }
    }

    private void createProduct(String name, int price, int stock, String imageUrl, String description) {
        com.megaz.backend.domain.Product product = com.megaz.backend.domain.Product.builder()
                .name(name)
                .price((long) price)
                .stock(stock)
                .imageUrl(imageUrl)
                .description(description)
                .build();
        productRepository.save(product);
    }
}
