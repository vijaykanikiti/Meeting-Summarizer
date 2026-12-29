import React, { useEffect, useMemo, useState } from "react";
import Layout from "../components/Layout";
import {
    ShieldCheck,
    Users,
    UserCog,
    Search,
    Edit,
    Trash2,
    X,
    CheckCircle,
    Lock,
    Save
} from "lucide-react";

import {
    getAdminUsers,
    updateAdminUserRole,
    updateAdminUserStatus
} from "../api/adminApi";

import { deleteUser as deleteUserApi } from "../api/userApi";

import "../css/AdminRoles.css";

const normalizeRole = role => {
    const value = (role || "MEMBER").toLowerCase();

    if (value.includes("admin")) return "Admin";
    if (value.includes("organizer")) return "Organizer";

    return "Member";
};

const normalizeStatus = status => {
    return (status || "Active").toLowerCase() === "inactive"
        ? "Inactive"
        : "Active";
};

const getArray = response => {
    if (Array.isArray(response)) return response;
    if (Array.isArray(response?.data)) return response.data;
    if (Array.isArray(response?.content)) return response.content;
    if (Array.isArray(response?.data?.content)) return response.data.content;

    return [];
};

function AdminRoles() {
    const [users, setUsers] = useState([]);
    const [search, setSearch] = useState("");
    const [roleFilter, setRoleFilter] = useState("All");
    const [statusFilter, setStatusFilter] = useState("All");

    const [selectedUser, setSelectedUser] = useState(null);
    const [deleteUser, setDeleteUser] = useState(null);

    const [notification, setNotification] = useState("");
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [deleting, setDeleting] = useState(false);

    // Load users from backend
    const loadUsers = async () => {
        try {
            setLoading(true);

            const response = await getAdminUsers();
            setUsers(getArray(response));
        } catch (error) {
            console.error("Error loading users:", error);
            showNotification(
                error.response?.data?.message || "Unable to load users."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadUsers();
    }, []);

    const showNotification = message => {
        setNotification(message);
        setTimeout(() => setNotification(""), 3000);
    };

    const filteredUsers = useMemo(() => {
        return users.filter(user => {
            const query = search.toLowerCase();

            const matchesSearch =
                (user.name || user.fullName || "").toLowerCase().includes(query) ||
                (user.email || "").toLowerCase().includes(query) ||
                (user.department || "").toLowerCase().includes(query);

            const matchesRole =
                roleFilter === "All" ||
                normalizeRole(user.role) === roleFilter;

            const matchesStatus =
                statusFilter === "All" ||
                normalizeStatus(user.status) === statusFilter;

            return matchesSearch && matchesRole && matchesStatus;
        });
    }, [users, search, roleFilter, statusFilter]);

    const stats = useMemo(() => ({
        total: users.length,
        admins: users.filter(
            user => normalizeRole(user.role) === "Admin"
        ).length,
        organizers: users.filter(
            user => normalizeRole(user.role) === "Organizer"
        ).length,
        members: users.filter(
            user => normalizeRole(user.role) === "Member"
        ).length,
        active: users.filter(
            user => normalizeStatus(user.status) === "Active"
        ).length
    }), [users]);

    // Save role and status through backend APIs
    const handleSaveRole = async () => {
        if (!selectedUser) return;

        try {
            setSaving(true);

            const originalUser = users.find(
                user => String(user.id) === String(selectedUser.id)
            );

            if (!originalUser) {
                showNotification("User not found.");
                return;
            }

            const newRole = selectedUser.role.toUpperCase();
            const newStatus = selectedUser.status;

            const oldRole = normalizeRole(originalUser.role);
            const oldStatus = normalizeStatus(originalUser.status);

            if (newRole !== oldRole.toUpperCase()) {
                await updateAdminUserRole(selectedUser.id, newRole);
            }

            if (newStatus !== oldStatus) {
                await updateAdminUserStatus(selectedUser.id, newStatus);
            }

            await loadUsers();

            setSelectedUser(null);
            showNotification("User role and status updated successfully.");
        } catch (error) {
            console.error("Error updating user access:", error);

            showNotification(
                error.response?.data?.message ||
                "Failed to update user role or status."
            );
        } finally {
            setSaving(false);
        }
    };

    // Delete user through backend
    const handleDelete = async () => {
        if (!deleteUser) return;

        try {
            setDeleting(true);

            await deleteUserApi(deleteUser.id);

            setUsers(previous =>
                previous.filter(
                    user => String(user.id) !== String(deleteUser.id)
                )
            );

            setDeleteUser(null);
            showNotification("User record deleted successfully.");
        } catch (error) {
            console.error("Error deleting user:", error);

            showNotification(
                error.response?.data?.message ||
                "Failed to delete user."
            );
        } finally {
            setDeleting(false);
        }
    };

    const getInitials = name => {
        return (name || "U")
            .split(" ")
            .filter(Boolean)
            .slice(0, 2)
            .map(part => part[0])
            .join("")
            .toUpperCase();
    };

    const getRoleClass = role => {
        return normalizeRole(role).toLowerCase();
    };

    const permissionDescriptions = {
        Admin: [
            "View platform analytics",
            "Manage users and roles",
            "Manage all meeting records",
            "Review activity logs and storage"
        ],
        Organizer: [
            "Create and manage meetings",
            "Upload meeting recordings",
            "Manage AI summaries and transcripts",
            "Assign and track action items"
        ],
        Member: [
            "View assigned meetings",
            "Read meeting summaries",
            "Update assigned task status",
            "Participate in team discussions"
        ]
    };

    return (
        <Layout userRole="admin">
            <div className="admin-roles-page">

                <div className="roles-header">
                    <div>
                        <span className="roles-eyebrow">ADMINISTRATION</span>
                        <h1>Role Management</h1>
                        <p>
                            Manage user roles, account status and access permissions.
                        </p>
                    </div>

                    <div className="roles-header-icon">
                        <ShieldCheck size={25} />
                    </div>
                </div>

                {/* Statistics */}
                <div className="roles-stats-grid">
                    <div className="roles-stat-card">
                        <div className="roles-stat-icon purple">
                            <Users size={22} />
                        </div>
                        <div>
                            <p>Total Users</p>
                            <h2>{stats.total}</h2>
                        </div>
                    </div>

                    <div className="roles-stat-card">
                        <div className="roles-stat-icon red">
                            <ShieldCheck size={22} />
                        </div>
                        <div>
                            <p>Administrators</p>
                            <h2>{stats.admins}</h2>
                        </div>
                    </div>

                    <div className="roles-stat-card">
                        <div className="roles-stat-icon blue">
                            <UserCog size={22} />
                        </div>
                        <div>
                            <p>Organizers</p>
                            <h2>{stats.organizers}</h2>
                        </div>
                    </div>

                    <div className="roles-stat-card">
                        <div className="roles-stat-icon green">
                            <Users size={22} />
                        </div>
                        <div>
                            <p>Team Members</p>
                            <h2>{stats.members}</h2>
                        </div>
                    </div>
                </div>

                {/* Role information */}
                <div className="role-permissions-section">
                    <div className="role-section-heading">
                        <div>
                            <h3>Role Permissions</h3>
                            <p>Overview of access available to each role.</p>
                        </div>
                        <Lock size={20} />
                    </div>

                    <div className="role-permission-grid">
                        {Object.entries(permissionDescriptions).map(
                            ([role, permissions]) => (
                                <div className="role-permission-card" key={role}>
                                    <div className={`role-permission-icon ${role.toLowerCase()}`}>
                                        <ShieldCheck size={21} />
                                    </div>

                                    <h4>{role}</h4>

                                    <span className={`role-label ${role.toLowerCase()}`}>
                                        {role} Access
                                    </span>

                                    <ul>
                                        {permissions.map(permission => (
                                            <li key={permission}>
                                                <CheckCircle size={14} />
                                                {permission}
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            )
                        )}
                    </div>
                </div>

                {/* User role table */}
                <div className="roles-users-card">
                    <div className="roles-table-heading">
                        <div>
                            <h3>User Access Control</h3>
                            <p>Assign roles and manage account status.</p>
                        </div>

                        <span className="roles-count">
                            {filteredUsers.length} users
                        </span>
                    </div>

                    <div className="roles-filters">
                        <div className="roles-search">
                            <Search size={18} />
                            <input
                                placeholder="Search name, email or department..."
                                value={search}
                                onChange={e => setSearch(e.target.value)}
                            />
                        </div>

                        <select
                            value={roleFilter}
                            onChange={e => setRoleFilter(e.target.value)}
                        >
                            <option value="All">All Roles</option>
                            <option value="Admin">Admin</option>
                            <option value="Organizer">Organizer</option>
                            <option value="Member">Member</option>
                        </select>

                        <select
                            value={statusFilter}
                            onChange={e => setStatusFilter(e.target.value)}
                        >
                            <option value="All">All Statuses</option>
                            <option value="Active">Active</option>
                            <option value="Inactive">Inactive</option>
                        </select>
                    </div>

                    <div className="roles-table-wrapper">
                        <table className="roles-table">
                            <thead>
                                <tr>
                                    <th>User</th>
                                    <th>Department</th>
                                    <th>Assigned Role</th>
                                    <th>Account Status</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>

                            <tbody>
                                {loading ? (
                                    <tr>
                                        <td colSpan="5">
                                            <div className="roles-empty-state">
                                                Loading users...
                                            </div>
                                        </td>
                                    </tr>
                                ) : filteredUsers.length > 0 ? (
                                    filteredUsers.map(user => {
                                        const name =
                                            user.name ||
                                            user.fullName ||
                                            "Unknown User";

                                        const role = normalizeRole(user.role);
                                        const status = normalizeStatus(user.status);

                                        return (
                                            <tr key={user.id || user.email}>
                                                <td>
                                                    <div className="roles-user-cell">
                                                        <div className="roles-avatar">
                                                            {getInitials(name)}
                                                        </div>

                                                        <div>
                                                            <strong>{name}</strong>
                                                            <span>{user.email}</span>
                                                        </div>
                                                    </div>
                                                </td>

                                                <td>{user.department || "General"}</td>

                                                <td>
                                                    <span className={`roles-role-badge ${getRoleClass(role)}`}>
                                                        <ShieldCheck size={13} />
                                                        {role}
                                                    </span>
                                                </td>

                                                <td>
                                                    <span className={`roles-status ${status.toLowerCase()}`}>
                                                        {status}
                                                    </span>
                                                </td>

                                                <td>
                                                    <div className="roles-action-buttons">
                                                        <button
                                                            title="Edit role and access"
                                                            onClick={() => setSelectedUser({
                                                                ...user,
                                                                name,
                                                                role,
                                                                status
                                                            })}
                                                        >
                                                            <Edit size={16} />
                                                        </button>

                                                        <button
                                                            className="roles-delete-btn"
                                                            title="Delete user record"
                                                            onClick={() => setDeleteUser(user)}
                                                        >
                                                            <Trash2 size={16} />
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        );
                                    })
                                ) : (
                                    <tr>
                                        <td colSpan="5">
                                            <div className="roles-empty-state">
                                                <Users size={38} />
                                                <h3>No users found</h3>
                                                <p>
                                                    Add users from User Management or change your filters.
                                                </p>
                                            </div>
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* Edit role modal */}
                {selectedUser && (
                    <div
                        className="roles-modal-overlay"
                        onClick={() => setSelectedUser(null)}
                    >
                        <div
                            className="roles-modal"
                            onClick={e => e.stopPropagation()}
                        >
                            <div className="roles-modal-header">
                                <div>
                                    <h2>Edit User Access</h2>
                                    <p>Change role and account status.</p>
                                </div>

                                <button onClick={() => setSelectedUser(null)}>
                                    <X size={20} />
                                </button>
                            </div>

                            <div className="roles-selected-user">
                                <div className="roles-avatar large">
                                    {getInitials(selectedUser.name)}
                                </div>

                                <div>
                                    <strong>{selectedUser.name}</strong>
                                    <span>{selectedUser.email}</span>
                                </div>
                            </div>

                            <div className="roles-form-group">
                                <label>Assign Role</label>
                                <select
                                    value={selectedUser.role}
                                    onChange={e => setSelectedUser({
                                        ...selectedUser,
                                        role: e.target.value
                                    })}
                                >
                                    <option value="Admin">Admin</option>
                                    <option value="Organizer">Organizer</option>
                                    <option value="Member">Member</option>
                                </select>
                            </div>

                            <div className="roles-form-group">
                                <label>Account Status</label>
                                <select
                                    value={selectedUser.status}
                                    onChange={e => setSelectedUser({
                                        ...selectedUser,
                                        status: e.target.value
                                    })}
                                >
                                    <option value="Active">Active</option>
                                    <option value="Inactive">Inactive</option>
                                </select>
                            </div>

                            <div className="roles-form-group">
                                <label>Department</label>
                                <input
                                    value={selectedUser.department || ""}
                                    readOnly
                                    disabled
                                />
                                <small>
                                    Department editing is not available in the current Admin API.
                                </small>
                            </div>

                            <div className="roles-permission-preview">
                                <h4>
                                    <Lock size={15} />
                                    Permissions for {selectedUser.role}
                                </h4>

                                <ul>
                                    {permissionDescriptions[selectedUser.role]?.map(item => (
                                        <li key={item}>
                                            <CheckCircle size={14} />
                                            {item}
                                        </li>
                                    ))}
                                </ul>
                            </div>

                            <div className="roles-modal-footer">
                                <button
                                    className="roles-cancel-btn"
                                    onClick={() => setSelectedUser(null)}
                                    disabled={saving}
                                >
                                    Cancel
                                </button>

                                <button
                                    className="roles-save-btn"
                                    onClick={handleSaveRole}
                                    disabled={saving}
                                >
                                    <Save size={16} />
                                    {saving ? "Saving..." : "Save Changes"}
                                </button>
                            </div>
                        </div>
                    </div>
                )}

                {/* Delete confirmation */}
                {deleteUser && (
                    <div className="roles-modal-overlay">
                        <div className="roles-confirm-modal">
                            <div className="roles-delete-warning">
                                <Trash2 size={24} />
                            </div>

                            <h3>Delete User Record?</h3>

                            <p>
                                Are you sure you want to remove{" "}
                                <strong>
                                    {deleteUser.name ||
                                        deleteUser.fullName ||
                                        deleteUser.email}
                                </strong>
                                ? This will delete the user from the database.
                            </p>

                            <div className="roles-modal-footer">
                                <button
                                    className="roles-cancel-btn"
                                    onClick={() => setDeleteUser(null)}
                                    disabled={deleting}
                                >
                                    Cancel
                                </button>

                                <button
                                    className="roles-delete-confirm-btn"
                                    onClick={handleDelete}
                                    disabled={deleting}
                                >
                                    <Trash2 size={15} />
                                    {deleting ? "Deleting..." : "Delete"}
                                </button>
                            </div>
                        </div>
                    </div>
                )}

                {notification && (
                    <div className="roles-notification">
                        <CheckCircle size={17} />
                        {notification}
                    </div>
                )}

            </div>
        </Layout>
    );
}

export default AdminRoles;