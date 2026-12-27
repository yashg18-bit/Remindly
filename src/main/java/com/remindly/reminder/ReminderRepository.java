package com.remindly.reminder;

import com.remindly.domain.ReminderStatus;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.Instant;
import java.util.List;
import java.util.Optional;

public interface ReminderRepository extends JpaRepository<Reminder, Long> {
    List<Reminder> findAllByUserIdOrderByRemindAtAsc(Long userId);
    List<Reminder> findAllByUserIdAndStatusAndRemindAtAfterOrderByRemindAtAsc(Long userId, ReminderStatus status, Instant after);
    List<Reminder> findAllByUserIdAndStatusAndRemindAtBeforeOrderByRemindAtAsc(Long userId, ReminderStatus status, Instant before);
    List<Reminder> findAllByStatusAndRemindAtLessThanEqual(ReminderStatus status, Instant now);
    Optional<Reminder> findByIdAndUserId(Long id, Long userId);
    long countByUserIdAndStatus(Long userId, ReminderStatus status);
}
