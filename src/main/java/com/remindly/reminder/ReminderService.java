package com.remindly.reminder;

import com.remindly.common.ResourceNotFoundException;
import com.remindly.domain.ReminderStatus;
import com.remindly.reminder.dto.ReminderRequest;
import com.remindly.reminder.dto.ReminderResponse;
import com.remindly.resource.ResourceRepository;
import com.remindly.user.User;
import com.remindly.user.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.List;

@Service
public class ReminderService {

    private final ReminderRepository reminderRepository;
    private final UserRepository userRepository;
    private final ResourceRepository resourceRepository;

    public ReminderService(
            ReminderRepository reminderRepository,
            UserRepository userRepository,
            ResourceRepository resourceRepository
    ) {
        this.reminderRepository = reminderRepository;
        this.userRepository = userRepository;
        this.resourceRepository = resourceRepository;
    }

    @Transactional
    public ReminderResponse create(Long userId, ReminderRequest request) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        validateResourceOwnership(userId, request.resourceId());
        Reminder reminder = new Reminder(
                user,
                request.resourceId(),
                request.title().trim(),
                request.description(),
                request.remindAt()
        );
        return ReminderResponse.from(reminderRepository.save(reminder));
    }

    @Transactional(readOnly = true)
    public List<ReminderResponse> list(Long userId) {
        return reminderRepository.findAllByUserIdOrderByRemindAtAsc(userId)
                .stream()
                .map(ReminderResponse::from)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<ReminderResponse> upcoming(Long userId) {
        return reminderRepository
                .findAllByUserIdAndStatusAndRemindAtAfterOrderByRemindAtAsc(userId, ReminderStatus.PENDING, Instant.now())
                .stream()
                .map(ReminderResponse::from)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<ReminderResponse> overdue(Long userId) {
        return reminderRepository
                .findAllByUserIdAndStatusAndRemindAtBeforeOrderByRemindAtAsc(userId, ReminderStatus.PENDING, Instant.now())
                .stream()
                .map(ReminderResponse::from)
                .toList();
    }

    @Transactional(readOnly = true)
    public ReminderResponse getById(Long userId, Long id) {
        return ReminderResponse.from(findOwned(userId, id));
    }

    @Transactional
    public ReminderResponse update(Long userId, Long id, ReminderRequest request) {
        Reminder reminder = findOwned(userId, id);
        validateResourceOwnership(userId, request.resourceId());
        reminder.setResourceId(request.resourceId());
        reminder.setTitle(request.title().trim());
        reminder.setDescription(request.description());
        reminder.setRemindAt(request.remindAt());
        return ReminderResponse.from(reminderRepository.save(reminder));
    }

    @Transactional
    public ReminderResponse complete(Long userId, Long id) {
        Reminder reminder = findOwned(userId, id);
        reminder.setStatus(ReminderStatus.COMPLETED);
        return ReminderResponse.from(reminderRepository.save(reminder));
    }

    @Transactional
    public ReminderResponse snooze(Long userId, Long id, Instant until) {
        Reminder reminder = findOwned(userId, id);
        reminder.setStatus(ReminderStatus.PENDING);
        reminder.setSnoozedUntil(until);
        reminder.setRemindAt(until);
        return ReminderResponse.from(reminderRepository.save(reminder));
    }

    @Transactional
    public ReminderResponse cancel(Long userId, Long id) {
        Reminder reminder = findOwned(userId, id);
        reminder.setStatus(ReminderStatus.CANCELLED);
        return ReminderResponse.from(reminderRepository.save(reminder));
    }

    @Transactional
    public void delete(Long userId, Long id) {
        reminderRepository.delete(findOwned(userId, id));
    }

    private void validateResourceOwnership(Long userId, Long resourceId) {
        if (resourceId != null && resourceRepository.findByIdAndUserId(resourceId, userId).isEmpty()) {
            throw new ResourceNotFoundException("Resource not found");
        }
    }

    private Reminder findOwned(Long userId, Long id) {
        return reminderRepository.findByIdAndUserId(id, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Reminder not found"));
    }
}
