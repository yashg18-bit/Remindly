package com.remindly.resource.dto;

import com.remindly.domain.Priority;
import com.remindly.domain.ResourceStatus;
import com.remindly.domain.ResourceType;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

import java.time.Instant;

public record CreateResourceRequest(
        @NotBlank @Size(max = 255) String title,
        String description,
        String url,
        ResourceType type,
        ResourceStatus status,
        Priority priority,
        Long categoryId,
        String notes,
        Instant deadline
) {
}
