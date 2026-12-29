
import React, { useEffect, useMemo, useState } from "react";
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
    ArrowLeft,
    Loader
} from "lucide-react";

import Layout from "../components/Layout";
import { getAllMeetings } from "../api/meetingApi";
import {
    getAllActionItems,
    createActionItem,
    updateActionItem,
    deleteActionItem
} from "../api/actionItemApi";

import "../css/ActionItems.css";
import API_BASE_URL from "../api/config";

const emptyForm = {
    title: "",
    description: "",
    assignedToUserId: "",
    meetingId: "",
    deadline: "",
    priority: "MEDIUM",
    status: "PENDING"
};

const getArray = (response) => {
    if (Array.isArray(response)) return response;
    if (Array.isArray(response?.data)) return response.data;
    if (Array.isArray(response?.content)) return response.content;
    if (Array.isArray(response?.data?.content)) return response.data.content;
    return [];
};

const normalizeStatus = (status) => {
    const value = String(status || "PENDING").toUpperCase().replaceAll("_", " ");

    if (value.includes("PROGRESS")) return "In Progress";
    if (value.includes("COMPLETE")) return "Completed";

    return "Pending";
};

const normalizePriority = (priority) => {
    const value = String(priority || "MEDIUM").toUpperCase();

    if (value.includes("HIGH")) return "High";
    if (value.includes("LOW")) return "Low";

    return "Medium";
};

