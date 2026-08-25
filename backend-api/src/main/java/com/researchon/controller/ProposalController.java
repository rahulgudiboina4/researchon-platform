package com.researchon.controller;

import com.researchon.config.UserDetailsImpl;
import com.researchon.dto.ProposalCreateRequest;
import com.researchon.model.*;
import com.researchon.repository.ProjectRepository;
import com.researchon.repository.ProposalRepository;
import com.researchon.repository.UserRepository;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.Map;
import java.util.Optional;
import java.util.UUID;

@RestController
@RequestMapping("/api")
public class ProposalController {

    @Autowired
    ProposalRepository proposalRepository;

    @Autowired
    ProjectRepository projectRepository;

    @Autowired
    UserRepository userRepository;

    @GetMapping("/projects/{projectId}/proposals")
    public ResponseEntity<?> getProposalByProject(@PathVariable UUID projectId) {
        Optional<Proposal> proposalOptional = proposalRepository.findByProjectId(projectId);
        if (proposalOptional.isEmpty()) {
            return ResponseEntity.notFound().build();
        }
        return ResponseEntity.ok(proposalOptional.get());
    }

    @PostMapping("/projects/{projectId}/proposals")
    public ResponseEntity<?> submitProposal(@PathVariable UUID projectId, @Valid @RequestBody ProposalCreateRequest request) {
        Optional<Project> projectOptional = projectRepository.findById(projectId);
        if (projectOptional.isEmpty()) {
            return ResponseEntity.badRequest().body(Map.of("message", "Project not found"));
        }

        Project project = projectOptional.get();
        if (proposalRepository.findByProjectId(projectId).isPresent()) {
            return ResponseEntity.badRequest().body(Map.of("message", "Proposal already submitted for this project"));
        }

        Proposal proposal = Proposal.builder()
                .project(project)
                .abstractText(request.getAbstractText())
                .keywords(request.getKeywords())
                .fullProposalText(request.getFullProposalText())
                .status(ProposalStatus.PENDING)
                .noveltyScore(request.getNoveltyScore() != null ? request.getNoveltyScore() : 0.85f)
                .build();

        Proposal saved = proposalRepository.save(proposal);
        return ResponseEntity.ok(saved);
    }

    @PutMapping("/proposals/{proposalId}/status")
    public ResponseEntity<?> updateProposalStatus(
            @PathVariable UUID proposalId,
            @RequestBody Map<String, String> payload,
            @AuthenticationPrincipal UserDetailsImpl userDetails) {
        
        Optional<Proposal> proposalOptional = proposalRepository.findById(proposalId);
        if (proposalOptional.isEmpty()) {
            return ResponseEntity.notFound().build();
        }

        Proposal proposal = proposalOptional.get();
        Project project = proposal.getProject();

        // Security check: Only guide, coordinator, or admin can approve/reject
        boolean isAuthorized = userDetails.getRole() == UserRole.ADMIN 
                || (project.getGuide() != null && project.getGuide().getId().equals(userDetails.getId()))
                || (project.getCoordinator() != null && project.getCoordinator().getId().equals(userDetails.getId()));

        if (!isAuthorized) {
            return ResponseEntity.status(403).body(Map.of("message", "Access denied: Only project guides or coordinators can update status"));
        }

        String newStatusStr = payload.get("status");
        if (newStatusStr == null) {
            return ResponseEntity.badRequest().body(Map.of("message", "Status is required"));
        }

        try {
            ProposalStatus newStatus = ProposalStatus.valueOf(newStatusStr.toUpperCase());
            proposal.setStatus(newStatus);
            
            // If approved, update project status to ACTIVE
            if (newStatus == ProposalStatus.APPROVED) {
                project.setStatus(ProjectStatus.ACTIVE);
                projectRepository.save(project);
            }
            
            proposalRepository.save(proposal);
            return ResponseEntity.ok(proposal);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(Map.of("message", "Invalid proposal status. Must be PENDING, APPROVED, REJECTED, REVISION_REQUIRED"));
        }
    }
}
