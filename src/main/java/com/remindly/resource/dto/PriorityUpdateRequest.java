package com.remindly.resource.dto;

import com.remindly.domain.Priority;
import jakarta.validation.constraints.NotNull;

public record PriorityUpdateRequest(@NotNull Priority priority) {
}
