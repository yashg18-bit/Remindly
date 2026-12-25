package com.remindly.resource.dto;

import com.remindly.domain.ResourceStatus;
import jakarta.validation.constraints.NotNull;

public record StatusUpdateRequest(@NotNull ResourceStatus status) {
}
