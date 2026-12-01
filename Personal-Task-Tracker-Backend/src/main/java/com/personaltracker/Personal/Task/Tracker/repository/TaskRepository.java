package com.personaltracker.Personal.Task.Tracker.repository;

import com.personaltracker.Personal.Task.Tracker.task.Task;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface TaskRepository extends JpaRepository<Task, Integer> {
    List<Task> findByUserId(Integer userId);
    boolean existsByUserIdAndTitleIgnoreCase(Integer userId, String title);
}