function ActionItems() {
    const navigate = useNavigate();

    const [tasks, setTasks] = useState([]);
    const [meetings, setMeetings] = useState([]);
    const [users, setUsers] = useState([]);

    const [searchTerm, setSearchTerm] = useState("");
    const [statusFilter, setStatusFilter] = useState("All");
    const [priorityFilter, setPriorityFilter] = useState("All");

    const [showModal, setShowModal] = useState(false);
    const [editingId, setEditingId] = useState(null);
    const [deleteId, setDeleteId] = useState(null);

    const [formData, setFormData] = useState(emptyForm);
    const [error, setError] = useState("");
    const [notice, setNotice] = useState("");

    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);

    // Load tasks, meetings and registered users.
    const loadData = async () => {
        try {
            const [taskResponse, meetingResponse, userResponse] =
                await Promise.all([
                    getAllActionItems(),
                    getAllMeetings(),
                    fetch(`${API_BASE_URL}/api/users`).then(async response => {
                      if (!response.ok) {
                         throw new Error("Unable to load users");
                             }
                                 return response.json();
                    })
                ]);

            setTasks(getArray(taskResponse));
            setMeetings(getArray(meetingResponse));
            setUsers(getArray(userResponse));
        } catch (err) {
            console.error("Action items loading error:", err);
            setNotice(
                err.response?.data?.message ||
                err.message ||
                "Unable to load action items."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadData();
    }, []);

    const getUserName = (task) => {
        if (task.assignedTo?.name) return task.assignedTo.name;
        if (task.assignee) return task.assignee;
        if (task.assignedToName) return task.assignedToName;

        const user = users.find(
            item => String(item.id) === String(task.assignedToUserId)
        );

        return user?.name || user?.fullName || "Unassigned";
    };

    const getMeetingName = (task) => {
        if (task.meeting?.title) return task.meeting.title;
        if (task.meetingTitle) return task.meetingTitle;

        const meeting = meetings.find(
            item => String(item.id) === String(task.meetingId)
        );

        return meeting?.title || "Not linked";
    };

    const getTaskStatus = (task) => normalizeStatus(task.status);
    const getTaskPriority = (task) => normalizePriority(task.priority);

    const completedTasks = tasks.filter(
        task => getTaskStatus(task) === "Completed"
    ).length;

    const pendingTasks = tasks.filter(
        task => getTaskStatus(task) === "Pending"
    ).length;

    const progressTasks = tasks.filter(
        task => getTaskStatus(task) === "In Progress"
    ).length;

    const filteredTasks = useMemo(() => {
        return tasks.filter(task => {
            const title = String(task.title || "").toLowerCase();
            const description = String(task.description || "").toLowerCase();

            const assignee = String(
                task.assignedTo?.name ||
                task.assignee ||
                task.assignedToName ||
                ""
            ).toLowerCase();

            const meeting = String(
                task.meeting?.title ||
                task.meetingTitle ||
                ""
            ).toLowerCase();

            const keyword = searchTerm.toLowerCase();

            const matchesSearch =
                title.includes(keyword) ||
                description.includes(keyword) ||
                assignee.includes(keyword) ||
                meeting.includes(keyword);

            const matchesStatus =
                statusFilter === "All" ||
                getTaskStatus(task) === statusFilter;

            const matchesPriority =
                priorityFilter === "All" ||
                getTaskPriority(task) === priorityFilter;

            return matchesSearch && matchesStatus && matchesPriority;
        });
    }, [tasks, searchTerm, statusFilter, priorityFilter, users, meetings]);

    const openAddModal = () => {
        setEditingId(null);
        setFormData({ ...emptyForm });
        setError("");
        setShowModal(true);
    };

    const openEditModal = (task) => {
        setEditingId(task.id);

        setFormData({
            title: task.title || "",
            description: task.description || "",
            assignedToUserId: String(
                task.assignedToUserId ||
                task.assignedTo?.id ||
                ""
            ),
            meetingId: String(
                task.meetingId ||
                task.meeting?.id ||
                ""
            ),
            deadline: task.dueDate
                ? String(task.dueDate).substring(0, 10)
                : "",
            priority: getTaskPriority(task).toUpperCase(),
            status: getTaskStatus(task).toUpperCase().replaceAll(" ", "_")
        });

        setError("");
        setShowModal(true);
    };

    const handleChange = (e) => {
        const { name, value } = e.target;

        setFormData(previous => ({
            ...previous,
            [name]: value
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (
            !formData.title.trim() ||
            !formData.assignedToUserId ||
            !formData.deadline
        ) {
            setError(
                "Please fill in the task title, assignee, and deadline."
            );
            return;
        }

        const taskData = {
            title: formData.title.trim(),
            description: formData.description.trim(),
            assignedToUserId: Number(formData.assignedToUserId),
            meetingId: formData.meetingId
                ? Number(formData.meetingId)
                : null,
            dueDate: formData.deadline,
            priority: formData.priority,
            status: formData.status
        };

        setSubmitting(true);
        setError("");

        try {
            if (editingId) {
                await updateActionItem(editingId, taskData);
                setNotice("Action item updated successfully.");
            } else {
                await createActionItem(taskData);
                setNotice("Action item created successfully.");
            }

            await loadData();

            setShowModal(false);
            setEditingId(null);
            setFormData({ ...emptyForm });
        } catch (err) {
            console.error("Saving action item failed:", err);

            setError(
                err.response?.data?.message ||
                "Unable to save action item. Check the backend API."
            );
        } finally {
            setSubmitting(false);
        }
    };

    const updateStatus = async (task, status) => {
        const taskData = {
            title: task.title,
            description: task.description || "",
            assignedToUserId: task.assignedToUserId || task.assignedTo?.id,
            meetingId: task.meetingId || task.meeting?.id || null,
            dueDate: task.dueDate,
            priority: String(task.priority || "MEDIUM").toUpperCase(),
            status: status.toUpperCase().replaceAll(" ", "_")
        };

        try {
            await updateActionItem(task.id, taskData);
            setNotice("Task status updated successfully.");
            await loadData();
        } catch (err) {
            console.error("Status update failed:", err);
            setNotice(
                err.response?.data?.message ||
                "Unable to update task status."
            );
        }
    };

    const confirmDelete = async () => {
        try {
            await deleteActionItem(deleteId);
            setTasks(previous =>
                previous.filter(task => task.id !== deleteId)
            );
            setNotice("Action item deleted successfully.");
            setDeleteId(null);
        } catch (err) {
            console.error("Delete failed:", err);
            setNotice(
                err.response?.data?.message ||
                "Unable to delete action item."
            );
        }
    };

    const formatDate = (date) => {
        if (!date) return "No deadline";

        return new Date(`${String(date).substring(0, 10)}T00:00:00`)
            .toLocaleDateString("en-IN", {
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

                    <button
                        className="action-add-btn"
                        onClick={openAddModal}
                    >
                        <Plus size={19} /> Create Action Item
                    </button>
                </div>

                {notice && (
                    <div className="action-notice">
                        <AlertCircle size={17} />
                        {notice}
                        <button onClick={() => setNotice("")}>×</button>
                    </div>
                )}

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

                    {loading ? (
                        <div className="action-empty">
                            <Loader size={30} />
                            <p>Loading action items...</p>
                        </div>
                    ) : filteredTasks.length > 0 ? (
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
                                    {filteredTasks.map(task => {
                                        const status = getTaskStatus(task);
                                        const priority = getTaskPriority(task);

                                        return (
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
                                                        {getUserName(task)}
                                                    </div>
                                                </td>

                                                <td>{getMeetingName(task)}</td>

                                                <td>
                                                    <div className="action-deadline">
                                                        <CalendarDays size={15} />
                                                        {formatDate(task.dueDate)}
                                                    </div>
                                                </td>

                                                <td>
                                                    <span className={`action-priority ${priority.toLowerCase()}`}>
                                                        {priority}
                                                    </span>
                                                </td>

                                                <td>
                                                    <select
                                                        className={`action-status-select ${status.toLowerCase().replace(" ", "-")}`}
                                                        value={status}
                                                        onChange={e =>
                                                            updateStatus(task, e.target.value)
                                                        }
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
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                    ) : (
                        <div className="action-empty">
                            <ListChecks size={38} />
                            <h3>No action items found</h3>
                            <p>Create a task or change your search filters.</p>
                            <button
                                className="action-add-btn"
                                onClick={openAddModal}
                            >
                                <Plus size={17} /> Create Action Item
                            </button>
                        </div>
                    )}
                </div>

                {showModal && (
                    <div
                        className="action-modal-overlay"
                        onClick={() => setShowModal(false)}
                    >
                        <div
                            className="action-modal"
                            onClick={e => e.stopPropagation()}
                        >
                            <div className="action-modal-header">
                                <div>
                                    <h3>
                                        {editingId
                                            ? "Edit Action Item"
                                            : "Create Action Item"}
                                    </h3>
                                    <p>Enter task information and assign responsibility.</p>
                                </div>

                                <button
                                    type="button"
                                    onClick={() => setShowModal(false)}
                                >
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
                                    required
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
                                <select
                                    name="assignedToUserId"
                                    value={formData.assignedToUserId}
                                    onChange={handleChange}
                                    required
                                >
                                    <option value="">Select team member</option>
                                    {users.map(user => (
                                        <option key={user.id} value={user.id}>
                                            {user.name || user.fullName || user.email}
                                        </option>
                                    ))}
                                </select>

                                <label>Related Meeting</label>
                                <select
                                    name="meetingId"
                                    value={formData.meetingId}
                                    onChange={handleChange}
                                >
                                    <option value="">Select meeting</option>
                                    {meetings.map(meeting => (
                                        <option key={meeting.id} value={meeting.id}>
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
                                            required
                                        />
                                    </div>

                                    <div>
                                        <label>Priority</label>
                                        <select
                                            name="priority"
                                            value={formData.priority}
                                            onChange={handleChange}
                                        >
                                            <option value="LOW">Low</option>
                                            <option value="MEDIUM">Medium</option>
                                            <option value="HIGH">High</option>
                                        </select>
                                    </div>
                                </div>

                                <label>Status</label>
                                <select
                                    name="status"
                                    value={formData.status}
                                    onChange={handleChange}
                                >
                                    <option value="PENDING">Pending</option>
                                    <option value="IN_PROGRESS">In Progress</option>
                                    <option value="COMPLETED">Completed</option>
                                </select>

                                {error && (
                                    <p className="action-form-error">{error}</p>
                                )}

                                <div className="action-modal-footer">
                                    <button
                                        type="button"
                                        className="action-cancel-btn"
                                        onClick={() => setShowModal(false)}
                                    >
                                        Cancel
                                    </button>

                                    <button
                                        type="submit"
                                        className="action-submit-btn"
                                        disabled={submitting}
                                    >
                                        {submitting
                                            ? "Saving..."
                                            : editingId
                                                ? "Update Task"
                                                : "Create Task"}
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
                            <p>
                                This task will be permanently removed from your task list.
                            </p>

                            <div className="action-modal-footer">
                                <button
                                    className="action-cancel-btn"
                                    onClick={() => setDeleteId(null)}
                                >
                                    Cancel
                                </button>

                                <button
                                    className="action-confirm-delete-btn"
                                    onClick={confirmDelete}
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
}

export default ActionItems;