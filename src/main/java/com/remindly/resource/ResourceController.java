package com.remindly.resource;

import com.remindly.common.PageResponse;
import com.remindly.domain.Priority;
import com.remindly.domain.ResourceStatus;
import com.remindly.domain.ResourceType;
import com.remindly.resource.dto.*;
import jakarta.validation.Valid;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/resources")
public class ResourceController {

    private final ResourceService resourceService;

    public ResourceController(ResourceService resourceService) {
        this.resourceService = resourceService;
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public ResourceResponse create(
            @AuthenticationPrincipal Long userId,
            @Valid @RequestBody CreateResourceRequest request
    ) {
        return resourceService.create(userId, request);
    }

    @GetMapping
    public PageResponse<ResourceResponse> list(
            @AuthenticationPrincipal Long userId,
            @RequestParam(required = false) String q,
            @RequestParam(required = false) ResourceStatus status,
            @RequestParam(required = false) Priority priority,
            @RequestParam(required = false) ResourceType type,
            @RequestParam(required = false) Long categoryId,
            @RequestParam(required = false) Boolean favorite,
            @RequestParam(required = false) Boolean archived,
            @RequestParam(required = false) Boolean deleted,
            @PageableDefault(size = 20, sort = "createdAt", direction = Sort.Direction.DESC) Pageable pageable
    ) {
        return resourceService.list(userId, q, status, priority, type, categoryId, favorite, archived, deleted, pageable);
    }

    @GetMapping("/{id}")
    public ResourceResponse getById(@AuthenticationPrincipal Long userId, @PathVariable Long id) {
        return resourceService.getById(userId, id);
    }

    @PutMapping("/{id}")
    public ResourceResponse update(
            @AuthenticationPrincipal Long userId,
            @PathVariable Long id,
            @Valid @RequestBody UpdateResourceRequest request
    ) {
        return resourceService.update(userId, id, request);
    }

    @PatchMapping("/{id}/status")
    public ResourceResponse updateStatus(
            @AuthenticationPrincipal Long userId,
            @PathVariable Long id,
            @Valid @RequestBody StatusUpdateRequest request
    ) {
        return resourceService.updateStatus(userId, id, request.status());
    }

    @PatchMapping("/{id}/priority")
    public ResourceResponse updatePriority(
            @AuthenticationPrincipal Long userId,
            @PathVariable Long id,
            @Valid @RequestBody PriorityUpdateRequest request
    ) {
        return resourceService.updatePriority(userId, id, request.priority());
    }

    @PatchMapping("/{id}/favorite")
    public ResourceResponse toggleFavorite(@AuthenticationPrincipal Long userId, @PathVariable Long id) {
        return resourceService.toggleFavorite(userId, id);
    }

    @PatchMapping("/{id}/archive")
    public ResourceResponse archive(@AuthenticationPrincipal Long userId, @PathVariable Long id) {
        return resourceService.setArchived(userId, id, true);
    }

    @PostMapping("/{id}/restore")
    public ResourceResponse restore(@AuthenticationPrincipal Long userId, @PathVariable Long id) {
        return resourceService.restore(userId, id);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@AuthenticationPrincipal Long userId, @PathVariable Long id) {
        resourceService.softDelete(userId, id);
    }
}
