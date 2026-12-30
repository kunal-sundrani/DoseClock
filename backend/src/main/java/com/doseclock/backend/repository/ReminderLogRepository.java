package com.doseclock.backend.repository;

import com.doseclock.backend.entity.ReminderLog;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ReminderLogRepository extends JpaRepository<ReminderLog, Long> {
    List<ReminderLog> findAllByOrderByCreatedAtDesc();
}
