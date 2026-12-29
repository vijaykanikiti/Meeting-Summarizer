
import React, { useEffect, useMemo, useState } from "react";
import {
    Users, Search, Plus, Pencil, Trash2, Mail,
    X, CheckCircle, UserX
} from "lucide-react";

import Layout from "../components/Layout";
import "../css/TeamManagement.css";

import {
    getAllUsers,
    registerUser,
    updateUser,
    deleteUser
} from "../api/userApi";

const emptyForm = {
    name: "",
    email: "",
    password: "",
    role: "MEMBER",
    department: ""
};

const getRoleLabel = (role) => {
    const value = (role || "").toUpperCase();

    if (value === "ORGANIZER") return "Meeting Organizer";
    if (value === "ADMIN") return "Admin";
    return "Team Member";
};

const getRoleValue = (role) => {
    const value = (role || "").toUpperCase();

    if (value === "MEETING ORGANIZER" || value === "ORGANIZER") {
        return "ORGANIZER";
    }

    if (value === "ADMIN") return "ADMIN";

    return "MEMBER";
};

const getStatusLabel = (status) => {
    return status?.toLowerCase() === "inactive" ? "Inactive" : "Active";
};

const getErrorMessage = (error) => {
    return (
        error.response?.data?.message ||
        error.response?.data?.error ||
        error.response?.data?.detail ||
        error.message ||
        "Something went wrong. Please try again."
    );
};

