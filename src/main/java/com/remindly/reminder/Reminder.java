package com.remindly.reminder;

import com.remindly.domain.BaseEntity;
import com.remindly.domain.ReminderStatus;
import com.remindly.user.User;
import jakarta.persistence.*;

import java.time.Instant;

@Entity
@Table(name = "reminders")
public class Reminder extends BaseEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @Column(name = "resource_id")
    private Long resourceId;

    @Column(nullable = false)
    private String title;

    private String description;

    @Column(name = "remind_at", nullable = false)
    private Instant remindAt;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 24)
    private ReminderStatus status = ReminderStatus.PENDING;

    @Column(name = "snoozed_until")
    private Instant snoozedUntil;

    @Column(name = "sent_at")
    private Instant sentAt;

    protected Reminder() {
    }

    public Reminder(User user, Long resourceId, String title, String description, Instant remindAt) {
        this.user = user;
        this.resourceId = resourceId;
        this.title = title;
        this.description = description;
        this.remindAt = remindAt;
    }

    public Long getId() { return id; }
    public User getUser() { return user; }
    public Long getResourceId() { return resourceId; }
    public void setResourceId(Long resourceId) { this.resourceId = resourceId; }
    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }
    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }
    public Instant getRemindAt() { return remindAt; }
    public void setRemindAt(Instant remindAt) { this.remindAt = remindAt; }
    public ReminderStatus getStatus() { return status; }
    public void setStatus(ReminderStatus status) { this.status = status; }
    public Instant getSnoozedUntil() { return snoozedUntil; }
    public void setSnoozedUntil(Instant snoozedUntil) { this.snoozedUntil = snoozedUntil; }
    public Instant getSentAt() { return sentAt; }
    public void setSentAt(Instant sentAt) { this.sentAt = sentAt; }
}
