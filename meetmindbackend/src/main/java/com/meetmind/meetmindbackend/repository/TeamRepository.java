package com.meetmind.meetmindbackend.repository;

import com.meetmind.meetmindbackend.entity.Team;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface TeamRepository extends JpaRepository<Team, Long> {

    boolean existsByNameIgnoreCase(String name);

    List<Team> findByNameContainingIgnoreCase(String keyword);

    List<Team> findDistinctByMemberIdsContaining(Long userId);
}