function TeamManagement() {
    const [members, setMembers] = useState([]);

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [notice, setNotice] = useState("");
    const [error, setError] = useState("");

    const [search, setSearch] = useState("");
    const [roleFilter, setRoleFilter] = useState("All");
    const [statusFilter, setStatusFilter] = useState("All");

    const [showModal, setShowModal] = useState(false);
    const [editingId, setEditingId] = useState(null);
    const [form, setForm] = useState(emptyForm);

    const [deleteId, setDeleteId] = useState(null);
    const [deleting, setDeleting] = useState(false);

    // Load users from backend
    const loadUsers = async () => {
        try {
            setLoading(true);
            setError("");

            const data = await getAllUsers();

            setMembers(
                Array.isArray(data)
                    ? data.map((user) => ({
                        ...user,
                        role: getRoleValue(user.role),
                        status: getStatusLabel(user.status),
                        department: user.department || ""
                    }))
                    : []
            );
        } catch (err) {
            setError(getErrorMessage(err));
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadUsers();
    }, []);

    // Search and filters
    const filteredMembers = useMemo(() => {
        return members.filter((member) => {
            const name = (member.name || "").toLowerCase();
            const email = (member.email || "").toLowerCase();
            const department = (member.department || "").toLowerCase();
            const searchValue = search.toLowerCase();

            const matchesSearch =
                name.includes(searchValue) ||
                email.includes(searchValue) ||
                department.includes(searchValue);

            const matchesRole =
                roleFilter === "All" || member.role === roleFilter;

            const matchesStatus =
                statusFilter === "All" || member.status === statusFilter;

            return matchesSearch && matchesRole && matchesStatus;
        });
    }, [members, search, roleFilter, statusFilter]);

    const activeCount = members.filter(
        (member) => member.status === "Active"
    ).length;

    const inactiveCount = members.filter(
        (member) => member.status === "Inactive"
    ).length;

    const openAddModal = () => {
        setEditingId(null);
        setForm(emptyForm);
        setError("");
        setShowModal(true);
    };

    const openEditModal = (member) => {
        setEditingId(member.id);

        setForm({
            name: member.name || "",
            email: member.email || "",
            password: "",
            role: member.role || "MEMBER",
            department: member.department || ""
        });

        setError("");
        setShowModal(true);
    };

    const handleChange = (e) => {
        const { name, value } = e.target;

        setForm((prev) => ({
            ...prev,
            [name]: value
        }));
    };

    // Add or update user
    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");
        setNotice("");

        if (!form.name.trim() || !form.email.trim()) {
            setError("Please enter the member name and email.");
            return;
        }

        const validEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!validEmail.test(form.email.trim())) {
            setError("Please enter a valid email address.");
            return;
        }

        if (!editingId && !form.password.trim()) {
            setError("Password is required when adding a new member.");
            return;
        }

        if (!editingId && form.password.trim().length < 6) {
            setError("Password must contain at least 6 characters.");
            return;
        }

        const duplicate = members.some(
            (member) =>
                member.email.toLowerCase() ===
                    form.email.trim().toLowerCase() &&
                String(member.id) !== String(editingId)
        );

        if (duplicate) {
            setError("A member with this email already exists.");
            return;
        }

        const userData = {
            name: form.name.trim(),
            email: form.email.trim().toLowerCase(),
            role: form.role,
            department: form.department.trim()
        };

        // Registration requires a password
        if (!editingId) {
            userData.password = form.password;
        }

        try {
            setSaving(true);

            if (editingId) {
                await updateUser(editingId, userData);
                setNotice("Team member updated successfully.");
            } else {
                await registerUser(userData);
                setNotice("Team member added successfully.");
            }

            setShowModal(false);
            setForm(emptyForm);
            setEditingId(null);

            await loadUsers();
        } catch (err) {
            setError(getErrorMessage(err));
        } finally {
            setSaving(false);
        }
    };

    // Delete user
    const handleDelete = async () => {
        if (!deleteId) return;

        try {
            setDeleting(true);
            setError("");
            setNotice("");

            await deleteUser(deleteId);

            setMembers((prev) =>
                prev.filter(
                    (member) => String(member.id) !== String(deleteId)
                )
            );

            setDeleteId(null);
            setNotice("Team member deleted successfully.");
        } catch (err) {
            setError(getErrorMessage(err));
            setDeleteId(null);
        } finally {
            setDeleting(false);
        }
    };

    return (
        <Layout userRole="organizer">
            <div className="team-page">

                <div className="team-heading">
                    <div>
                        <h1>Team Management</h1>
                        <p>
                            Manage your team members and their information.
                        </p>
                    </div>

                    <button
                        className="team-add-btn"
                        onClick={openAddModal}
                    >
                        <Plus size={19} />
                        Add Team Member
                    </button>
                </div>

                {notice && (
                    <p className="team-success">{notice}</p>
                )}

                {error && !showModal && (
                    <p className="team-error">{error}</p>
                )}

                <div className="team-stats">
                    <div className="team-stat-card">
                        <div className="team-stat-icon purple">
                            <Users size={22} />
                        </div>
                        <div>
                            <span>Total Members</span>
                            <h2>{members.length}</h2>
                        </div>
                    </div>

                    <div className="team-stat-card">
                        <div className="team-stat-icon green">
                            <CheckCircle size={22} />
                        </div>
                        <div>
                            <span>Active Members</span>
                            <h2>{activeCount}</h2>
                        </div>
                    </div>

                    <div className="team-stat-card">
                        <div className="team-stat-icon orange">
                            <UserX size={22} />
                        </div>
                        <div>
                            <span>Inactive Members</span>
                            <h2>{inactiveCount}</h2>
                        </div>
                    </div>
                </div>

                <div className="team-content-card">
                    <div className="team-toolbar">
                        <div className="team-search">
                            <Search size={19} />
                            <input
                                type="text"
                                placeholder="Search name, email or department..."
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                            />
                        </div>

                        <select
                            value={roleFilter}
                            onChange={(e) => setRoleFilter(e.target.value)}
                        >
                            <option value="All">All Roles</option>
                            <option value="ORGANIZER">
                                Meeting Organizer
                            </option>
                            <option value="MEMBER">Team Member</option>
                            <option value="ADMIN">Admin</option>
                        </select>

                        <select
                            value={statusFilter}
                            onChange={(e) => setStatusFilter(e.target.value)}
                        >
                            <option value="All">All Status</option>
                            <option value="Active">Active</option>
                            <option value="Inactive">Inactive</option>
                        </select>
                    </div>

                    <div className="team-table-wrapper">
                        <table className="team-table">
                            <thead>
                                <tr>
                                    <th>Team Member</th>
                                    <th>Role</th>
                                    <th>Department</th>
                                    <th>Status</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>

                            <tbody>
                                {loading ? (
                                    <tr>
                                        <td colSpan="5" className="team-empty">
                                            Loading team members...
                                        </td>
                                    </tr>
                                ) : filteredMembers.length > 0 ? (
                                    filteredMembers.map((member) => (
                                        <tr key={member.id}>
                                            <td>
                                                <div className="team-member-info">
                                                    <div className="team-avatar">
                                                        {member.name
                                                            ?.charAt(0)
                                                            .toUpperCase()}
                                                    </div>

                                                    <div>
                                                        <strong>
                                                            {member.name}
                                                        </strong>

                                                        <span>
                                                            <Mail size={13} />
                                                            {member.email}
                                                        </span>
                                                    </div>
                                                </div>
                                            </td>

                                            <td>{getRoleLabel(member.role)}</td>

                                            <td>
                                                {member.department ||
                                                    "Not specified"}
                                            </td>

                                            <td>
                                                <span
                                                    className={`team-status ${member.status.toLowerCase()}`}
                                                >
                                                    {member.status}
                                                </span>
                                            </td>

                                            <td>
                                                <div className="team-actions">
                                                    <button
                                                        title="Edit member"
                                                        onClick={() =>
                                                            openEditModal(member)
                                                        }
                                                    >
                                                        <Pencil size={17} />
                                                    </button>

                                                    <button
                                                        className="delete"
                                                        title="Delete member"
                                                        onClick={() =>
                                                            setDeleteId(member.id)
                                                        }
                                                    >
                                                        <Trash2 size={17} />
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td
                                            colSpan="5"
                                            className="team-empty"
                                        >
                                            No team members found.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>

                    <div className="team-table-footer">
                        Showing {filteredMembers.length} of {members.length} members
                    </div>
                </div>

                {/* Add / Edit Modal */}
                {showModal && (
                    <div className="team-modal-overlay">
                        <div className="team-modal">
                            <div className="team-modal-header">
                                <div>
                                    <h2>
                                        {editingId
                                            ? "Edit Team Member"
                                            : "Add Team Member"}
                                    </h2>

                                    <p>
                                        Enter the member details below.
                                    </p>
                                </div>

                                <button
                                    type="button"
                                    className="team-close-btn"
                                    onClick={() => {
                                        setShowModal(false);
                                        setError("");
                                    }}
                                >
                                    <X size={21} />
                                </button>
                            </div>

                            <form onSubmit={handleSubmit}>
                                <div className="team-form-group">
                                    <label>Full Name *</label>
                                    <input
                                        name="name"
                                        value={form.name}
                                        onChange={handleChange}
                                        placeholder="Enter full name"
                                        required
                                    />
                                </div>

                                <div className="team-form-group">
                                    <label>Email Address *</label>
                                    <input
                                        name="email"
                                        type="email"
                                        value={form.email}
                                        onChange={handleChange}
                                        placeholder="Enter email address"
                                        required
                                    />
                                </div>

                                {!editingId && (
                                    <div className="team-form-group">
                                        <label>Password *</label>
                                        <input
                                            name="password"
                                            type="password"
                                            value={form.password}
                                            onChange={handleChange}
                                            placeholder="Enter password"
                                            minLength="6"
                                            required
                                        />
                                    </div>
                                )}

                                <div className="team-form-row">
                                    <div className="team-form-group">
                                        <label>Role</label>
                                        <select
                                            name="role"
                                            value={form.role}
                                            onChange={handleChange}
                                        >
                                            <option value="ORGANIZER">
                                                Meeting Organizer
                                            </option>
                                            <option value="MEMBER">
                                                Team Member
                                            </option>
                                            <option value="ADMIN">
                                                Admin
                                            </option>
                                        </select>
                                    </div>

                                    <div className="team-form-group">
                                        <label>Status</label>
                                        <input
                                            value={
                                                editingId
                                                    ? members.find(
                                                        (m) =>
                                                            String(m.id) ===
                                                            String(editingId)
                                                    )?.status || "Active"
                                                    : "Active"
                                            }
                                            disabled
                                            readOnly
                                        />
                                    </div>
                                </div>

                                <div className="team-form-group">
                                    <label>Department</label>
                                    <input
                                        name="department"
                                        value={form.department}
                                        onChange={handleChange}
                                        placeholder="e.g. Development"
                                    />
                                </div>

                                {error && (
                                    <p className="team-error">{error}</p>
                                )}

                                <div className="team-modal-actions">
                                    <button
                                        type="button"
                                        className="team-cancel-btn"
                                        onClick={() => {
                                            setShowModal(false);
                                            setError("");
                                        }}
                                        disabled={saving}
                                    >
                                        Cancel
                                    </button>

                                    <button
                                        type="submit"
                                        className="team-save-btn"
                                        disabled={saving}
                                    >
                                        {saving
                                            ? "Saving..."
                                            : editingId
                                                ? "Save Changes"
                                                : "Add Member"}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                )}

                {/* Delete Confirmation */}
                {deleteId !== null && (
                    <div className="team-modal-overlay">
                        <div className="team-delete-modal">
                            <div className="team-delete-icon">
                                <Trash2 size={25} />
                            </div>

                            <h2>Delete Team Member?</h2>

                            <p>
                                Are you sure you want to remove this member?
                                This action cannot be undone.
                            </p>

                            <div className="team-modal-actions">
                                <button
                                    className="team-cancel-btn"
                                    onClick={() => setDeleteId(null)}
                                    disabled={deleting}
                                >
                                    Cancel
                                </button>

                                <button
                                    className="team-delete-confirm"
                                    onClick={handleDelete}
                                    disabled={deleting}
                                >
                                    {deleting
                                        ? "Deleting..."
                                        : "Delete Member"}
                                </button>
                            </div>
                        </div>
                    </div>
                )}

            </div>
        </Layout>
    );
}

export default TeamManagement;