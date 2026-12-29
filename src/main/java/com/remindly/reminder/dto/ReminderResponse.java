package com.remindly.reminder.dto;

import com.remindly.domain.ReminderStatus;
import com.remindly.reminder.Reminder;

import java.time.Instant;

public record ReminderResponse(
        Long id,
        Long resourceId,
        String title,
        String description,
        Instant remindAt,
        ReminderStatus status,
        Instant snoozedUntil,
        Instant sentAt,
        Instant createdAt
) {
    public static ReminderResponse from(Reminder r) {
        return new ReminderResponse(
                r.getId(),
                r.getResourceId(),
                r.getTitle(),
                r.getDescription(),
                r.getRemindAt(),
                r.getStatus(),
                r.getSnoozedUntil(),
                r.getSentAt(),
                r.getCreatedAt()
        );
    }
}
