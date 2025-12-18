package com.megaz.backend.controller;


import com.megaz.backend.service.AuthService;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {

    private final AuthService authService;

    @PostMapping("/signup")
    public ResponseEntity<?> signup(@RequestBody SignupRequest request) {
        authService.signup(request.getUsername(), request.getPassword(), request.getRegion());
        return ResponseEntity.ok("User registered successfully");
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody LoginRequest request) {
        String token = authService.login(request.getUsername(), request.getPassword(), request.getRegion());
        return ResponseEntity.ok(new AuthResponse(token, request.getRegion()));
    }

    @PostMapping("/admin/login")
    public ResponseEntity<?> adminLogin(@RequestBody LoginRequest request) {
        String token = authService.loginAdmin(request.getUsername(), request.getPassword(), request.getRegion());
        return ResponseEntity.ok(new AuthResponse(token, request.getRegion()));
    }

    @Data
    static class SignupRequest {
        private String username;
        private String password;
        private String region;
    }

    @Data
    static class LoginRequest {
        private String username;
        private String password;
        private String region; // Optional for login context, handled by filter if token present, but here initial login needs context?
        // Actually login logic relies on UserDetails loading which might need region routing.
        // But CustomUserDetailsService finds user by username.
        // Wait, if username is unique across regions or not? 
        // User said separate DBs. Username might exist in both?
        // Current implementation: AuthService setup routing before login?
        // No, in AuthService.login, we need to know which DB to check.
        // LoginRequest should implicitly guide routing or we check both?
        // Currently AuthController doesn't set context for login.
        // Let's assume frontend sends region in header or we check the request body.
        // Actually, looking at AuthController, it doesn't set context.
        // This is a BUG in original implementation if users are sharded. 
        // But for now let's focus on Admin Login.
    }

    @Data
    @AllArgsConstructor
    static class AuthResponse {
        private String accessToken;
        private String region;
    }
}
