package com.researchon.controller;

import com.researchon.dto.TaskCreateRequest;
import com.researchon.model.Project;
import com.researchon.model.Task;
import com.researchon.model.TaskStatus;
import com.researchon.model.User;
import com.researchon.repository.ProjectRepository;
import com.researchon.repository.TaskRepository;
import com.researchon.repository.UserRepository;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;

@RestController
@RequestMapping("/api")
public class TaskController {

    @Autowired
    TaskRepository taskRepository;

    @Autowired
    ProjectRepository projectRepository;

    @Autowired
    UserRepository userRepository;

    @GetMapping("/projects/{projectId}/tasks")
    public ResponseEntity<List<Task>> getProjectTasks(@PathVariable UUID projectId) {
        return ResponseEntity.ok(taskRepository.findByProjectId(projectId));
    }

    @PostMapping("/projects/{projectId}/tasks")
    public ResponseEntity<?> createTask(@PathVariable UUID projectId, @Valid @RequestBody TaskCreateRequest request) {
        Optional<Project> projectOptional = projectRepository.findById(projectId);
        if (projectOptional.isEmpty()) {
            return ResponseEntity.badRequest().body(Map.of("message", "Project not found"));
        }

        Project project = projectOptional.get();
        User assignee = null;
        if (request.getAssigneeEmail() != null && !request.getAssigneeEmail().isBlank()) {
            assignee = userRepository.findByEmail(request.getAssigneeEmail()).orElse(null);
        }

        Task task = Task.builder()
                .project(project)
                .title(request.getTitle())
                .description(request.getDescription())
                .status(TaskStatus.TODO)
                .assignee(assignee)
                .deadline(request.getDeadline())
                .weightage(request.getWeightage())
                .build();

        Task saved = taskRepository.save(task);
        return ResponseEntity.ok(saved);
    }

    @PutMapping("/tasks/{taskId}")
    public ResponseEntity<?> updateTask(
            @PathVariable UUID taskId,
            @RequestBody Map<String, Object> payload) {
        
        Optional<Task> taskOptional = taskRepository.findById(taskId);
        if (taskOptional.isEmpty()) {
            return ResponseEntity.notFound().build();
        }

        Task task = taskOptional.get();

        if (payload.containsKey("title")) {
            task.setTitle((String) payload.get("title"));
        }
        if (payload.containsKey("description")) {
            task.setDescription((String) payload.get("description"));
        }
        if (payload.containsKey("status")) {
            try {
                task.setStatus(TaskStatus.valueOf(((String) payload.get("status")).toUpperCase()));
            } catch (Exception ignored) {}
        }
        if (payload.containsKey("weightage")) {
            task.setWeightage(Float.valueOf(payload.get("weightage").toString()));
        }
        if (payload.containsKey("assigneeEmail")) {
            String email = (String) payload.get("assigneeEmail");
            if (email == null || email.isBlank()) {
                task.setAssignee(null);
            } else {
                userRepository.findByEmail(email).ifPresent(task::setAssignee);
            }
        }

        Task saved = taskRepository.save(task);
        return ResponseEntity.ok(saved);
    }

    @DeleteMapping("/tasks/{taskId}")
    public ResponseEntity<?> deleteTask(@PathVariable UUID taskId) {
        if (!taskRepository.existsById(taskId)) {
            return ResponseEntity.notFound().build();
        }
        taskRepository.deleteById(taskId);
        return ResponseEntity.ok(Map.of("message", "Task deleted successfully"));
    }
}
