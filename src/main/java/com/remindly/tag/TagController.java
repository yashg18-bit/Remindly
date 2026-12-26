package com.remindly.tag;

import com.remindly.tag.dto.TagRequest;
import com.remindly.tag.dto.TagResponse;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/tags")
public class TagController {

    private final TagService tagService;

    public TagController(TagService tagService) {
        this.tagService = tagService;
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public TagResponse create(
            @AuthenticationPrincipal Long userId,
            @Valid @RequestBody TagRequest request
    ) {
        return tagService.create(userId, request);
    }

    @GetMapping
    public List<TagResponse> list(@AuthenticationPrincipal Long userId) {
        return tagService.list(userId);
    }

    @PutMapping("/{id}")
    public TagResponse update(
            @AuthenticationPrincipal Long userId,
            @PathVariable Long id,
            @Valid @RequestBody TagRequest request
    ) {
        return tagService.update(userId, id, request);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@AuthenticationPrincipal Long userId, @PathVariable Long id) {
        tagService.delete(userId, id);
    }
}
