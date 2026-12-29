package com.meetmind.meetmindbackend.service;

import com.meetmind.meetmindbackend.dto.TeamRequest;
import com.meetmind.meetmindbackend.dto.TeamResponse;
import com.meetmind.meetmindbackend.entity.Team;
import com.meetmind.meetmindbackend.repository.TeamRepository;
import com.meetmind.meetmindbackend.repository.UserRepository;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.HashSet;
import java.util.List;

@Service
@Transactional
public class TeamService {

    private final TeamRepository teamRepository;
    private final UserRepository userRepository;

    public TeamService(
            TeamRepository teamRepository,
            UserRepository userRepository) {

        this.teamRepository = teamRepository;
        this.userRepository = userRepository;
    }

    public TeamResponse createTeam(TeamRequest request) {

        validateName(request.getName());

        if (teamRepository.existsByNameIgnoreCase(request.getName().trim())) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT, "Team name already exists");
        }

        validateUser(request.getCreatedByUserId(), "Creator");

        Team team = new Team();
        team.setName(request.getName().trim());
        team.setDescription(request.getDescription());
        team.setCreatedByUserId(request.getCreatedByUserId());

        if (request.getMemberIds() != null) {
            validateMembers(request.getMemberIds());
            team.setMemberIds(new HashSet<>(request.getMemberIds()));
        }

        return convertToResponse(teamRepository.save(team));
    }

    @Transactional(readOnly = true)
    public List<TeamResponse> getAllTeams() {

        return teamRepository.findAll()
                .stream()
                .map(this::convertToResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public TeamResponse getTeamById(Long id) {

        return convertToResponse(findTeam(id));
    }

    @Transactional(readOnly = true)
    public List<TeamResponse> getTeamsByUser(Long userId) {

        validateUser(userId, "User");

        return teamRepository.findDistinctByMemberIdsContaining(userId)
                .stream()
                .map(this::convertToResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<TeamResponse> searchTeams(String keyword) {

        if (keyword == null || keyword.isBlank()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Search keyword is required");
        }

        return teamRepository.findByNameContainingIgnoreCase(keyword.trim())
                .stream()
                .map(this::convertToResponse)
                .toList();
    }

    public TeamResponse updateTeam(Long id, TeamRequest request) {

        Team team = findTeam(id);

        validateName(request.getName());

        if (!team.getName().equalsIgnoreCase(request.getName().trim())
                && teamRepository.existsByNameIgnoreCase(request.getName().trim())) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT, "Team name already exists");
        }

        team.setName(request.getName().trim());
        team.setDescription(request.getDescription());

        if (request.getCreatedByUserId() != null) {
            validateUser(request.getCreatedByUserId(), "Creator");
            team.setCreatedByUserId(request.getCreatedByUserId());
        }

        // If memberIds is supplied, replace the existing member list.
        // If omitted or null, keep existing members.
        if (request.getMemberIds() != null) {
            validateMembers(request.getMemberIds());
            team.setMemberIds(new HashSet<>(request.getMemberIds()));
        }

        return convertToResponse(teamRepository.save(team));
    }

    public TeamResponse addMember(Long teamId, Long userId) {

        Team team = findTeam(teamId);
        validateUser(userId, "User");

        team.getMemberIds().add(userId);

        return convertToResponse(teamRepository.save(team));
    }

    public TeamResponse removeMember(Long teamId, Long userId) {

        Team team = findTeam(teamId);

        if (!team.getMemberIds().contains(userId)) {
            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND, "User is not a member of this team");
        }

        team.getMemberIds().remove(userId);

        return convertToResponse(teamRepository.save(team));
    }

    @Transactional(readOnly = true)
    public List<Long> getTeamMembers(Long teamId) {

        Team team = findTeam(teamId);

        return team.getMemberIds().stream().toList();
    }

    public void deleteTeam(Long id) {

        Team team = findTeam(id);
        teamRepository.delete(team);
    }

    private Team findTeam(Long id) {

        return teamRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Team not found"));
    }

    private void validateName(String name) {

        if (name == null || name.isBlank()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Team name is required");
        }

        if (name.trim().length() > 255) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Team name cannot exceed 255 characters");
        }
    }

    private void validateUser(Long userId, String label) {

        if (userId != null && !userRepository.existsById(userId)) {
            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND, label + " not found");
        }
    }

    private void validateMembers(List<Long> memberIds) {

        if (memberIds.stream().anyMatch(id -> id == null)) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Member IDs cannot contain null");
        }

        for (Long userId : memberIds) {
            validateUser(userId, "Team member");
        }
    }

    private TeamResponse convertToResponse(Team team) {

        return new TeamResponse(
                team.getId(),
                team.getName(),
                team.getDescription(),
                team.getCreatedByUserId(),
                team.getMemberIds().stream().toList(),
                team.getCreatedAt(),
                team.getUpdatedAt()
        );
    }
}