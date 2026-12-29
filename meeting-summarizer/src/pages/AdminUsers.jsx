
import React, { useEffect, useMemo, useState } from "react";

import {
    Users,
    UserPlus,
    Search,
    Edit,
    Trash2,
    X,
    Mail,
    Building2,
    ShieldCheck,
    UserCheck,
    UserX,
    Filter
} from "lucide-react";

import Layout from "../components/Layout";

import {
    getAdminUsers,
    updateAdminUserRole,
    updateAdminUserStatus
} from "../api/adminApi";

import {
    registerUser,
    updateUser,
    deleteUser
} from "../api/userApi";

import "../css/AdminUsers.css";

const emptyForm = {
    name: "",
    email: "",
    password: "",
    role: "MEMBER",
    department: "",
    status: "Active"
};

const getArray = (response) => {
    if (Array.isArray(response)) return response;
    if (Array.isArray(response?.data)) return response.data;
    if (Array.isArray(response?.content)) return response.content;
    if (Array.isArray(response?.data?.content)) {
        return response.data.content;
    }
    return [];
};

const normalizeRole = (role) => {
    const value = String(role || "MEMBER").toUpperCase();

    if (value === "ADMIN") return "Admin";
    if (value === "ORGANIZER") return "Organizer";

    return "Member";
};

const normalizeStatus = (status) => {
    return String(status || "Active").toLowerCase() === "inactive"
        ? "Inactive"
        : "Active";
};

const getErrorMessage = (error) => {
    return (
        error?.response?.data?.message ||
        error?.response?.data?.error ||
        error?.response?.data ||
        error?.message ||
        "Something went wrong. Please try again."
    );
};

