package com.megaz.backend.service;


import com.megaz.backend.config.JwtTokenProvider;
import com.megaz.backend.domain.User;
import com.megaz.backend.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.config.annotation.authentication.builders.AuthenticationManagerBuilder;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtTokenProvider jwtTokenProvider;
    private final AuthenticationManagerBuilder authenticationManagerBuilder;

    @Transactional
    public void signup(String username, String password, String region) {
        if (userRepository.findByUsername(username).isPresent()) {
            throw new RuntimeException("User already exists in " + region);
        }

        User user = User.builder()
                .username(username)
                .password(passwordEncoder.encode(password))
                .role("ROLE_USER")
                .region(region)
                .build();
        
        userRepository.save(user);
    }

    @Transactional(readOnly = true)
    public String login(String username, String password, String region) {
        // Authenticate
        UsernamePasswordAuthenticationToken authenticationToken = new UsernamePasswordAuthenticationToken(username, password);
        Authentication authentication = authenticationManagerBuilder.getObject().authenticate(authenticationToken);

        // Generate Token
        return jwtTokenProvider.createToken(authentication);
    }

    @Transactional(readOnly = true)
    public String loginAdmin(String username, String password, String region) {
        // Authenticate
        UsernamePasswordAuthenticationToken authenticationToken = new UsernamePasswordAuthenticationToken(username, password);
        Authentication authentication = authenticationManagerBuilder.getObject().authenticate(authenticationToken);

        // Verify Role
        boolean isAdmin = authentication.getAuthorities().stream()
                .anyMatch(r -> r.getAuthority().equals("ROLE_ADMIN"));
        
        if (!isAdmin) {
            throw new RuntimeException("Access Denied: User is not an admin");
        }

        // Generate Token
        return jwtTokenProvider.createToken(authentication);
    }
}
