package com.researchon.repository;

import com.researchon.model.Contribution;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface ContributionRepository extends JpaRepository<Contribution, UUID> {
    List<Contribution> findByProjectId(UUID projectId);
    Optional<Contribution> findByUserIdAndProjectId(UUID userId, UUID projectId);
}
