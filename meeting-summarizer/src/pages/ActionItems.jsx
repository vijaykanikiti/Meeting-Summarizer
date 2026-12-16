
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
    Plus,
    Search,
    ListChecks,
    Clock,
    CheckCircle,
    AlertCircle,
    CalendarDays,
    User,
    Pencil,
    Trash2,
    X,
    Filter,
    ArrowLeft
} from "lucide-react";

import Layout from "../components/Layout";
import "../css/ActionItems.css";

const initialTasks = [
    {
        id: 1,
        title: "Complete frontend dashboard",
        description: "Finish the remaining dashboard components and responsive design.",
        assignee: "David Wilson",
        meeting: "Project Planning Meeting",
        deadline: "2026-12-20",
        priority: "High",
        status: "In Progress"
    },
    {
        id: 2,
        title: "Complete backend API integration",
        description: "Connect frontend components with backend REST APIs.",
        assignee: "Sarah Johnson",
        meeting: "Project Planning Meeting",
        deadline: "2026-12-22",
        priority: "High",
        status: "Pending"
    },
    {
        id: 3,
        title: "Prepare project documentation",
        description: "Prepare technical documentation for the project.",
        assignee: "Michael Brown",
        meeting: "Weekly Team Meeting",
        deadline: "2026-12-25",
        priority: "Medium",
        status: "Pending"
    },
    {
        id: 4,
        title: "Review testing reports",
        description: "Review the latest testing reports and identify issues.",
        assignee: "Emma Davis",
        meeting: "Development Review",
        deadline: "2026-12-18",
        priority: "Low",
        status: "Completed"
    }
];

const emptyForm = {
    title: "",
    description: "",
    assignee: "",
    meeting: "",
    deadline: "",
    priority: "Medium",
    status: "Pending"
};

