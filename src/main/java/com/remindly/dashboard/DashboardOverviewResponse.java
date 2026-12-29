package com.remindly.dashboard;

import com.remindly.reminder.dto.ReminderResponse;

import java.util.List;

public record DashboardOverviewResponse(
        long totalResources,
        long favoriteResources,
        long pendingReminders,
        long unreadNotifications,
        List<ReminderResponse> upcomingReminders
) {
}
