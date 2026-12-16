
import React, { useEffect, useMemo, useState } from "react";
import {
    ListChecks,
    Search,
    Clock,
    CheckCircle,
    Circle,
    AlertCircle,
    CalendarDays,
    User,
    Flag,
    X,
    Eye,
    RefreshCw
} from "lucide-react";
import Layout from "../components/Layout";
import "../css/MemberTasks.css";

function MemberTasks() {
    const [tasks, setTasks] = useState([]);
    const [meetings, setMeetings] = useState([]);
    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("All");
    const [priorityFilter, setPriorityFilter] = useState("All");
    const [selectedTask, setSelectedTask] = useState(null);

    useEffect(() => {
        const savedTasks = JSON.parse(
            localStorage.getItem("meetmind-action-items") || "[]"
        );

        const savedMeetings = JSON.parse(
            localStorage.getItem("meetmind-meetings") || "[]"
        );

        setTasks(savedTasks);
        setMeetings(savedMeetings);
    }, []);

    const saveTasks = updatedTasks => {
        setTasks(updatedTasks);
        localStorage.setItem(
            "meetmind-action-items",
            JSON.stringify(updatedTasks)
        );
    };

    // Demo: identify the logged-in member by name.
    // Replace this with backend user IDs and assigned-user authorization later.
    const currentUser = JSON.parse(
        localStorage.getItem("meeting-user") ||
        sessionStorage.getItem("meeting-user") ||
        "{}"
    );

    const currentUserName = currentUser.name || currentUser.fullName || "";

    const memberTasks = useMemo(() => {
        if (!currentUserName) return [];

        return tasks.filter(task =>
            String(task.assignee || "").trim().toLowerCase() ===
            currentUserName.trim().toLowerCase()
        );
    }, [tasks, currentUserName]);

    const filteredTasks = useMemo(() => {
        return memberTasks.filter(task => {
            const searchText = search.toLowerCase();

            const matchesSearch =
                (task.title || "").toLowerCase().includes(searchText) ||
                (task.description || "").toLowerCase().includes(searchText) ||
                (task.meeting || "").toLowerCase().includes(searchText);

            const matchesStatus =
                statusFilter === "All" || task.status === statusFilter;

            const matchesPriority =
                priorityFilter === "All" || task.priority === priorityFilter;

            return matchesSearch && matchesStatus && matchesPriority;
        });
    }, [memberTasks, search, statusFilter, priorityFilter]);

    const pendingCount = memberTasks.filter(
        task => task.status === "Pending"
    ).length;

    const inProgressCount = memberTasks.filter(
        task => task.status === "In Progress"
    ).length;

    const completedCount = memberTasks.filter(
        task => task.status === "Completed"
    ).length;

    const overdueCount = memberTasks.filter(task => {
        return (
            task.deadline &&
            new Date(task.deadline) < new Date(new Date().toDateString()) &&
            task.status !== "Completed"
        );
    }).length;

    const getMeetingTitle = task => {
        const meeting = meetings.find(
            item => String(item.id) === String(task.meetingId)
        );

        return meeting?.title || task.meeting || "General Task";
    };

    const formatDate = date => {
        if (!date) return "No deadline";

        const parsed = new Date(date);
        if (Number.isNaN(parsed.getTime())) return date;

        return parsed.toLocaleDateString("en-IN", {
            day: "numeric",
            month: "short",
            year: "numeric"
        });
    };

    const isOverdue = task =>
        task.deadline &&
        new Date(task.deadline) < new Date(new Date().toDateString()) &&
        task.status !== "Completed";

    const updateTaskStatus = (taskId, newStatus) => {
        const updatedTasks = tasks.map(task =>
            String(task.id) === String(taskId)
                ? { ...task, status: newStatus }
                : task
        );

        saveTasks(updatedTasks);

        if (selectedTask && String(selectedTask.id) === String(taskId)) {
            setSelectedTask({
                ...selectedTask,
                status: newStatus
            });
        }
    };

    const getPriorityClass = priority =>
        String(priority || "medium").toLowerCase();

    return (
        <Layout userRole="member">
            <div className="member-tasks-page">

                {/* Header */}

                <div className="member-tasks-header">
                    <div>
                        <span className="member-task-eyebrow">
                            <ListChecks size={15} /> TASK MANAGEMENT
                        </span>
                        <h1>My Tasks</h1>
                        <p>
                            Track your assigned tasks and keep your meeting commitments on schedule.
                        </p>
                    </div>
                </div>

                {/* Statistics */}

                <div className="member-task-stats">

                    <div className="member-task-stat-card">
                        <div className="member-task-stat-icon purple">
                            <ListChecks size={22} />
                        </div>
                        <div>
                            <h3>{memberTasks.length}</h3>
                            <p>Total Tasks</p>
                        </div>
                    </div>

                    <div className="member-task-stat-card">
                        <div className="member-task-stat-icon orange">
                            <Clock size={22} />
                        </div>
                        <div>
                            <h3>{pendingCount}</h3>
                            <p>Pending</p>
                        </div>
                    </div>

                    <div className="member-task-stat-card">
                        <div className="member-task-stat-icon blue">
                            <RefreshCw size={22} />
                        </div>
                        <div>
                            <h3>{inProgressCount}</h3>
                            <p>In Progress</p>
                        </div>
                    </div>

                    <div className="member-task-stat-card">
                        <div className="member-task-stat-icon green">
                            <CheckCircle size={22} />
                        </div>
                        <div>
                            <h3>{completedCount}</h3>
                            <p>Completed</p>
                        </div>
                    </div>

                </div>

                {/* Progress */}

                <div className="member-task-progress-card">
                    <div className="member-task-progress-header">
                        <div>
                            <h3>My Task Progress</h3>
                            <p>Overview of your assigned work</p>
                        </div>

                        <strong>
                            {memberTasks.length
                                ? Math.round((completedCount / memberTasks.length) * 100)
                                : 0}%
                        </strong>
                    </div>

                    <div className="member-task-progress-track">
                        <div
                            className="member-task-progress-fill"
                            style={{
                                width: `${
                                    memberTasks.length
                                        ? (completedCount / memberTasks.length) * 100
                                        : 0
                                }%`
                            }}
                        />
                    </div>

                    <div className="member-task-progress-footer">
                        <span>{completedCount} completed</span>
                        <span>{memberTasks.length - completedCount} remaining</span>
                    </div>
                </div>

                {/* Filters */}

                <div className="member-task-toolbar">

                    <div className="member-task-search">
                        <Search size={19} />
                        <input
                            type="text"
                            placeholder="Search your tasks..."
                            value={search}
                            onChange={e => setSearch(e.target.value)}
                        />
                    </div>

                    <select
                        value={statusFilter}
                        onChange={e => setStatusFilter(e.target.value)}
                    >
                        <option value="All">All Status</option>
                        <option value="Pending">Pending</option>
                        <option value="In Progress">In Progress</option>
                        <option value="Completed">Completed</option>
                    </select>

                    <select
                        value={priorityFilter}
                        onChange={e => setPriorityFilter(e.target.value)}
                    >
                        <option value="All">All Priority</option>
                        <option value="High">High</option>
                        <option value="Medium">Medium</option>
                        <option value="Low">Low</option>
                    </select>

                </div>

                {/* Task List */}

                <div className="member-task-list-heading">
                    <div>
                        <h2>Assigned Tasks</h2>
                        <p>{filteredTasks.length} tasks found</p>
                    </div>

                    <span className="member-overdue-count">
                        <AlertCircle size={15} />
                        {overdueCount} overdue
                    </span>
                </div>

                {filteredTasks.length === 0 ? (

                    <div className="member-task-empty">
                        <div className="member-task-empty-icon">
                            <ListChecks size={32} />
                        </div>
                        <h3>No tasks found</h3>
                        <p>
                            {memberTasks.length === 0
                                ? "You don't have any tasks assigned to your account yet."
                                : "Try changing your search or filter settings."}
                        </p>
                    </div>

                ) : (

                    <div className="member-task-list">

                        {filteredTasks.map(task => (

                            <div className="member-task-card" key={task.id}>

                                <div className="member-task-card-main">

                                    <div className="member-task-status-icon">
                                        {task.status === "Completed" ? (
                                            <CheckCircle size={23} />
                                        ) : task.status === "In Progress" ? (
                                            <RefreshCw size={23} />
                                        ) : (
                                            <Circle size={23} />
                                        )}
                                    </div>

                                    <div className="member-task-content">
                                        <div className="member-task-title-row">
                                            <h3>{task.title}</h3>

                                            <span className={`member-priority ${getPriorityClass(task.priority)}`}>
                                                <Flag size={12} />
                                                {task.priority || "Medium"}
                                            </span>
                                        </div>

                                        <p className="member-task-description">
                                            {task.description || "No description provided."}
                                        </p>

                                        <div className="member-task-meta">
                                            <span>
                                                <CalendarDays size={14} />
                                                {formatDate(task.deadline)}
                                            </span>

                                            <span>
                                                <User size={14} />
                                                {getMeetingTitle(task)}
                                            </span>

                                            {isOverdue(task) && (
                                                <span className="member-task-overdue">
                                                    <AlertCircle size={14} />
                                                    Overdue
                                                </span>
                                            )}
                                        </div>
                                    </div>

                                </div>

                                <div className="member-task-card-actions">

                                    <select
                                        value={task.status || "Pending"}
                                        onChange={e =>
                                            updateTaskStatus(task.id, e.target.value)
                                        }
                                        aria-label={`Update status for ${task.title}`}
                                    >
                                        <option value="Pending">Pending</option>
                                        <option value="In Progress">In Progress</option>
                                        <option value="Completed">Completed</option>
                                    </select>

                                    <button
                                        className="member-task-view-btn"
                                        onClick={() => setSelectedTask(task)}
                                        aria-label="View task details"
                                    >
                                        <Eye size={18} />
                                    </button>

                                </div>

                            </div>

                        ))}

                    </div>

                )}

                {/* Task Details Modal */}

                {selectedTask && (

                    <div
                        className="member-task-modal-overlay"
                        onClick={() => setSelectedTask(null)}
                    >
                        <div
                            className="member-task-modal"
                            onClick={e => e.stopPropagation()}
                        >

                            <div className="member-task-modal-header">
                                <div>
                                    <span className="member-task-eyebrow">
                                        TASK DETAILS
                                    </span>
                                    <h2>{selectedTask.title}</h2>
                                </div>

                                <button
                                    onClick={() => setSelectedTask(null)}
                                    className="member-task-modal-close"
                                >
                                    <X size={21} />
                                </button>
                            </div>

                            <div className="member-task-modal-body">

                                <div className="member-task-detail-item">
                                    <span>Description</span>
                                    <p>{selectedTask.description || "No description available."}</p>
                                </div>

                                <div className="member-task-detail-grid">

                                    <div className="member-task-detail-item">
                                        <span>Assigned To</span>
                                        <p>{selectedTask.assignee || "Not specified"}</p>
                                    </div>

                                    <div className="member-task-detail-item">
                                        <span>Related Meeting</span>
                                        <p>{getMeetingTitle(selectedTask)}</p>
                                    </div>

                                    <div className="member-task-detail-item">
                                        <span>Deadline</span>
                                        <p>{formatDate(selectedTask.deadline)}</p>
                                    </div>

                                    <div className="member-task-detail-item">
                                        <span>Priority</span>
                                        <p>{selectedTask.priority || "Medium"}</p>
                                    </div>

                                </div>

                                <div className="member-task-detail-item">
                                    <span>Update Task Status</span>
                                    <select
                                        value={selectedTask.status || "Pending"}
                                        onChange={e =>
                                            updateTaskStatus(
                                                selectedTask.id,
                                                e.target.value
                                            )
                                        }
                                    >
                                        <option value="Pending">Pending</option>
                                        <option value="In Progress">In Progress</option>
                                        <option value="Completed">Completed</option>
                                    </select>
                                </div>

                            </div>

                            <div className="member-task-modal-footer">
                                <button onClick={() => setSelectedTask(null)}>
                                    Close
                                </button>
                            </div>

                        </div>
                    </div>

                )}

            </div>
        </Layout>
    );
}

export default MemberTasks;
