package com.researchon.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

import java.util.Set;

@Data
public class ProjectCreateRequest {
    @NotBlank
    private String title;

    private String description;

    private String guideEmail;

    private String coordinatorEmail;

    private Set<String> memberEmails;
}
