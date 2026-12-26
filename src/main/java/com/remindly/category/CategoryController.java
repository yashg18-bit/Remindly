package com.remindly.category;

import com.remindly.category.dto.CategoryRequest;
import com.remindly.category.dto.CategoryResponse;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/categories")
public class CategoryController {

    private final CategoryService categoryService;

    public CategoryController(CategoryService categoryService) {
        this.categoryService = categoryService;
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public CategoryResponse create(
            @AuthenticationPrincipal Long userId,
            @Valid @RequestBody CategoryRequest request
    ) {
        return categoryService.create(userId, request);
    }

    @GetMapping
    public List<CategoryResponse> list(@AuthenticationPrincipal Long userId) {
        return categoryService.list(userId);
    }

    @PutMapping("/{id}")
    public CategoryResponse update(
            @AuthenticationPrincipal Long userId,
            @PathVariable Long id,
            @Valid @RequestBody CategoryRequest request
    ) {
        return categoryService.update(userId, id, request);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@AuthenticationPrincipal Long userId, @PathVariable Long id) {
        categoryService.delete(userId, id);
    }
}
