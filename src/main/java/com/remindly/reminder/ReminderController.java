package com.remindly.reminder;

import com.remindly.reminder.dto.ReminderRequest;
import com.remindly.reminder.dto.ReminderResponse;
import com.remindly.reminder.dto.SnoozeRequest;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/reminders")
public class ReminderController {

    private final ReminderService reminderService;

    public ReminderController(ReminderService reminderService) {
        this.reminderService = reminderService;
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public ReminderResponse create(
            @AuthenticationPrincipal Long userId,
            @Valid @RequestBody ReminderRequest request
    ) {
        return reminderService.create(userId, request);
    }

    @GetMapping
    public List<ReminderResponse> list(@AuthenticationPrincipal Long userId) {
        return reminderService.list(userId);
    }

    @GetMapping("/upcoming")
    public List<ReminderResponse> upcoming(@AuthenticationPrincipal Long userId) {
        return reminderService.upcoming(userId);
    }

    @GetMapping("/overdue")
    public List<ReminderResponse> overdue(@AuthenticationPrincipal Long userId) {
        return reminderService.overdue(userId);
    }

    @GetMapping("/{id}")
    public ReminderResponse getById(@AuthenticationPrincipal Long userId, @PathVariable Long id) {
        return reminderService.getById(userId, id);
    }

    @PutMapping("/{id}")
    public ReminderResponse update(
            @AuthenticationPrincipal Long userId,
            @PathVariable Long id,
            @Valid @RequestBody ReminderRequest request
    ) {
        return reminderService.update(userId, id, request);
    }

    @PatchMapping("/{id}/complete")
    public ReminderResponse complete(@AuthenticationPrincipal Long userId, @PathVariable Long id) {
        return reminderService.complete(userId, id);
    }

    @PatchMapping("/{id}/snooze")
    public ReminderResponse snooze(
            @AuthenticationPrincipal Long userId,
            @PathVariable Long id,
            @Valid @RequestBody SnoozeRequest request
    ) {
        return reminderService.snooze(userId, id, request.until());
    }

    @PatchMapping("/{id}/cancel")
    public ReminderResponse cancel(@AuthenticationPrincipal Long userId, @PathVariable Long id) {
        return reminderService.cancel(userId, id);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@AuthenticationPrincipal Long userId, @PathVariable Long id) {
        reminderService.delete(userId, id);
    }
}
