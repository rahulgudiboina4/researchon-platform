package com.researchon.controller;

import com.researchon.dto.DatasetUploadRequest;
import com.researchon.model.Dataset;
import com.researchon.model.Project;
import com.researchon.repository.DatasetRepository;
import com.researchon.repository.ProjectRepository;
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
public class DatasetController {

    @Autowired
    DatasetRepository datasetRepository;

    @Autowired
    ProjectRepository projectRepository;

    @GetMapping("/projects/{projectId}/datasets")
    public ResponseEntity<List<Dataset>> getProjectDatasets(@PathVariable UUID projectId) {
        return ResponseEntity.ok(datasetRepository.findByProjectId(projectId));
    }

    @PostMapping("/projects/{projectId}/datasets")
    public ResponseEntity<?> addDataset(@PathVariable UUID projectId, @Valid @RequestBody DatasetUploadRequest request) {
        Optional<Project> projectOptional = projectRepository.findById(projectId);
        if (projectOptional.isEmpty()) {
            return ResponseEntity.badRequest().body(Map.of("message", "Project not found"));
        }

        Project project = projectOptional.get();

        Dataset dataset = Dataset.builder()
                .project(project)
                .name(request.getName())
                .description(request.getDescription())
                .fileUrl(request.getFileUrl())
                .version(request.getVersion())
                .metadataJson(request.getMetadataJson() != null ? request.getMetadataJson() : "{}")
                .build();

        Dataset saved = datasetRepository.save(dataset);
        return ResponseEntity.ok(saved);
    }

    @GetMapping("/datasets/{datasetId}")
    public ResponseEntity<Dataset> getDatasetDetails(@PathVariable UUID datasetId) {
        return datasetRepository.findById(datasetId)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }
}
