
import React, { useEffect, useMemo, useState } from "react";
import {
    Users, Search, Plus, Pencil, Trash2, Mail,
    X, UserPlus, ShieldCheck, BriefcaseBusiness,
    CheckCircle, UserX
} from "lucide-react";
import Layout from "../components/Layout";
import "../css/TeamManagement.css";

const initialMembers = [
    {
        id: 1,
        name: "John Smith",
        email: "john@example.com",
        role: "Meeting Organizer",
        department: "Management",
        status: "Active"
    },
    {
        id: 2,
        name: "Sarah Wilson",
        email: "sarah@example.com",
        role: "Team Member",
        department: "Development",
        status: "Active"
    },
    {
        id: 3,
        name: "David Brown",
        email: "david@example.com",
        role: "Team Member",
        department: "Design",
        status: "Inactive"
    }
];

const emptyForm = {
    name: "",
    email: "",
    role: "Team Member",
    department: "",
    status: "Active"
};

function TeamManagement() {
    const [members, setMembers] = useState(() => {
        const saved = localStorage.getItem("meetmind-team-members");
        return saved ? JSON.parse(saved) : initialMembers;
    });

    const [search, setSearch] = useState("");
    const [roleFilter, setRoleFilter] = useState("All");
    const [statusFilter, setStatusFilter] = useState("All");
    const [showModal, setShowModal] = useState(false);
    const [editingId, setEditingId] = useState(null);
    const [form, setForm] = useState(emptyForm);
    const [deleteId, setDeleteId] = useState(null);
    const [error, setError] = useState("");

    useEffect(() => {
        localStorage.setItem(
            "meetmind-team-members",
            JSON.stringify(members)
        );
    }, [members]);

    const filteredMembers = useMemo(() => {
        return members.filter((member) => {
            const matchesSearch =
                member.name.toLowerCase().includes(search.toLowerCase()) ||
                member.email.toLowerCase().includes(search.toLowerCase()) ||
                member.department.toLowerCase().includes(search.toLowerCase());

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
            name: member.name,
            email: member.email,
            role: member.role,
            department: member.department,
            status: member.status
        });
        setError("");
        setShowModal(true);
    };

    const handleChange = (e) => {
        setForm({
            ...form,
            [e.target.name]: e.target.value
        });
    };

    const handleSubmit = (e) => {
        e.preventDefault();

        if (!form.name.trim() || !form.email.trim()) {
            setError("Please enter the member name and email.");
            return;
        }

        const validEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!validEmail.test(form.email)) {
            setError("Please enter a valid email address.");
            return;
        }

        const duplicate = members.some(
            (member) =>
                member.email.toLowerCase() === form.email.trim().toLowerCase() &&
                member.id !== editingId
        );

        if (duplicate) {
            setError("A member with this email already exists.");
            return;
        }

        const memberData = {
            ...form,
            name: form.name.trim(),
            email: form.email.trim().toLowerCase(),
            department: form.department.trim()
        };

        if (editingId) {
            setMembers((prev) =>
                prev.map((member) =>
                    member.id === editingId
                        ? { ...member, ...memberData }
                        : member
                )
            );
        } else {
            setMembers((prev) => [
                ...prev,
                { id: Date.now(), ...memberData }
            ]);
        }

        setShowModal(false);
        setForm(emptyForm);
        setEditingId(null);
    };

    const handleDelete = () => {
        setMembers((prev) =>
            prev.filter((member) => member.id !== deleteId)
        );
        setDeleteId(null);
    };

    return (
        <Layout userRole="organizer">
            <div className="team-page">

                <div className="team-heading">
                    <div>
                        <h1>Team Management</h1>
                        <p>Manage your team members and their information.</p>
                    </div>

                    <button className="team-add-btn" onClick={openAddModal}>
                        <Plus size={19} />
                        Add Team Member
                    </button>
                </div>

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
                            <option value="Meeting Organizer">Meeting Organizer</option>
                            <option value="Team Member">Team Member</option>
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
                                {filteredMembers.map((member) => (
                                    <tr key={member.id}>
                                        <td>
                                            <div className="team-member-info">
                                                <div className="team-avatar">
                                                    {member.name.charAt(0).toUpperCase()}
                                                </div>
                                                <div>
                                                    <strong>{member.name}</strong>
                                                    <span>
                                                        <Mail size={13} />
                                                        {member.email}
                                                    </span>
                                                </div>
                                            </div>
                                        </td>

                                        <td>{member.role}</td>
                                        <td>{member.department || "Not specified"}</td>

                                        <td>
                                            <span className={`team-status ${member.status.toLowerCase()}`}>
                                                {member.status}
                                            </span>
                                        </td>

                                        <td>
                                            <div className="team-actions">
                                                <button
                                                    title="Edit member"
                                                    onClick={() => openEditModal(member)}
                                                >
                                                    <Pencil size={17} />
                                                </button>

                                                <button
                                                    className="delete"
                                                    title="Delete member"
                                                    onClick={() => setDeleteId(member.id)}
                                                >
                                                    <Trash2 size={17} />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}

                                {filteredMembers.length === 0 && (
                                    <tr>
                                        <td colSpan="5" className="team-empty">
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

                {showModal && (
                    <div className="team-modal-overlay">
                        <div className="team-modal">
                            <div className="team-modal-header">
                                <div>
                                    <h2>
                                        {editingId ? "Edit Team Member" : "Add Team Member"}
                                    </h2>
                                    <p>Enter the member details below.</p>
                                </div>

                                <button
                                    className="team-close-btn"
                                    onClick={() => setShowModal(false)}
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
                                    />
                                </div>

                                <div className="team-form-row">
                                    <div className="team-form-group">
                                        <label>Role</label>
                                        <select
                                            name="role"
                                            value={form.role}
                                            onChange={handleChange}
                                        >
                                            <option value="Meeting Organizer">Meeting Organizer</option>
                                            <option value="Team Member">Team Member</option>
                                        </select>
                                    </div>

                                    <div className="team-form-group">
                                        <label>Status</label>
                                        <select
                                            name="status"
                                            value={form.status}
                                            onChange={handleChange}
                                        >
                                            <option value="Active">Active</option>
                                            <option value="Inactive">Inactive</option>
                                        </select>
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

                                {error && <p className="team-error">{error}</p>}

                                <div className="team-modal-actions">
                                    <button
                                        type="button"
                                        className="team-cancel-btn"
                                        onClick={() => setShowModal(false)}
                                    >
                                        Cancel
                                    </button>

                                    <button type="submit" className="team-save-btn">
                                        {editingId ? "Save Changes" : "Add Member"}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                )}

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
                                >
                                    Cancel
                                </button>
                                <button
                                    className="team-delete-confirm"
                                    onClick={handleDelete}
                                >
                                    Delete Member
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
