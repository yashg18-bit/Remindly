package com.remindly.auth;

import com.remindly.config.JwtProperties;
import org.junit.jupiter.api.Test;

import static org.assertj.core.api.Assertions.assertThat;

class JwtServiceTest {

    private final JwtService jwtService = new JwtService(
            new JwtProperties("test-secret-key-with-at-least-32-bytes-length", 15, 7)
    );

    @Test
    void generatesAndValidatesToken() {
        String token = jwtService.generateAccessToken(42L, "yash@example.com");

        assertThat(jwtService.isValid(token)).isTrue();
        assertThat(jwtService.extractUserId(token)).isEqualTo(42L);
    }

    @Test
    void rejectsTamperedToken() {
        String token = jwtService.generateAccessToken(42L, "yash@example.com") + "tamper";

        assertThat(jwtService.isValid(token)).isFalse();
    }
}
