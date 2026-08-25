package com.researchon.controller;

import com.researchon.config.UserDetailsImpl;
import com.researchon.dto.ProjectCreateRequest;
import com.researchon.model.Project;
import com.researchon.model.ProjectStatus;
import com.researchon.model.User;
import com.researchon.repository.ProjectRepository;
import com.researchon.repository.UserRepository;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.*;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/projects")
public class ProjectController {

    @Autowired
    ProjectRepository projectRepository;

    @Autowired
    UserRepository userRepository;

    @GetMapping
    public ResponseEntity<List<Project>> getMyProjects(@AuthenticationPrincipal UserDetailsImpl userDetails) {
        User currentUser = userRepository.findById(userDetails.getId())
                .orElseThrow(() -> new RuntimeException("Current user not found"));

        List<Project> projects;
        switch (currentUser.getRole()) {
            case GUIDE:
                projects = projectRepository.findByGuide(currentUser);
                break;
            case COORDINATOR:
                projects = projectRepository.findByCoordinator(currentUser);
                break;
            case STUDENT:
                projects = projectRepository.findByMembersContaining(currentUser);
                break;
            case ADMIN:
                projects = projectRepository.findAll();
                break;
            default:
                projects = new ArrayList<>();
        }
        return ResponseEntity.ok(projects);
    }

    @GetMapping("/{id}")
    public ResponseEntity<?> getProjectById(@PathVariable UUID id, @AuthenticationPrincipal UserDetailsImpl userDetails) {
        Optional<Project> projectOptional = projectRepository.findById(id);
        if (projectOptional.isEmpty()) {
            return ResponseEntity.notFound().build();
        }

        Project project = projectOptional.get();
        // Permission check
        boolean hasAccess = userDetails.getRole() == com.researchon.model.UserRole.ADMIN 
                || (project.getGuide() != null && project.getGuide().getId().equals(userDetails.getId()))
                || (project.getCoordinator() != null && project.getCoordinator().getId().equals(userDetails.getId()))
                || project.getMembers().stream().anyMatch(m -> m.getId().equals(userDetails.getId()));

        if (!hasAccess) {
            return ResponseEntity.status(403).body(Map.of("message", "Access denied to this project"));
        }

        return ResponseEntity.ok(project);
    }

    @PostMapping
    public ResponseEntity<?> createProject(@Valid @RequestBody ProjectCreateRequest request, @AuthenticationPrincipal UserDetailsImpl userDetails) {
        User currentUser = userRepository.findById(userDetails.getId())
                .orElseThrow(() -> new RuntimeException("Current user not found"));

        User guide = null;
        if (request.getGuideEmail() != null && !request.getGuideEmail().isBlank()) {
            guide = userRepository.findByEmail(request.getGuideEmail()).orElse(null);
        }

        User coordinator = null;
        if (request.getCoordinatorEmail() != null && !request.getCoordinatorEmail().isBlank()) {
            coordinator = userRepository.findByEmail(request.getCoordinatorEmail()).orElse(null);
        }

        Set<User> members = new HashSet<>();
        if (request.getMemberEmails() != null) {
            for (String email : request.getMemberEmails()) {
                userRepository.findByEmail(email).ifPresent(members::add);
            }
        }
        
        // If creator is student, automatically add them to members list
        if (currentUser.getRole() == com.researchon.model.UserRole.STUDENT) {
            members.add(currentUser);
        }

        Project project = Project.builder()
                .title(request.getTitle())
                .description(request.getDescription())
                .status(ProjectStatus.PROPOSED)
                .guide(guide)
                .coordinator(coordinator)
                .members(members)
                .build();

        Project saved = projectRepository.save(project);
        return ResponseEntity.ok(saved);
    }
}
