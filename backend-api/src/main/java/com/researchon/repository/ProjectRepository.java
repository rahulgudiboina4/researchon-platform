package com.researchon.repository;

import com.researchon.model.Project;
import com.researchon.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface ProjectRepository extends JpaRepository<Project, UUID> {
    List<Project> findByMembersContaining(User user);
    List<Project> findByGuide(User user);
    List<Project> findByCoordinator(User user);
}
