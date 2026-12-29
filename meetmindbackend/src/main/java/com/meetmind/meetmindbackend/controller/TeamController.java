package com.meetmind.meetmindbackend.controller;

import com.meetmind.meetmindbackend.dto.TeamRequest;
import com.meetmind.meetmindbackend.dto.TeamResponse;
import com.meetmind.meetmindbackend.service.TeamService;

import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/teams")
@CrossOrigin(origins = "http://localhost:5173")
public class TeamController {

    private final TeamService teamService;

    public TeamController(TeamService teamService) {
        this.teamService = teamService;
    }

    @PostMapping
    public TeamResponse createTeam(@RequestBody TeamRequest request) {
        return teamService.createTeam(request);
    }

    @GetMapping
    public List<TeamResponse> getAllTeams() {
        return teamService.getAllTeams();
    }

    @GetMapping("/{id}")
    public TeamResponse getTeamById(@PathVariable Long id) {
        return teamService.getTeamById(id);
    }

    @GetMapping("/user/{userId}")
    public List<TeamResponse> getTeamsByUser(
            @PathVariable Long userId) {
        return teamService.getTeamsByUser(userId);
    }

    @GetMapping("/search")
    public List<TeamResponse> searchTeams(
            @RequestParam String keyword) {
        return teamService.searchTeams(keyword);
    }

    @PostMapping("/{teamId}/members/{userId}")
    public TeamResponse addMember(
            @PathVariable Long teamId,
            @PathVariable Long userId) {
        return teamService.addMember(teamId, userId);
    }

    @DeleteMapping("/{teamId}/members/{userId}")
    public TeamResponse removeMember(
            @PathVariable Long teamId,
            @PathVariable Long userId) {
        return teamService.removeMember(teamId, userId);
    }

    @GetMapping("/{teamId}/members")
    public List<Long> getTeamMembers(@PathVariable Long teamId) {
        return teamService.getTeamMembers(teamId);
    }

    @PutMapping("/{id}")
    public TeamResponse updateTeam(
            @PathVariable Long id,
            @RequestBody TeamRequest request) {
        return teamService.updateTeam(id, request);
    }

    @DeleteMapping("/{id}")
    public String deleteTeam(@PathVariable Long id) {
        teamService.deleteTeam(id);
        return "Team deleted successfully";
    }
}