package com.remindly.resource;

import com.remindly.category.CategoryRepository;
import com.remindly.common.ResourceNotFoundException;
import com.remindly.domain.Priority;
import com.remindly.domain.ResourceStatus;
import com.remindly.domain.ResourceType;
import com.remindly.resource.dto.CreateResourceRequest;
import com.remindly.resource.dto.ResourceResponse;
import com.remindly.user.User;
import com.remindly.user.UserRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.Instant;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class ResourceServiceTest {

    @Mock
    private ResourceRepository resourceRepository;
    @Mock
    private UserRepository userRepository;
    @Mock
    private CategoryRepository categoryRepository;

    @InjectMocks
    private ResourceService resourceService;

    @Test
    void createSetsDefaultsAndSaves() {
        User user = new User("yash@example.com", "hash", "Yash", "UTC");
        when(userRepository.findById(1L)).thenReturn(Optional.of(user));
        when(resourceRepository.save(any(Resource.class))).thenAnswer(inv -> inv.getArgument(0));

        ResourceResponse response = resourceService.create(
                1L,
                new CreateResourceRequest("  Internship Link ", null, "https://example.com", null, null, null, null, null, null)
        );

        assertThat(response.title()).isEqualTo("Internship Link");
        assertThat(response.type()).isEqualTo(ResourceType.LINK);
        assertThat(response.status()).isEqualTo(ResourceStatus.SAVED);
        assertThat(response.priority()).isEqualTo(Priority.MEDIUM);
    }

    @Test
    void toggleFavoriteFlipsFlag() {
        User user = new User("yash@example.com", "hash", "Yash", "UTC");
        Resource resource = new Resource(user, "Scholarship");
        when(resourceRepository.findByIdAndUserId(10L, 1L)).thenReturn(Optional.of(resource));
        when(resourceRepository.save(any(Resource.class))).thenAnswer(inv -> inv.getArgument(0));

        ResourceResponse first = resourceService.toggleFavorite(1L, 10L);
        assertThat(first.favorite()).isTrue();

        ResourceResponse second = resourceService.toggleFavorite(1L, 10L);
        assertThat(second.favorite()).isFalse();
    }

    @Test
    void softDeleteSetsDeletedAt() {
        User user = new User("yash@example.com", "hash", "Yash", "UTC");
        Resource resource = new Resource(user, "Old link");
        when(resourceRepository.findByIdAndUserId(10L, 1L)).thenReturn(Optional.of(resource));

        resourceService.softDelete(1L, 10L);

        assertThat(resource.getDeletedAt()).isNotNull();
        assertThat(resource.getDeletedAt()).isBeforeOrEqualTo(Instant.now());
    }

    @Test
    void getByIdEnforcesOwnership() {
        when(resourceRepository.findByIdAndUserId(10L, 2L)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> resourceService.getById(2L, 10L))
                .isInstanceOf(ResourceNotFoundException.class);
    }
}
