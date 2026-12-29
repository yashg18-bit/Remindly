package com.remindly.reminder;

import com.remindly.domain.ReminderStatus;
import com.remindly.notification.Notification;
import com.remindly.notification.NotificationRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.List;

@Component
public class ReminderScheduler {

    private static final Logger log = LoggerFactory.getLogger(ReminderScheduler.class);

    private final ReminderRepository reminderRepository;
    private final NotificationRepository notificationRepository;
    private final JavaMailSender mailSender;

    public ReminderScheduler(
            ReminderRepository reminderRepository,
            NotificationRepository notificationRepository,
            JavaMailSender mailSender
    ) {
        this.reminderRepository = reminderRepository;
        this.notificationRepository = notificationRepository;
        this.mailSender = mailSender;
    }

    @Scheduled(fixedDelay = 60_000)
    @Transactional
    public void dispatchDueReminders() {
        Instant now = Instant.now();
        List<Reminder> due = reminderRepository.findAllByStatusAndRemindAtLessThanEqual(ReminderStatus.PENDING, now);
        for (Reminder reminder : due) {
            reminder.setStatus(ReminderStatus.SENT);
            reminder.setSentAt(now);
            reminderRepository.save(reminder);

            notificationRepository.save(new Notification(
                    reminder.getUser(),
                    reminder.getId(),
                    reminder.getTitle(),
                    reminder.getDescription()
            ));

            trySendEmail(reminder);
        }
    }

    private void trySendEmail(Reminder reminder) {
        try {
            SimpleMailMessage msg = new SimpleMailMessage();
            msg.setTo(reminder.getUser().getEmail());
            msg.setSubject("Remindly: " + reminder.getTitle());
            msg.setText(reminder.getDescription() != null ? reminder.getDescription() : reminder.getTitle());
            mailSender.send(msg);
        } catch (Exception ex) {
            log.warn("Failed to send reminder email for id={}: {}", reminder.getId(), ex.getMessage());
        }
    }
}
