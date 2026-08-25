package com.researchon.dto;

import com.researchon.model.UserRole;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;

import java.util.UUID;

@Data
@Builder
@AllArgsConstructor
public class JwtResponse {
    private String token;
    private final String type = "Bearer";
    private UUID id;
    private String email;
    private String fullName;
    private UserRole role;
    private String department;
}
