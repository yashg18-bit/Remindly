package com.remindly.tag;

import com.remindly.common.ResourceNotFoundException;
import com.remindly.tag.dto.TagRequest;
import com.remindly.tag.dto.TagResponse;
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
class TagServiceTest {

    @Mock private TagRepository tagRepository;
    @Mock private UserRepository userRepository;
    @InjectMocks private TagService tagService;

    @Test
    void createNormalizesToLowercase() {
        User user = new User("yash@example.com", "hash", "Yash", "UTC");
        when(tagRepository.existsByUserIdAndNameIgnoreCase(1L, "spring")).thenReturn(false);
        when(userRepository.findById(1L)).thenReturn(Optional.of(user));
        when(tagRepository.save(any(Tag.class))).thenAnswer(inv -> inv.getArgument(0));

        TagResponse res = tagService.create(1L, new TagRequest("  Spring "));
        assertThat(res.name()).isEqualTo("spring");
    }

    @Test
    void deleteEnforcesOwnership() {
        when(tagRepository.findByIdAndUserId(7L, 2L)).thenReturn(Optional.empty());
        assertThatThrownBy(() -> tagService.delete(2L, 7L))
                .isInstanceOf(ResourceNotFoundException.class);
    }
}
