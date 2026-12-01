package com.personaltracker.Personal.Task.Tracker.controller;

import com.personaltracker.Personal.Task.Tracker.task.Status;
import com.personaltracker.Personal.Task.Tracker.task.Task;
import com.personaltracker.Personal.Task.Tracker.task.TaskRequest;
import com.personaltracker.Personal.Task.Tracker.service.TaskService;
import com.personaltracker.Personal.Task.Tracker.user.User;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/tasks")
@RequiredArgsConstructor
public class TaskController {

    private final TaskService taskService;

    @GetMapping
    public ResponseEntity<List<Task>> getAllTasks(@AuthenticationPrincipal User user) {
        return ResponseEntity.ok(taskService.getAllTasksForUser(user));
    }

    @PostMapping
    public ResponseEntity<Task> createTask(
            @RequestBody TaskRequest request,
            @AuthenticationPrincipal User user
    ) {
        return ResponseEntity.ok(taskService.createTask(request, user));
    }

    @PutMapping("/{id}")
    public ResponseEntity<Task> updateTask(
            @PathVariable Integer id,
            @RequestBody TaskRequest request
    ) {
        return ResponseEntity.ok(taskService.updateTask(id, request));
    }

    @PatchMapping("/{id}/status")
    public ResponseEntity<Task> updateStatus(
            @PathVariable Integer id,
            @RequestBody Status status
    ) {
        return ResponseEntity.ok(taskService.updateStatus(id, status));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteTask(@PathVariable Integer id) {
        taskService.deleteTask(id);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/{id}")
    public ResponseEntity<Task> getTask(
            @PathVariable Integer id,
            @AuthenticationPrincipal User user
    ) {
        return ResponseEntity.ok(taskService.getTaskById(id, user));
    }

    @PatchMapping("/{id}/progress")
    public ResponseEntity<Task> updateProgress(
            @PathVariable Integer id,
            @RequestBody Integer progress,
            @AuthenticationPrincipal User user
    ) {
        return ResponseEntity.ok(taskService.updateProgress(id, progress, user));
    }
}