package com.remindly.category;

import com.remindly.category.dto.CategoryRequest;
import com.remindly.category.dto.CategoryResponse;
import com.remindly.common.ResourceNotFoundException;
import com.remindly.user.User;
import com.remindly.user.UserRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class CategoryServiceTest {

    @Mock private CategoryRepository categoryRepository;
    @Mock private UserRepository userRepository;
    @InjectMocks private CategoryService categoryService;

    @Test
    void createTrimsNameAndSaves() {
        User user = new User("yash@example.com", "hash", "Yash", "UTC");
        when(categoryRepository.existsByUserIdAndNameIgnoreCase(1L, "Internships")).thenReturn(false);
        when(userRepository.findById(1L)).thenReturn(Optional.of(user));
        when(categoryRepository.save(any(Category.class))).thenAnswer(inv -> inv.getArgument(0));

        CategoryResponse res = categoryService.create(1L, new CategoryRequest("  Internships ", "#2563eb", 1));
        assertThat(res.name()).isEqualTo("Internships");
        assertThat(res.color()).isEqualTo("#2563eb");
    }

    @Test
    void createRejectsDuplicate() {
        when(categoryRepository.existsByUserIdAndNameIgnoreCase(1L, "Work")).thenReturn(true);
        assertThatThrownBy(() -> categoryService.create(1L, new CategoryRequest("Work", null, 0)))
                .isInstanceOf(IllegalArgumentException.class);
    }

    @Test
    void deleteEnforcesOwnership() {
        when(categoryRepository.findByIdAndUserId(9L, 2L)).thenReturn(Optional.empty());
        assertThatThrownBy(() -> categoryService.delete(2L, 9L))
                .isInstanceOf(ResourceNotFoundException.class);
    }
}
