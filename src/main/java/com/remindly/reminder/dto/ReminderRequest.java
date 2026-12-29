package com.remindly.reminder.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.time.Instant;

public record ReminderRequest(
        Long resourceId,
        @NotBlank @Size(max = 255) String title,
        String description,
        @NotNull Instant remindAt
) {
}
