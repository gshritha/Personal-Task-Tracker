package com.personaltracker.Personal.Task.Tracker.service;

import com.personaltracker.Personal.Task.Tracker.task.Status;
import com.personaltracker.Personal.Task.Tracker.task.Task;
import com.personaltracker.Personal.Task.Tracker.task.TaskRequest;
import com.personaltracker.Personal.Task.Tracker.user.User;

import java.util.List;

public interface TaskService {
    List<Task> getAllTasksForUser(User user);

    Task getTaskById(Integer taskId, User user);

    Task createTask(TaskRequest request, User user);

    Task updateTask(Integer taskId, TaskRequest request);

    Task updateStatus(Integer taskId, Status status);

    Task updateProgress(Integer taskId, Integer progress, User user);

    void deleteTask(Integer taskId);
}