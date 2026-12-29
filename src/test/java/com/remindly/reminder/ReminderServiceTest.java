package com.remindly.reminder;

import com.remindly.common.ResourceNotFoundException;
import com.remindly.domain.ReminderStatus;
import com.remindly.reminder.dto.ReminderRequest;
import com.remindly.reminder.dto.ReminderResponse;
import com.remindly.resource.Resource;
import com.remindly.resource.ResourceRepository;
import com.remindly.user.User;
import com.remindly.user.UserRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class ReminderServiceTest {

    @Mock private ReminderRepository reminderRepository;
    @Mock private UserRepository userRepository;
    @Mock private ResourceRepository resourceRepository;
    @InjectMocks private ReminderService reminderService;

    @Test
    void createSavesPendingReminder() {
        User user = new User("yash@example.com", "hash", "Yash", "UTC");
        Instant remindAt = Instant.now().plus(2, ChronoUnit.DAYS);
        when(userRepository.findById(1L)).thenReturn(Optional.of(user));
        when(resourceRepository.findByIdAndUserId(10L, 1L)).thenReturn(Optional.of(new Resource(user, "Job")));
        when(reminderRepository.save(any(Reminder.class))).thenAnswer(inv -> inv.getArgument(0));

        ReminderResponse res = reminderService.create(
                1L,
                new ReminderRequest(10L, "  Apply soon ", "Deadline coming up", remindAt)
        );
        assertThat(res.title()).isEqualTo("Apply soon");
        assertThat(res.status()).isEqualTo(ReminderStatus.PENDING);
    }

    @Test
    void createRejectsForeignResourceId() {
        User user = new User("yash@example.com", "hash", "Yash", "UTC");
        when(userRepository.findById(1L)).thenReturn(Optional.of(user));
        when(resourceRepository.findByIdAndUserId(99L, 1L)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> reminderService.create(
                1L,
                new ReminderRequest(99L, "Sneaky", null, Instant.now().plus(1, ChronoUnit.DAYS))
        )).isInstanceOf(ResourceNotFoundException.class);
    }

    @Test
    void snoozeUpdatesRemindAt() {
        User user = new User("yash@example.com", "hash", "Yash", "UTC");
        Reminder r = new Reminder(user, null, "Follow up", null, Instant.now());
        Instant next = Instant.now().plus(3, ChronoUnit.HOURS);
        when(reminderRepository.findByIdAndUserId(5L, 1L)).thenReturn(Optional.of(r));
        when(reminderRepository.save(any(Reminder.class))).thenAnswer(inv -> inv.getArgument(0));

        ReminderResponse res = reminderService.snooze(1L, 5L, next);
        assertThat(res.remindAt()).isEqualTo(next);
        assertThat(res.status()).isEqualTo(ReminderStatus.PENDING);
    }

    @Test
    void completeEnforcesOwnership() {
        when(reminderRepository.findByIdAndUserId(5L, 2L)).thenReturn(Optional.empty());
        assertThatThrownBy(() -> reminderService.complete(2L, 5L))
                .isInstanceOf(ResourceNotFoundException.class);
    }
}
