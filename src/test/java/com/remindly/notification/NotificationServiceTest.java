package com.remindly.notification;

import com.remindly.common.ResourceNotFoundException;
import com.remindly.notification.dto.NotificationResponse;
import com.remindly.user.User;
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
class NotificationServiceTest {

    @Mock private NotificationRepository notificationRepository;
    @InjectMocks private NotificationService notificationService;

    @Test
    void markReadSetsFlag() {
        User user = new User("yash@example.com", "hash", "Yash", "UTC");
        Notification n = new Notification(user, 1L, "Due soon", "Apply today");
        when(notificationRepository.findByIdAndUserId(3L, 1L)).thenReturn(Optional.of(n));
        when(notificationRepository.save(any(Notification.class))).thenAnswer(inv -> inv.getArgument(0));

        NotificationResponse res = notificationService.markRead(1L, 3L);
        assertThat(res.read()).isTrue();
    }

    @Test
    void markReadThrowsWhenNotOwned() {
        when(notificationRepository.findByIdAndUserId(3L, 2L)).thenReturn(Optional.empty());
        assertThatThrownBy(() -> notificationService.markRead(2L, 3L))
                .isInstanceOf(ResourceNotFoundException.class);
    }
}
