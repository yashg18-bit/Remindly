package com.remindly.user;

import com.remindly.common.ResourceNotFoundException;
import com.remindly.user.dto.UpdateProfileRequest;
import com.remindly.user.dto.UserProfileResponse;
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
class UserServiceTest {

    @Mock
    private UserRepository userRepository;

    @InjectMocks
    private UserService userService;

    @Test
    void updateProfileUpdatesNameAndTimezone() {
        User user = new User("yash@example.com", "hash", "Old Name", "UTC");
        when(userRepository.findById(1L)).thenReturn(Optional.of(user));
        when(userRepository.save(any(User.class))).thenAnswer(inv -> inv.getArgument(0));

        UserProfileResponse response = userService.updateProfile(
                1L,
                new UpdateProfileRequest("Yash Gupta", "Asia/Kolkata")
        );

        assertThat(response.fullName()).isEqualTo("Yash Gupta");
        assertThat(response.timezone()).isEqualTo("Asia/Kolkata");
    }

    @Test
    void getProfileThrowsWhenMissing() {
        when(userRepository.findById(99L)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> userService.getProfile(99L))
                .isInstanceOf(ResourceNotFoundException.class);
    }
}
