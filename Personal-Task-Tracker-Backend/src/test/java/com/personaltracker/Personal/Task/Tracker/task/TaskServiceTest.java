package com.personaltracker.Personal.Task.Tracker.task;

import com.personaltracker.Personal.Task.Tracker.repository.TaskRepository;
import com.personaltracker.Personal.Task.Tracker.service.TaskServiceImpl;
import com.personaltracker.Personal.Task.Tracker.user.User;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class TaskServiceTest {

    @Mock
    private TaskRepository taskRepository;

    @InjectMocks
    private TaskServiceImpl taskService;

    private User testUser;
    private TaskRequest testRequest;

    @BeforeEach
    void setUp() {
        testUser = User.builder()
                .id(1)
                .firstname("Test")
                .lastname("User")
                .email("test@example.com")
                .build();

        testRequest = TaskRequest.builder()
                .title("Finish report")
                .description("Quarterly report for mentor")
                .priority(Priority.HIGH)
                .category(Category.WORK)
                .dueDate(LocalDate.now())
                .build();
    }

    @Test
    void createTask_shouldSetStatusToPending() {
        // Arrange: whenever save() is called, just return whatever Task was passed in
        when(taskRepository.save(any(Task.class))).thenAnswer(invocation -> invocation.getArgument(0));

        // Act
        Task result = taskService.createTask(testRequest, testUser);

        // Assert: a brand new task should always start as PENDING, regardless of input
        assertEquals(Status.PENDING, result.getStatus());
        assertEquals("Finish report", result.getTitle());
        assertEquals(testUser, result.getUser());
        verify(taskRepository, times(1)).save(any(Task.class));
    }

    @Test
    void getAllTasksForUser_shouldReturnOnlyThatUsersTasks() {
        // Arrange
        Task task1 = Task.builder().id(1).title("Task A").user(testUser).build();
        Task task2 = Task.builder().id(2).title("Task B").user(testUser).build();
        when(taskRepository.findByUserId(testUser.getId())).thenReturn(List.of(task1, task2));

        // Act
        List<Task> result = taskService.getAllTasksForUser(testUser);

        // Assert
        assertEquals(2, result.size());
        verify(taskRepository).findByUserId(testUser.getId());
    }

    @Test
    void updateTask_shouldUpdateFieldsWhenTaskExists() {
        // Arrange: pretend a task with id=5 already exists in the "database"
        Task existingTask = Task.builder()
                .id(5)
                .title("Old title")
                .priority(Priority.LOW)
                .category(Category.OTHER)
                .status(Status.PENDING)
                .build();

        when(taskRepository.findById(5)).thenReturn(Optional.of(existingTask));
        when(taskRepository.save(any(Task.class))).thenAnswer(invocation -> invocation.getArgument(0));

        // Act
        Task result = taskService.updateTask(5, testRequest);

        // Assert: fields should now match the new request, not the old task
        assertEquals("Finish report", result.getTitle());
        assertEquals(Priority.HIGH, result.getPriority());
        assertEquals(Category.WORK, result.getCategory());
    }

    @Test
    void updateTask_shouldThrowExceptionWhenTaskDoesNotExist() {
        // Arrange: no task with id=99 exists
        when(taskRepository.findById(99)).thenReturn(Optional.empty());

        // Act + Assert: calling update on a missing task should fail loudly, not silently
        assertThrows(RuntimeException.class, () -> taskService.updateTask(99, testRequest));
    }

    @Test
    void updateStatus_shouldChangeStatusToCompleted() {
        // Arrange
        Task existingTask = Task.builder().id(3).status(Status.PENDING).build();
        when(taskRepository.findById(3)).thenReturn(Optional.of(existingTask));
        when(taskRepository.save(any(Task.class))).thenAnswer(invocation -> invocation.getArgument(0));

        // Act
        Task result = taskService.updateStatus(3, Status.COMPLETED);

        // Assert
        assertEquals(Status.COMPLETED, result.getStatus());
    }

    @Test
    void deleteTask_shouldCallRepositoryDeleteById() {
        // Act
        taskService.deleteTask(7);

        // Assert: verify the repository's delete method was actually called with the right id
        verify(taskRepository, times(1)).deleteById(7);
    }
}