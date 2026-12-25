package com.remindly.auth;

import com.remindly.auth.dto.AuthResponse;
import com.remindly.auth.dto.LoginRequest;
import com.remindly.auth.dto.RefreshRequest;
import com.remindly.auth.dto.RegisterRequest;
import com.remindly.common.UnauthorizedException;
import com.remindly.config.JwtProperties;
import com.remindly.user.User;
import com.remindly.user.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class AuthServiceTest {

    @Mock
    private UserRepository userRepository;
    @Mock
    private RefreshTokenRepository refreshTokenRepository;

    private final PasswordEncoder passwordEncoder = new BCryptPasswordEncoder();
    private AuthService authService;

    @BeforeEach
    void setUp() {
        JwtProperties props = new JwtProperties("test-secret-key-with-at-least-32-bytes-length", 15, 7);
        authService = new AuthService(
                userRepository,
                refreshTokenRepository,
                passwordEncoder,
                new JwtService(props),
                props
        );
    }

    @Test
    void registerRejectsDuplicateEmail() {
        when(userRepository.existsByEmailIgnoreCase("yash@example.com")).thenReturn(true);

        assertThatThrownBy(() -> authService.register(
                new RegisterRequest("yash@example.com", "secret123", "Yash", "UTC")
        )).isInstanceOf(IllegalArgumentException.class);
    }

    @Test
    void loginFailsForWrongPassword() {
        User user = new User("yash@example.com", passwordEncoder.encode("correctpass"), "Yash", "UTC");
        when(userRepository.findByEmailIgnoreCase("yash@example.com")).thenReturn(Optional.of(user));

        assertThatThrownBy(() -> authService.login(new LoginRequest("yash@example.com", "wrongpass")))
                .isInstanceOf(UnauthorizedException.class);
    }

    @Test
    void refreshRotatesToken() {
        User user = new User("yash@example.com", passwordEncoder.encode("secret123"), "Yash", "UTC");
        String raw = "sample-refresh-token";
        RefreshToken existing = new RefreshToken(
                user,
                TokenHashUtil.sha256(raw),
                Instant.now().plus(1, ChronoUnit.DAYS)
        );
        when(refreshTokenRepository.findByTokenHash(TokenHashUtil.sha256(raw))).thenReturn(Optional.of(existing));

        AuthResponse response = authService.refresh(new RefreshRequest(raw));

        assertThat(existing.isRevoked()).isTrue();
        assertThat(response.accessToken()).isNotBlank();
        assertThat(response.refreshToken()).isNotEqualTo(raw);
        verify(refreshTokenRepository, times(2)).save(any(RefreshToken.class));
    }
}
