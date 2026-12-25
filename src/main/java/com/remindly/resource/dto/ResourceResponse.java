package com.remindly.resource.dto;

import com.remindly.domain.Priority;
import com.remindly.domain.ResourceStatus;
import com.remindly.domain.ResourceType;
import com.remindly.resource.Resource;

import java.time.Instant;

public record ResourceResponse(
        Long id,
        Long categoryId,
        String title,
        String description,
        String url,
        ResourceType type,
        ResourceStatus status,
        Priority priority,
        String notes,
        Instant deadline,
        boolean favorite,
        boolean archived,
        Instant deletedAt,
        Instant createdAt,
        Instant updatedAt
) {
    public static ResourceResponse from(Resource r) {
        return new ResourceResponse(
                r.getId(),
                r.getCategoryId(),
                r.getTitle(),
                r.getDescription(),
                r.getUrl(),
                r.getType(),
                r.getStatus(),
                r.getPriority(),
                r.getNotes(),
                r.getDeadline(),
                r.isFavorite(),
                r.isArchived(),
                r.getDeletedAt(),
                r.getCreatedAt(),
                r.getUpdatedAt()
        );
    }
}
