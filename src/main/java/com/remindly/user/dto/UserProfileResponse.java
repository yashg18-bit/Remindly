package com.remindly.user.dto;

import com.remindly.user.User;

import java.time.Instant;

public record UserProfileResponse(
        Long id,
        String email,
        String fullName,
        String timezone,
        boolean emailVerified,
        Instant createdAt
) {
    public static UserProfileResponse from(User user) {
        return new UserProfileResponse(
                user.getId(),
                user.getEmail(),
                user.getFullName(),
                user.getTimezone(),
                user.isEmailVerified(),
                user.getCreatedAt()
        );
    }
}
