package com.researchon.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class ProposalCreateRequest {
    @NotBlank
    private String abstractText;

    @NotBlank
    private String keywords;

    private String fullProposalText;

    private Float noveltyScore;
}