function AdminUsers() {
    const [users, setUsers] = useState([]);

    const [search, setSearch] = useState("");
    const [roleFilter, setRoleFilter] = useState("All");
    const [statusFilter, setStatusFilter] = useState("All");

    const [showModal, setShowModal] = useState(false);
    const [editingId, setEditingId] = useState(null);

    const [form, setForm] = useState(emptyForm);

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    // Load users from Spring Boot backend
    const loadUsers = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await getAdminUsers();

            const backendUsers = getArray(response);

            const formattedUsers = backendUsers.map((user) => ({
                ...user,
                role: normalizeRole(user.role),
                status: normalizeStatus(user.status)
            }));

            setUsers(formattedUsers);
        } catch (err) {
            console.error("Failed to load users:", err);
            setError(getErrorMessage(err));
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadUsers();
    }, []);

    // Search and filter
    const filteredUsers = useMemo(() => {
        return users.filter((user) => {
            const searchText = search.toLowerCase().trim();

            const matchesSearch =
                String(user.name || "")
                    .toLowerCase()
                    .includes(searchText) ||
                String(user.email || "")
                    .toLowerCase()
                    .includes(searchText);

            const matchesRole =
                roleFilter === "All" ||
                user.role === roleFilter;

            const matchesStatus =
                statusFilter === "All" ||
                user.status === statusFilter;

            return matchesSearch && matchesRole && matchesStatus;
        });
    }, [users, search, roleFilter, statusFilter]);

    // Statistics from backend users
    const activeUsers = users.filter(
        user => user.status === "Active"
    ).length;

    const inactiveUsers = users.filter(
        user => user.status === "Inactive"
    ).length;

    // Open Add modal
    const openAddModal = () => {
        setEditingId(null);

        setForm({
            ...emptyForm
        });

        setError("");
        setSuccess("");
        setShowModal(true);
    };

    // Open Edit modal
    const openEditModal = (user) => {
        setEditingId(user.id);

        setForm({
            name: user.name || "",
            email: user.email || "",
            password: "",
            role: String(user.role || "Member").toUpperCase(),
            department: user.department || "",
            status: normalizeStatus(user.status)
        });

        setError("");
        setSuccess("");
        setShowModal(true);
    };

    // Close modal
    const closeModal = () => {
        if (saving) return;

        setShowModal(false);
        setEditingId(null);
        setForm(emptyForm);
        setError("");
    };

    // Form change
    const handleChange = (event) => {
        const { name, value } = event.target;

        setForm(previous => ({
            ...previous,
            [name]: value
        }));
    };

    // Add or update user
    const handleSubmit = async (event) => {
        event.preventDefault();

        setError("");
        setSuccess("");

        const name = form.name.trim();
        const email = form.email.trim().toLowerCase();
        const department = form.department.trim();

        if (!name || !email || !department) {
            setError("Please fill in all required fields.");
            return;
        }

        if (editingId === null && !form.password.trim()) {
            setError("Please enter a password for the new user.");
            return;
        }

        if (
            editingId === null &&
            form.password.trim().length < 8
        ) {
            setError("Password must contain at least 8 characters.");
            return;
        }

        const emailExists = users.some(
            user =>
                String(user.email || "").toLowerCase() === email &&
                String(user.id) !== String(editingId)
        );

        if (emailExists) {
            setError("A user with this email address already exists.");
            return;
        }

        try {
            setSaving(true);

            if (editingId !== null) {
                // Update name, email and department
                await updateUser(editingId, {
                    name,
                    email,
                    department
                });

                // Update role if changed
                const existingUser = users.find(
                    user => String(user.id) === String(editingId)
                );

                const oldRole = String(
                    existingUser?.role || "Member"
                ).toUpperCase();

                const newRole = String(form.role).toUpperCase();

                if (oldRole !== newRole) {
                    await updateAdminUserRole(
                        editingId,
                        newRole
                    );
                }

                // Update status if changed
                const oldStatus = normalizeStatus(
                    existingUser?.status
                );

                if (oldStatus !== form.status) {
                    await updateAdminUserStatus(
                        editingId,
                        form.status
                    );
                }

                setSuccess("User updated successfully.");
            } else {
                // Create user using existing registration API
                if (form.role === "ADMIN") {
                    setError(
                        "New Admin accounts cannot be created through the registration API."
                    );
                    return;
                }

                const response = await registerUser({
                    name,
                    email,
                    password: form.password,
                    role: String(form.role).toUpperCase()
                });

                // Registration API does not currently include department.
                // Update department after registration if user ID is returned.
                const createdUser =
                    response?.user ||
                    response?.data?.user ||
                    response?.data ||
                    response;

                const newUserId = createdUser?.id || createdUser?.userId;

                if (newUserId && department) {
                    await updateUser(newUserId, {
                        name,
                        email,
                        department
                    });
                }

                // Apply inactive status if selected
                if (
                    newUserId &&
                    form.status === "Inactive"
                ) {
                    await updateAdminUserStatus(
                        newUserId,
                        "Inactive"
                    );
                }

                setSuccess("User registered successfully.");
            }

            await loadUsers();

            setShowModal(false);
            setEditingId(null);
            setForm(emptyForm);

        } catch (err) {
            console.error("User save failed:", err);
            setError(getErrorMessage(err));
        } finally {
            setSaving(false);
        }
    };

    // Delete user using existing user API
    const handleDelete = async (id) => {
        const confirmed = window.confirm(
            "Are you sure you want to permanently delete this user?"
        );

        if (!confirmed) return;

        try {
            setError("");
            setSuccess("");

            await deleteUser(id);

            setUsers(previous =>
                previous.filter(
                    user => String(user.id) !== String(id)
                )
            );

            setSuccess("User deleted successfully.");

        } catch (err) {
            console.error("User deletion failed:", err);
            setError(getErrorMessage(err));
        }
    };

    return (
        <Layout userRole="admin">
            <div className="admin-users-page">

                {/* Header */}
                <div className="admin-users-header">
                    <div>
                        <span className="admin-users-eyebrow">
                            <ShieldCheck size={15} />
                            ADMINISTRATION
                        </span>

                        <h1>User Management</h1>

                        <p>
                            Manage platform users, roles and account status.
                        </p>
                    </div>

                    <button
                        className="admin-add-user-btn"
                        onClick={openAddModal}
                    >
                        <UserPlus size={18} />
                        Add New User
                    </button>
                </div>

                {/* API messages */}
                {error && !showModal && (
                    <div className="admin-user-form-error">
                        {error}
                    </div>
                )}

                {success && (
                    <p className="admin-user-success">
                        {success}
                    </p>
                )}

                {/* Statistics */}
                <div className="admin-user-stats">

                    <div className="admin-user-stat-card">
                        <div className="admin-user-stat-icon purple">
                            <Users size={22} />
                        </div>

                        <div>
                            <p>Total Users</p>
                            <h2>{loading ? "..." : users.length}</h2>
                        </div>
                    </div>

                    <div className="admin-user-stat-card">
                        <div className="admin-user-stat-icon green">
                            <UserCheck size={22} />
                        </div>

                        <div>
                            <p>Active Users</p>
                            <h2>{loading ? "..." : activeUsers}</h2>
                        </div>
                    </div>

                    <div className="admin-user-stat-card">
                        <div className="admin-user-stat-icon orange">
                            <UserX size={22} />
                        </div>

                        <div>
                            <p>Inactive Users</p>
                            <h2>{loading ? "..." : inactiveUsers}</h2>
                        </div>
                    </div>

                </div>

                {/* User Table Panel */}
                <div className="admin-users-panel">

                    <div className="admin-users-panel-heading">
                        <div>
                            <h2>All Users</h2>

                            <p>
                                {loading
                                    ? "Loading users..."
                                    : `${filteredUsers.length} user${
                                        filteredUsers.length !== 1 ? "s" : ""
                                    } found`
                                }
                            </p>
                        </div>
                    </div>

                    {/* Search and Filters */}
                    <div className="admin-users-toolbar">

                        <div className="admin-users-search">
                            <Search size={18} />

                            <input
                                type="text"
                                placeholder="Search by name or email..."
                                value={search}
                                onChange={(event) =>
                                    setSearch(event.target.value)
                                }
                            />
                        </div>

                        <div className="admin-users-filter">
                            <Filter size={16} />

                            <select
                                value={roleFilter}
                                onChange={(event) =>
                                    setRoleFilter(event.target.value)
                                }
                            >
                                <option value="All">All Roles</option>
                                <option value="Admin">Admin</option>
                                <option value="Organizer">Organizer</option>
                                <option value="Member">Member</option>
                            </select>
                        </div>

                        <select
                            className="admin-status-filter"
                            value={statusFilter}
                            onChange={(event) =>
                                setStatusFilter(event.target.value)
                            }
                        >
                            <option value="All">All Status</option>
                            <option value="Active">Active</option>
                            <option value="Inactive">Inactive</option>
                        </select>

                    </div>

                    {/* Table */}
                    <div className="admin-users-table-wrapper">

                        <table className="admin-users-table">

                            <thead>
                                <tr>
                                    <th>User</th>
                                    <th>Department</th>
                                    <th>Role</th>
                                    <th>Status</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>

                            <tbody>

                                {loading ? (
                                    <tr>
                                        <td colSpan="5">
                                            <div className="admin-users-empty">
                                                <Users size={35} />
                                                <h3>Loading users...</h3>
                                                <p>
                                                    Fetching users from the backend.
                                                </p>
                                            </div>
                                        </td>
                                    </tr>
                                ) : filteredUsers.length > 0 ? (

                                    filteredUsers.map(user => (
                                        <tr key={user.id}>

                                            <td>
                                                <div className="admin-user-cell">

                                                    <div className="admin-user-avatar">
                                                        {(user.name || "U")
                                                            .charAt(0)
                                                            .toUpperCase()}
                                                    </div>

                                                    <div>
                                                        <strong>
                                                            {user.name}
                                                        </strong>

                                                        <span>
                                                            <Mail size={12} />
                                                            {user.email}
                                                        </span>
                                                    </div>

                                                </div>
                                            </td>

                                            <td>
                                                <span className="admin-department">
                                                    <Building2 size={14} />
                                                    {user.department || "—"}
                                                </span>
                                            </td>

                                            <td>
                                                <span
                                                    className={`admin-role-badge ${
                                                        user.role.toLowerCase()
                                                    }`}
                                                >
                                                    {user.role}
                                                </span>
                                            </td>

                                            <td>
                                                <span
                                                    className={`admin-account-status ${
                                                        user.status.toLowerCase()
                                                    }`}
                                                >
                                                    <span></span>
                                                    {user.status}
                                                </span>
                                            </td>

                                            <td>
                                                <div className="admin-user-actions">

                                                    <button
                                                        className="admin-edit-user"
                                                        title="Edit user"
                                                        onClick={() =>
                                                            openEditModal(user)
                                                        }
                                                    >
                                                        <Edit size={16} />
                                                    </button>

                                                    <button
                                                        className="admin-delete-user"
                                                        title="Delete user"
                                                        onClick={() =>
                                                            handleDelete(user.id)
                                                        }
                                                    >
                                                        <Trash2 size={16} />
                                                    </button>

                                                </div>
                                            </td>

                                        </tr>
                                    ))

                                ) : (

                                    <tr>
                                        <td colSpan="5">

                                            <div className="admin-users-empty">
                                                <Users size={35} />

                                                <h3>No users found</h3>

                                                <p>
                                                    Try changing your search or
                                                    filters, or add a new user.
                                                </p>
                                            </div>

                                        </td>
                                    </tr>

                                )}

                            </tbody>

                        </table>

                    </div>
                </div>

                {/* Add / Edit Modal */}
                {showModal && (
                    <div
                        className="admin-user-modal-overlay"
                        onClick={closeModal}
                    >

                        <div
                            className="admin-user-modal"
                            onClick={(event) => event.stopPropagation()}
                        >

                            <div className="admin-user-modal-header">

                                <div>
                                    <h2>
                                        {editingId !== null
                                            ? "Edit User"
                                            : "Add New User"}
                                    </h2>

                                    <p>
                                        Enter the user's account information.
                                    </p>
                                </div>

                                <button
                                    type="button"
                                    onClick={closeModal}
                                    aria-label="Close modal"
                                    disabled={saving}
                                >
                                    <X size={20} />
                                </button>

                            </div>

                            <form onSubmit={handleSubmit}>

                                <div className="admin-user-form-group">
                                    <label>Full Name *</label>

                                    <input
                                        name="name"
                                        value={form.name}
                                        onChange={handleChange}
                                        placeholder="Enter full name"
                                        required
                                    />
                                </div>

                                <div className="admin-user-form-group">
                                    <label>Email Address *</label>

                                    <input
                                        type="email"
                                        name="email"
                                        value={form.email}
                                        onChange={handleChange}
                                        placeholder="Enter email address"
                                        required
                                    />
                                </div>

                                {!editingId && (
                                    <div className="admin-user-form-group">
                                        <label>Password *</label>

                                        <input
                                            type="password"
                                            name="password"
                                            value={form.password}
                                            onChange={handleChange}
                                            placeholder="Enter password (minimum 8 characters)"
                                            minLength="8"
                                            required
                                        />
                                    </div>
                                )}

                                <div className="admin-user-form-group">
                                    <label>Department *</label>

                                    <input
                                        name="department"
                                        value={form.department}
                                        onChange={handleChange}
                                        placeholder="Enter department"
                                        required
                                    />
                                </div>

                                <div className="admin-user-form-row">

                                    <div className="admin-user-form-group">
                                        <label>Role</label>

                                        <select
                                            name="role"
                                            value={form.role}
                                            onChange={handleChange}
                                        >
                                            {editingId !== null && (
                                                <option value="ADMIN">
                                                    Admin
                                                </option>
                                            )}

                                            <option value="ORGANIZER">
                                                Organizer
                                            </option>

                                            <option value="MEMBER">
                                                Member
                                            </option>
                                        </select>
                                    </div>

                                    <div className="admin-user-form-group">
                                        <label>Status</label>

                                        <select
                                            name="status"
                                            value={form.status}
                                            onChange={handleChange}
                                        >
                                            <option value="Active">
                                                Active
                                            </option>

                                            <option value="Inactive">
                                                Inactive
                                            </option>
                                        </select>
                                    </div>

                                </div>

                                {error && (
                                    <p className="admin-user-form-error">
                                        {String(error)}
                                    </p>
                                )}

                                <div className="admin-user-modal-actions">

                                    <button
                                        type="button"
                                        className="admin-user-cancel-btn"
                                        onClick={closeModal}
                                        disabled={saving}
                                    >
                                        Cancel
                                    </button>

                                    <button
                                        type="submit"
                                        className="admin-user-save-btn"
                                        disabled={saving}
                                    >
                                        {saving
                                            ? "Saving..."
                                            : editingId !== null
                                                ? "Save Changes"
                                                : "Add User"
                                        }
                                    </button>

                                </div>

                            </form>

                        </div>
                    </div>
                )}

            </div>
        </Layout>
    );
}

export default AdminUsers;