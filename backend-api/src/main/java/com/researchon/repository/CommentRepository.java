package com.researchon.repository;

import com.researchon.model.Comment;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface CommentRepository extends JpaRepository<Comment, UUID> {
    List<Comment> findByProjectIdOrderByCreatedAtAsc(UUID projectId);
}
