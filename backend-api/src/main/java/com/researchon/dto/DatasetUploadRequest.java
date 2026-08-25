package com.researchon.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class DatasetUploadRequest {
    @NotBlank
    private String name;

    private String description;

    @NotBlank
    private String fileUrl;

    @NotBlank
    private String version;

    private String metadataJson;
}
