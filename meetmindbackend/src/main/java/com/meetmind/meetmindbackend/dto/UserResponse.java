
package com.meetmind.meetmindbackend.dto;

import com.meetmind.meetmindbackend.entity.User;

public class UserResponse {

    private Long id;
    private String name;
    private String email;
    private String role;
    private String department;
    private String status;

    public UserResponse(User user) {
        this.id = user.getId();
        this.name = user.getName();
        this.email = user.getEmail();
        this.role = user.getRole();
        this.department = user.getDepartment();
        this.status = user.getStatus();
    }

    public Long getId() {
        return id;
    }

    public String getName() {
        return name;
    }

    public String getEmail() {
        return email;
    }

    public String getRole() {
        return role;
    }

    public String getDepartment() {
        return department;
    }

    public String getStatus() {
        return status;
    }
}
