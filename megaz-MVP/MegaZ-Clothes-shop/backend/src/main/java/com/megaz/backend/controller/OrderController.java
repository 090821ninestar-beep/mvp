package com.megaz.backend.controller;

import com.megaz.backend.config.JwtTokenProvider;
import com.megaz.backend.domain.Order;
import com.megaz.backend.service.OrderService;
import lombok.Data;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/orders")
@RequiredArgsConstructor
public class OrderController {

    private final OrderService orderService;
    
    // Order creation
    @PostMapping
    public ResponseEntity<?> createOrder(@RequestBody OrderRequest request, Authentication authentication) {
        String username = authentication.getName();
        orderService.createOrder(username, request.getProductId(), request.getQuantity());
        return ResponseEntity.ok("Order created successfully");
    }
    
    // Order cancellation
    // Order cancellation
    @PostMapping("/{orderId}/cancel")
    public ResponseEntity<?> cancelOrder(@PathVariable Long orderId, Authentication authentication) {
        String username = authentication.getName();
        boolean isAdmin = authentication.getAuthorities().stream()
                .anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN"));
        orderService.cancelOrder(orderId, username, isAdmin);
        return ResponseEntity.ok("Order canceled successfully");
    }

    // Order deletion
    @DeleteMapping("/{orderId}")
    public ResponseEntity<?> deleteOrder(@PathVariable Long orderId, Authentication authentication) {
        String username = authentication.getName();
        boolean isAdmin = authentication.getAuthorities().stream()
                .anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN"));
        orderService.deleteOrder(orderId, username, isAdmin);
        return ResponseEntity.ok("Order deleted successfully");
    }
    // Admin: Get specific user orders by ID (existing)
    @GetMapping("/admin/users/{userId}")
    public ResponseEntity<List<Order>> getUserOrders(@PathVariable Long userId) {
        return ResponseEntity.ok(orderService.getOrdersByUser(userId));
    }

    // Admin: Get all orders
    @GetMapping("/admin/all")
    public ResponseEntity<List<Order>> getAllOrders() {
        return ResponseEntity.ok(orderService.getAllOrders());
    }

    // Admin: Search orders by username
    @GetMapping("/admin/search")
    public ResponseEntity<List<Order>> searchOrders(@RequestParam String username) {
        return ResponseEntity.ok(orderService.getOrdersByUsername(username));
    }

    // Customer: Get my orders
    @GetMapping("/my")
    public ResponseEntity<List<Order>> getMyOrders(Authentication authentication) {
        String username = authentication.getName();
        return ResponseEntity.ok(orderService.getOrdersByUsername(username));
    }

    @Data
    public static class OrderRequest {
        private Long productId;
        private int quantity;
    }
}
