package com.personaltracker.Personal.Task.Tracker.service;

import com.personaltracker.Personal.Task.Tracker.exception.TaskValidationException;
import com.personaltracker.Personal.Task.Tracker.repository.TaskRepository;
import com.personaltracker.Personal.Task.Tracker.task.Status;
import com.personaltracker.Personal.Task.Tracker.task.Task;
import com.personaltracker.Personal.Task.Tracker.task.TaskRequest;
import com.personaltracker.Personal.Task.Tracker.user.User;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Objects;

@Service
@RequiredArgsConstructor
public class TaskServiceImpl implements TaskService {

    private final TaskRepository taskRepository;


    @Override
    public List<Task> getAllTasksForUser(User user) {
        return taskRepository.findByUserId(user.getId());
    }
    @Override
    public Task getTaskById(Integer taskId, User user) {
        var task = taskRepository.findById(taskId)
                .orElseThrow(() -> new RuntimeException("Task not found"));

        if (!Objects.equals(task.getUser().getId(), user.getId())) {
            throw new RuntimeException("Task not found");
        }

        return task;
    }

    @Override
    public Task createTask(TaskRequest request, User user) {
        validateFields(request);
        validateForCreate(request, user);
        var task = Task.builder()

                .title(request.getTitle().trim())
                .description(request.getDescription())
                .status(Status.PENDING).progress(0)
                .priority(request.getPriority())
                .category(request.getCategory())
                .dueDate(request.getDueDate())
                .createdAt(LocalDateTime.now())
                .updatedAt(LocalDateTime.now())
                .user(user)
                .build();

        return taskRepository.save(task);
    }

    @Override
    public Task updateTask(Integer taskId, TaskRequest request) {
        validateFields(request);
        var task = taskRepository.findById(taskId)
                .orElseThrow(() -> new RuntimeException("Task not found"));

        task.setTitle(request.getTitle().trim());
        task.setDescription(request.getDescription());
        task.setPriority(request.getPriority());
        task.setCategory(request.getCategory());
        task.setDueDate(request.getDueDate());
        task.setUpdatedAt(LocalDateTime.now());

        return taskRepository.save(task);
    }

    @Override

    public Task updateStatus(Integer taskId, Status status) {
        var task = taskRepository.findById(taskId)
                .orElseThrow(() -> new RuntimeException("Task not found"));

        task.setStatus(status);
        if (status == Status.COMPLETED) task.setProgress(100);
        else if (status == Status.PENDING) task.setProgress(0);
        task.setUpdatedAt(LocalDateTime.now());

        return taskRepository.save(task);
    }

    @Override

    public Task updateProgress(Integer taskId, Integer progress, User user) {
        var task = getTaskById(taskId, user);

        int value = Math.max(0, Math.min(100, progress));
        task.setProgress(value);

        if (value == 100) task.setStatus(Status.COMPLETED);
        else if (value > 0) task.setStatus(Status.IN_PROGRESS);
        else task.setStatus(Status.PENDING);

        task.setUpdatedAt(LocalDateTime.now());
        return taskRepository.save(task);
    }

    private void validateFields(TaskRequest request) {
        if (request.getTitle() == null || request.getTitle().isBlank()) {
            throw new TaskValidationException("Title is required");
        }
        if (request.getTitle().trim().length() > 100) {
            throw new TaskValidationException("Title must be 100 characters or less");
        }
        if (request.getDescription() != null && request.getDescription().length() > 255) {
            throw new TaskValidationException("Description must be 255 characters or less");
        }
        if (request.getPriority() == null) {
            throw new TaskValidationException("Priority is required");
        }
        if (request.getCategory() == null) {
            throw new TaskValidationException("Category is required");
        }
    }

    private void validateForCreate(TaskRequest request, User user) {
        if (request.getDueDate() != null && request.getDueDate().isBefore(LocalDate.now())) {
            throw new TaskValidationException("Due date cannot be in the past");
        }
        if (taskRepository.existsByUserIdAndTitleIgnoreCase(user.getId(), request.getTitle().trim())) {
            throw new TaskValidationException("You already have a task with this title");
        }
    }

    @Override
    public void deleteTask(Integer taskId) {
        taskRepository.deleteById(taskId);
    }
}