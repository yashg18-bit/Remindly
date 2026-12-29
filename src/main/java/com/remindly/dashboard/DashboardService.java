package com.remindly.dashboard;

import com.remindly.domain.ReminderStatus;
import com.remindly.notification.NotificationRepository;
import com.remindly.reminder.ReminderRepository;
import com.remindly.reminder.dto.ReminderResponse;
import com.remindly.resource.ResourceRepository;
import com.remindly.resource.ResourceSpecifications;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.List;

@Service
public class DashboardService {

    private final ResourceRepository resourceRepository;
    private final ReminderRepository reminderRepository;
    private final NotificationRepository notificationRepository;

    public DashboardService(
            ResourceRepository resourceRepository,
            ReminderRepository reminderRepository,
            NotificationRepository notificationRepository
    ) {
        this.resourceRepository = resourceRepository;
        this.reminderRepository = reminderRepository;
        this.notificationRepository = notificationRepository;
    }

    @Transactional(readOnly = true)
    public DashboardOverviewResponse getOverview(Long userId) {
        long totalResources = resourceRepository.count(
                ResourceSpecifications.ownedBy(userId)
                        .and(ResourceSpecifications.notDeleted())
                        .and(ResourceSpecifications.archived(false))
        );
        long favoriteResources = resourceRepository.count(
                ResourceSpecifications.ownedBy(userId)
                        .and(ResourceSpecifications.notDeleted())
                        .and(ResourceSpecifications.favorite(true))
        );
        long pendingReminders = reminderRepository.countByUserIdAndStatus(userId, ReminderStatus.PENDING);
        long unreadNotifications = notificationRepository.countByUserIdAndReadFalse(userId);
        List<ReminderResponse> upcoming = reminderRepository
                .findAllByUserIdAndStatusAndRemindAtAfterOrderByRemindAtAsc(userId, ReminderStatus.PENDING, Instant.now())
                .stream()
                .limit(5)
                .map(ReminderResponse::from)
                .toList();

        return new DashboardOverviewResponse(
                totalResources,
                favoriteResources,
                pendingReminders,
                unreadNotifications,
                upcoming
        );
    }
}