function ActionItems() {
    const navigate = useNavigate();

    const [tasks, setTasks] = useState(() => {
        const saved = localStorage.getItem("meetmind-action-items");
        return saved ? JSON.parse(saved) : initialTasks;
    });

    const [searchTerm, setSearchTerm] = useState("");
    const [statusFilter, setStatusFilter] = useState("All");
    const [priorityFilter, setPriorityFilter] = useState("All");

    const [showModal, setShowModal] = useState(false);
    const [editingId, setEditingId] = useState(null);
    const [deleteId, setDeleteId] = useState(null);
    const [formData, setFormData] = useState(emptyForm);
    const [error, setError] = useState("");

    useEffect(() => {
        localStorage.setItem("meetmind-action-items", JSON.stringify(tasks));
    }, [tasks]);

    const completedTasks = tasks.filter(t => t.status === "Completed").length;
    const pendingTasks = tasks.filter(t => t.status === "Pending").length;
    const progressTasks = tasks.filter(t => t.status === "In Progress").length;

    const filteredTasks = tasks.filter(task => {
        const matchesSearch =
            task.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
            task.assignee.toLowerCase().includes(searchTerm.toLowerCase()) ||
            task.meeting.toLowerCase().includes(searchTerm.toLowerCase());

        const matchesStatus =
            statusFilter === "All" || task.status === statusFilter;

        const matchesPriority =
            priorityFilter === "All" || task.priority === priorityFilter;

        return matchesSearch && matchesStatus && matchesPriority;
    });

    const openAddModal = () => {
        setEditingId(null);
        setFormData(emptyForm);
        setError("");
        setShowModal(true);
    };

    const openEditModal = (task) => {
        setEditingId(task.id);
        setFormData({ ...task });
        setError("");
        setShowModal(true);
    };

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    const handleSubmit = (e) => {
        e.preventDefault();

        if (!formData.title.trim() || !formData.assignee.trim() || !formData.deadline) {
            setError("Please fill in the task title, assignee, and deadline.");
            return;
        }

        if (editingId) {
            setTasks(previous =>
                previous.map(task =>
                    task.id === editingId
                        ? { ...formData, id: editingId }
                        : task
                )
            );
        } else {
            setTasks(previous => [
                {
                    ...formData,
                    id: Date.now()
                },
                ...previous
            ]);
        }

        setShowModal(false);
        setEditingId(null);
        setFormData(emptyForm);
        setError("");
    };

    const updateStatus = (id, status) => {
        setTasks(previous =>
            previous.map(task =>
                task.id === id ? { ...task, status } : task
            )
        );
    };

    const deleteTask = () => {
        setTasks(previous => previous.filter(task => task.id !== deleteId));
        setDeleteId(null);
    };

    const formatDate = (date) => {
        if (!date) return "No deadline";

        return new Date(`${date}T00:00:00`).toLocaleDateString("en-IN", {
            day: "numeric",
            month: "short",
            year: "numeric"
        });
    };

    return (
        <Layout userRole="organizer">
            <div className="action-items-page">

                <div className="action-page-header">
                    <div>
                        <button
                            className="action-back-btn"
                            onClick={() => navigate("/organizer")}
                        >
                            <ArrowLeft size={17} /> Dashboard
                        </button>

                        <h1>Action Items</h1>
                        <p>Assign, organize, and track tasks from your meetings.</p>
                    </div>

                    <button className="action-add-btn" onClick={openAddModal}>
                        <Plus size={19} /> Create Action Item
                    </button>
                </div>

                <div className="action-stats-grid">
                    <div className="action-stat-card">
                        <div className="action-stat-icon purple">
                            <ListChecks size={22} />
                        </div>
                        <div>
                            <span>Total Tasks</span>
                            <h2>{tasks.length}</h2>
                        </div>
                    </div>

                    <div className="action-stat-card">
                        <div className="action-stat-icon orange">
                            <Clock size={22} />
                        </div>
                        <div>
                            <span>Pending</span>
                            <h2>{pendingTasks}</h2>
                        </div>
                    </div>

                    <div className="action-stat-card">
                        <div className="action-stat-icon blue">
                            <AlertCircle size={22} />
                        </div>
                        <div>
                            <span>In Progress</span>
                            <h2>{progressTasks}</h2>
                        </div>
                    </div>

                    <div className="action-stat-card">
                        <div className="action-stat-icon green">
                            <CheckCircle size={22} />
                        </div>
                        <div>
                            <span>Completed</span>
                            <h2>{completedTasks}</h2>
                        </div>
                    </div>
                </div>

                <div className="action-filter-card">
                    <div className="action-search">
                        <Search size={18} />
                        <input
                            type="text"
                            placeholder="Search tasks, members, or meetings..."
                            value={searchTerm}
                            onChange={e => setSearchTerm(e.target.value)}
                        />
                    </div>

                    <div className="action-filter">
                        <Filter size={17} />
                        <select
                            value={statusFilter}
                            onChange={e => setStatusFilter(e.target.value)}
                        >
                            <option value="All">All Status</option>
                            <option value="Pending">Pending</option>
                            <option value="In Progress">In Progress</option>
                            <option value="Completed">Completed</option>
                        </select>
                    </div>

                    <div className="action-filter">
                        <select
                            value={priorityFilter}
                            onChange={e => setPriorityFilter(e.target.value)}
                        >
                            <option value="All">All Priorities</option>
                            <option value="High">High Priority</option>
                            <option value="Medium">Medium Priority</option>
                            <option value="Low">Low Priority</option>
                        </select>
                    </div>
                </div>

                <div className="action-task-card">
                    <div className="action-task-heading">
                        <div>
                            <h3>Task Management</h3>
                            <p>{filteredTasks.length} tasks found</p>
                        </div>
                    </div>

                    {filteredTasks.length > 0 ? (
                        <div className="action-table-wrapper">
                            <table className="action-table">
                                <thead>
                                    <tr>
                                        <th>Task Details</th>
                                        <th>Assigned To</th>
                                        <th>Meeting</th>
                                        <th>Deadline</th>
                                        <th>Priority</th>
                                        <th>Status</th>
                                        <th>Actions</th>
                                    </tr>
                                </thead>

                                <tbody>
                                    {filteredTasks.map(task => (
                                        <tr key={task.id}>
                                            <td>
                                                <div className="action-task-title">
                                                    <strong>{task.title}</strong>
                                                    <span>{task.description}</span>
                                                </div>
                                            </td>

                                            <td>
                                                <div className="action-member">
                                                    <User size={16} />
                                                    {task.assignee}
                                                </div>
                                            </td>

                                            <td>{task.meeting || "Not linked"}</td>

                                            <td>
                                                <div className="action-deadline">
                                                    <CalendarDays size={15} />
                                                    {formatDate(task.deadline)}
                                                </div>
                                            </td>

                                            <td>
                                                <span className={`action-priority ${task.priority.toLowerCase()}`}>
                                                    {task.priority}
                                                </span>
                                            </td>

                                            <td>
                                                <select
                                                    className={`action-status-select ${task.status.toLowerCase().replace(" ", "-")}`}
                                                    value={task.status}
                                                    onChange={e => updateStatus(task.id, e.target.value)}
                                                >
                                                    <option value="Pending">Pending</option>
                                                    <option value="In Progress">In Progress</option>
                                                    <option value="Completed">Completed</option>
                                                </select>
                                            </td>

                                            <td>
                                                <div className="action-row-buttons">
                                                    <button
                                                        className="action-edit-btn"
                                                        title="Edit task"
                                                        onClick={() => openEditModal(task)}
                                                    >
                                                        <Pencil size={16} />
                                                    </button>

                                                    <button
                                                        className="action-delete-btn"
                                                        title="Delete task"
                                                        onClick={() => setDeleteId(task.id)}
                                                    >
                                                        <Trash2 size={16} />
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    ) : (
                        <div className="action-empty">
                            <ListChecks size={38} />
                            <h3>No action items found</h3>
                            <p>Create a task or change your search filters.</p>
                            <button className="action-add-btn" onClick={openAddModal}>
                                <Plus size={17} /> Create Action Item
                            </button>
                        </div>
                    )}
                </div>

                {showModal && (
                    <div className="action-modal-overlay" onClick={() => setShowModal(false)}>
                        <div className="action-modal" onClick={e => e.stopPropagation()}>
                            <div className="action-modal-header">
                                <div>
                                    <h3>{editingId ? "Edit Action Item" : "Create Action Item"}</h3>
                                    <p>Enter task information and assign responsibility.</p>
                                </div>
                                <button onClick={() => setShowModal(false)}>
                                    <X size={20} />
                                </button>
                            </div>

                            <form onSubmit={handleSubmit}>
                                <label>Task Title *</label>
                                <input
                                    name="title"
                                    value={formData.title}
                                    onChange={handleChange}
                                    placeholder="Enter task title"
                                />

                                <label>Description</label>
                                <textarea
                                    name="description"
                                    value={formData.description}
                                    onChange={handleChange}
                                    placeholder="Describe the task"
                                    rows={3}
                                />

                                <label>Assign To *</label>
                                <input
                                    name="assignee"
                                    value={formData.assignee}
                                    onChange={handleChange}
                                    placeholder="Enter team member name"
                                />

                                <label>Related Meeting</label>
                                <select
                                    name="meeting"
                                    value={formData.meeting}
                                    onChange={handleChange}
                                >
                                    <option value="">Select meeting</option>
                                    {meetingsForForm().map(meeting => (
                                        <option key={meeting.id} value={meeting.title}>
                                            {meeting.title}
                                        </option>
                                    ))}
                                </select>

                                <div className="action-form-row">
                                    <div>
                                        <label>Deadline *</label>
                                        <input
                                            type="date"
                                            name="deadline"
                                            value={formData.deadline}
                                            onChange={handleChange}
                                        />
                                    </div>

                                    <div>
                                        <label>Priority</label>
                                        <select
                                            name="priority"
                                            value={formData.priority}
                                            onChange={handleChange}
                                        >
                                            <option>Low</option>
                                            <option>Medium</option>
                                            <option>High</option>
                                        </select>
                                    </div>
                                </div>

                                <label>Status</label>
                                <select
                                    name="status"
                                    value={formData.status}
                                    onChange={handleChange}
                                >
                                    <option>Pending</option>
                                    <option>In Progress</option>
                                    <option>Completed</option>
                                </select>

                                {error && <p className="action-form-error">{error}</p>}

                                <div className="action-modal-footer">
                                    <button
                                        type="button"
                                        className="action-cancel-btn"
                                        onClick={() => setShowModal(false)}
                                    >
                                        Cancel
                                    </button>
                                    <button type="submit" className="action-submit-btn">
                                        {editingId ? "Update Task" : "Create Task"}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                )}

                {deleteId !== null && (
                    <div className="action-modal-overlay">
                        <div className="action-delete-modal">
                            <div className="action-delete-icon">
                                <Trash2 size={25} />
                            </div>
                            <h3>Delete Action Item?</h3>
                            <p>This task will be permanently removed from your task list.</p>

                            <div className="action-modal-footer">
                                <button
                                    className="action-cancel-btn"
                                    onClick={() => setDeleteId(null)}
                                >
                                    Cancel
                                </button>
                                <button
                                    className="action-confirm-delete-btn"
                                    onClick={deleteTask}
                                >
                                    Delete Task
                                </button>
                            </div>
                        </div>
                    </div>
                )}

            </div>
        </Layout>
    );

    function meetingsForForm() {
        return JSON.parse(localStorage.getItem("meetmind-meetings") || "[]");
    }
}

export default ActionItems;
