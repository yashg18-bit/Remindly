package com.remindly.notification.dto;

import com.remindly.notification.Notification;

import java.time.Instant;

public record NotificationResponse(
        Long id,
        Long reminderId,
        String title,
        String message,
        boolean read,
        Instant createdAt
) {
    public static NotificationResponse from(Notification n) {
        return new NotificationResponse(
                n.getId(),
                n.getReminderId(),
                n.getTitle(),
                n.getMessage(),
                n.isRead(),
                n.getCreatedAt()
        );
    }
}
