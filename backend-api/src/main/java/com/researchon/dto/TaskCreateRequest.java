package com.researchon.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.time.LocalDateTime;

@Data
public class TaskCreateRequest {
    @NotBlank
    private String title;

    private String description;

    private String assigneeEmail;

    private LocalDateTime deadline;

    @NotNull
    private Float weightage;
}
