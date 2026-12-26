package com.remindly.category.dto;

import com.remindly.category.Category;

import java.time.Instant;

public record CategoryResponse(
        Long id,
        String name,
        String color,
        int sortOrder,
        Instant createdAt
) {
    public static CategoryResponse from(Category c) {
        return new CategoryResponse(c.getId(), c.getName(), c.getColor(), c.getSortOrder(), c.getCreatedAt());
    }
}
