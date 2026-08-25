package com.researchon.controller;

import com.researchon.model.Contribution;
import com.researchon.model.Project;
import com.researchon.model.ProjectStatus;
import com.researchon.model.User;
import com.researchon.repository.ContributionRepository;
import com.researchon.repository.ProjectRepository;
import com.researchon.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.*;

@RestController
@RequestMapping("/api/analytics")
public class AnalyticsController {

    @Autowired
    ProjectRepository projectRepository;

    @Autowired
    ContributionRepository contributionRepository;

    @Autowired
    UserRepository userRepository;

    @GetMapping("/dashboard")
    public ResponseEntity<?> getGlobalStats() {
        List<Project> allProjects = projectRepository.findAll();
        long totalProjects = allProjects.size();
        long activeProjects = allProjects.stream().filter(p -> p.getStatus() == ProjectStatus.ACTIVE).count();
        long proposedProjects = allProjects.stream().filter(p -> p.getStatus() == ProjectStatus.PROPOSED).count();
        long completedProjects = allProjects.stream().filter(p -> p.getStatus() == ProjectStatus.COMPLETED).count();

        // Sample aggregated statistics for dashboard charts
        Map<String, Object> stats = new HashMap<>();
        stats.put("totalProjects", totalProjects);
        stats.put("activeProjects", activeProjects);
        stats.put("proposedProjects", proposedProjects);
        stats.put("completedProjects", completedProjects);
        
        // Target publication statistics (mock summary indices for coordinator dashboards)
        stats.put("departmentStats", List.of(
            Map.of("department", "Computer Science", "publications", 18, "completionRate", 85),
            Map.of("department", "Information Technology", "publications", 12, "completionRate", 79),
            Map.of("department", "Electronics", "publications", 8, "completionRate", 70),
            Map.of("department", "Electrical", "publications", 5, "completionRate", 64)
        ));

        stats.put("publicationReadyIndex", 76.5f); // general program-wide average

        return ResponseEntity.ok(stats);
    }

    @GetMapping("/contributions/{projectId}")
    public ResponseEntity<List<Contribution>> getProjectContributions(@PathVariable UUID projectId) {
        return ResponseEntity.ok(contributionRepository.findByProjectId(projectId));
    }

    @PostMapping("/contributions/seed/{projectId}")
    public ResponseEntity<?> seedProjectContributions(@PathVariable UUID projectId) {
        Optional<Project> projectOptional = projectRepository.findById(projectId);
        if (projectOptional.isEmpty()) {
            return ResponseEntity.badRequest().body(Map.of("message", "Project not found"));
        }

        Project project = projectOptional.get();
        List<Contribution> seeded = new ArrayList<>();

        int count = 0;
        for (User member : project.getMembers()) {
            // Seed a contribution entry
            Random r = new Random();
            int commits = 15 + r.nextInt(35);
            int tasks = 5 + r.nextInt(10);
            int attendance = 8 + r.nextInt(5);
            float score = (commits * 0.4f) + (tasks * 4.0f) + (attendance * 2.0f);
            
            // Normalize score to percentage
            if (score > 100) score = 98.0f;
            if (score < 40) score = 45.0f;

            // Check if contribution already exists
            Optional<Contribution> existing = contributionRepository.findByUserIdAndProjectId(member.getId(), projectId);
            Contribution contribution;
            if (existing.isPresent()) {
                contribution = existing.get();
                contribution.setCommitCount(commits);
                contribution.setTasksCompleted(tasks);
                contribution.setMeetingAttendance(attendance);
                contribution.setScore(score);
            } else {
                contribution = Contribution.builder()
                        .project(project)
                        .user(member)
                        .commitCount(commits)
                        .tasksCompleted(tasks)
                        .meetingAttendance(attendance)
                        .score(score)
                        .build();
            }
            seeded.add(contributionRepository.save(contribution));
            count++;
        }

        return ResponseEntity.ok(Map.of(
                "message", "Successfully seeded " + count + " contribution scores",
                "contributions", seeded
        ));
    }
}
