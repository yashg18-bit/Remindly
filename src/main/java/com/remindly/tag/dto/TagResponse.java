package com.remindly.tag.dto;

import com.remindly.tag.Tag;

import java.time.Instant;

public record TagResponse(Long id, String name, Instant createdAt) {
    public static TagResponse from(Tag t) {
        return new TagResponse(t.getId(), t.getName(), t.getCreatedAt());
    }
}
