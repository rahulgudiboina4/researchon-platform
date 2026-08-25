package com.researchon.controller;

import com.researchon.config.UserDetailsImpl;
import com.researchon.dto.CommentCreateRequest;
import com.researchon.model.Comment;
import com.researchon.model.Project;
import com.researchon.model.User;
import com.researchon.repository.CommentRepository;
import com.researchon.repository.ProjectRepository;
import com.researchon.repository.UserRepository;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;

@RestController
@RequestMapping("/api/projects/{projectId}/comments")
public class CollaborationController {

    @Autowired
    CommentRepository commentRepository;

    @Autowired
    ProjectRepository projectRepository;

    @Autowired
    UserRepository userRepository;

    @GetMapping
    public ResponseEntity<List<Comment>> getComments(@PathVariable UUID projectId) {
        return ResponseEntity.ok(commentRepository.findByProjectIdOrderByCreatedAtAsc(projectId));
    }

    @PostMapping
    public ResponseEntity<?> addComment(
            @PathVariable UUID projectId,
            @Valid @RequestBody CommentCreateRequest request,
            @AuthenticationPrincipal UserDetailsImpl userDetails) {
        
        Optional<Project> projectOptional = projectRepository.findById(projectId);
        if (projectOptional.isEmpty()) {
            return ResponseEntity.badRequest().body(Map.of("message", "Project not found"));
        }

        Project project = projectOptional.get();
        User author = userRepository.findById(userDetails.getId())
                .orElseThrow(() -> new RuntimeException("Current user not found"));

        Comment comment = Comment.builder()
                .project(project)
                .author(author)
                .content(request.getContent())
                .build();

        Comment saved = commentRepository.save(comment);
        return ResponseEntity.ok(saved);
    }
}
