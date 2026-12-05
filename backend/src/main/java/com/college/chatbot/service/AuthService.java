package com.college.chatbot.service;

import com.college.chatbot.dto.AuthRequest;
import com.college.chatbot.dto.AuthResponse;
import com.college.chatbot.model.User;
import com.college.chatbot.repository.UserRepository;
import com.college.chatbot.security.JwtService;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

@Service
public class AuthService {
    private final UserRepository users;
    private final PasswordEncoder encoder;
    private final JwtService jwt;

    public AuthService(UserRepository users, PasswordEncoder encoder, JwtService jwt) {
        this.users = users; this.encoder = encoder; this.jwt = jwt;
    }

    public AuthResponse register(AuthRequest request) {
        String email = request.email().trim().toLowerCase();
        if (users.existsByEmail(email))
            throw new ResponseStatusException(HttpStatus.CONFLICT, "An account with this email already exists.");
        User user = new User();
        user.setName(request.name() == null || request.name().isBlank()
                ? email.substring(0, email.indexOf("@")) : request.name().trim());
        user.setEmail(email);
        user.setPassword(encoder.encode(request.password()));
        users.save(user);
        return new AuthResponse(jwt.generate(email), user.getName(), email);
    }

    public AuthResponse login(AuthRequest request) {
        String email = request.email().trim().toLowerCase();
        User user = users.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid email or password."));
        if (!encoder.matches(request.password(), user.getPassword()))
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid email or password.");
        return new AuthResponse(jwt.generate(email), user.getName(), email);
    }
}
