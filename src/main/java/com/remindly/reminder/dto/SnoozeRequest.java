package com.remindly.reminder.dto;

import jakarta.validation.constraints.NotNull;

import java.time.Instant;

public record SnoozeRequest(@NotNull Instant until) {
}
