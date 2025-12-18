package com.megaz.backend.service;

import com.megaz.backend.domain.Order;
import com.megaz.backend.domain.OrderStatus;
import com.megaz.backend.domain.Product;
import com.megaz.backend.domain.User;
import com.megaz.backend.repository.OrderRepository;
import com.megaz.backend.repository.ProductRepository;
import com.megaz.backend.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class OrderService {
    
    private final OrderRepository orderRepository;
    private final ProductRepository productRepository;
    private final UserRepository userRepository;
    
    @Transactional
    public void createOrder(String username, Long productId, int quantity) {
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("User not found"));
        
        // Locked read
        Product product = productRepository.findByIdWithLock(productId)
                .orElseThrow(() -> new RuntimeException("Product not found"));
        
        product.decreaseStock(quantity); // Validation inside
        
        Order order = Order.builder()
                .user(user)
                .product(product)
                .quantity(quantity)
                .status(OrderStatus.ORDERED)
                .orderDate(LocalDateTime.now())
                .build();
        
        orderRepository.save(order);
    }
    
    @Transactional
    public void cancelOrder(Long orderId, String username, boolean isAdmin) {
        Order order = orderRepository.findByIdWithLock(orderId)
                .orElseThrow(() -> new RuntimeException("Order not found"));
        
        if (!order.getUser().getUsername().equals(username) && !isAdmin) {
            throw new RuntimeException("Not authorized");
        }
        
        if (order.getStatus() == OrderStatus.CANCELED) {
            throw new RuntimeException("Already canceled");
        }
        
        // Lock product again to increase stock safely
        Product product = productRepository.findByIdWithLock(order.getProduct().getId())
                .orElseThrow(() -> new RuntimeException("Product not found"));
        
        // Product stock is increased inside order.cancel()
        order.cancel();
    }

    @Transactional
    public void deleteOrder(Long orderId, String username, boolean isAdmin) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new RuntimeException("Order not found"));

        if (!order.getUser().getUsername().equals(username) && !isAdmin) {
            throw new RuntimeException("Not authorized");
        }

        if (order.getStatus() != OrderStatus.CANCELED) {
            throw new RuntimeException("Only canceled orders can be deleted");
        }

        orderRepository.delete(order);
    }
    
    @Transactional(readOnly = true)
    public List<Order> getOrdersByUser(Long userId) {
        return orderRepository.findByUserId(userId);
    }

    @Transactional(readOnly = true)
    public List<Order> getAllOrders() {
        return orderRepository.findAll();
    }

    @Transactional(readOnly = true)
    public List<Order> getOrdersByUsername(String username) {
        return orderRepository.findByUser_Username(username);
    }
}
