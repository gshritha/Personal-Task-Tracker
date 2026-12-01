package com.personaltracker.Personal.Task.Tracker.auth;

import com.personaltracker.Personal.Task.Tracker.config.JwtService;
import com.personaltracker.Personal.Task.Tracker.user.Role;
import com.personaltracker.Personal.Task.Tracker.user.User;
import com.personaltracker.Personal.Task.Tracker.user.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import com.personaltracker.Personal.Task.Tracker.exception.AuthValidationException;
import java.util.regex.Pattern;
import com.personaltracker.Personal.Task.Tracker.exception.InvalidTokenException;
import io.jsonwebtoken.JwtException;
@Service
@RequiredArgsConstructor
public class AuthenticationService {

    private final UserRepository repository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final AuthenticationManager authenticationManager;

    public AuthenticationResponse register(RegisterRequest request) {
        if (request.getFirstname() == null || request.getFirstname().isBlank()) {
            throw new AuthValidationException("First name is required");
        }
        if (request.getLastname() == null || request.getLastname().isBlank()) {
            throw new AuthValidationException("Last name is required");
        }
        validateEmail(request.getEmail());
        validateNewPassword(request.getPassword());
        if (repository.existsByEmail(request.getEmail().trim())) {
            throw new AuthValidationException("An account with this email already exists");
        }
        var user = User.builder()
                .firstname(request.getFirstname())
                .lastname(request.getLastname())
                .email(request.getEmail().trim())
                .password(passwordEncoder.encode(request.getPassword()))
                .role(Role.USER)
                .build();

        repository.save(user);

        var jwtToken = jwtService.generateToken(user);

        return AuthenticationResponse.builder()
                .token(jwtToken)
                .refreshToken(jwtService.generateRefreshToken(user))
                .build();
    }

    public AuthenticationResponse authenticate(AuthenticationRequest request) {
        if (request.getEmail() == null || request.getEmail().isBlank()) {
            throw new AuthValidationException("Email is required");
        }
        if (request.getPassword() == null || request.getPassword().isBlank()) {
            throw new AuthValidationException("Password is required");
        }
        authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(
                        request.getEmail(),
                        request.getPassword()
                )
        );

        var user = repository.findByEmail(request.getEmail())
                .orElseThrow();

        var jwtToken = jwtService.generateToken(user);

        return AuthenticationResponse.builder()
                .token(jwtToken)
                .refreshToken(jwtService.generateRefreshToken(user))
                .build();
    }

    public void resetPassword(ResetPasswordRequest request) {
        validateEmail(request.getEmail());
        validateNewPassword(request.getNewPassword());

        var user = repository.findByEmail(request.getEmail().trim())
                .orElseThrow(() -> new AuthValidationException("No account found with that email"));

        user.setPassword(passwordEncoder.encode(request.getNewPassword()));
        repository.save(user);
    }

    private static final Pattern EMAIL_PATTERN =
            Pattern.compile("^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\\.[A-Za-z]{2,}$");

    private void validateEmail(String email) {
        if (email == null || email.isBlank()) {
            throw new AuthValidationException("Email is required");
        }
        if (!EMAIL_PATTERN.matcher(email.trim()).matches()) {
            throw new AuthValidationException("Enter a valid email address");
        }
    }

    private void validateNewPassword(String password) {
        if (password == null || password.isBlank()) {
            throw new AuthValidationException("Password is required");
        }
        if (password.length() < 8) {
            throw new AuthValidationException("Password must be at least 8 characters");
        }
    }

    public AuthenticationResponse refreshToken(RefreshTokenRequest request) {
        final String message = "Session expired. Please log in again.";
        String refreshToken = request.getRefreshToken();

        if (refreshToken == null || refreshToken.isBlank()) {
            throw new InvalidTokenException(message);
        }

        try {
            if (!jwtService.isRefreshToken(refreshToken)) {
                throw new InvalidTokenException(message);
            }

            String email = jwtService.extractUsername(refreshToken);
            var user = repository.findByEmail(email)
                    .orElseThrow(() -> new InvalidTokenException(message));

            if (!jwtService.isTokenValid(refreshToken, user)) {
                throw new InvalidTokenException(message);
            }

            return AuthenticationResponse.builder()
                    .token(jwtService.generateToken(user))
                    .refreshToken(refreshToken)
                    .build();

        } catch (JwtException e) {
            throw new InvalidTokenException(message);
        }
    }
}