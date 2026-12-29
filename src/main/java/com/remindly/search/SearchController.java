package com.remindly.search;

import com.remindly.common.PageResponse;
import com.remindly.resource.ResourceService;
import com.remindly.resource.dto.ResourceResponse;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/search")
public class SearchController {

    private final ResourceService resourceService;

    public SearchController(ResourceService resourceService) {
        this.resourceService = resourceService;
    }

    @GetMapping
    public PageResponse<ResourceResponse> search(
            @AuthenticationPrincipal Long userId,
            @RequestParam String q,
            @PageableDefault(size = 20) Pageable pageable
    ) {
        return resourceService.list(userId, q, null, null, null, null, null, false, false, pageable);
    }
}
