
import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
    Users,
    CalendarDays,
    FileText,
    ListChecks,
    Clock,
    TrendingUp,
    ArrowUpRight,
    Activity,
    CheckCircle,
    Mic,
    Video,
    Brain,
    CircleAlert,
    Plus,
    HardDrive
} from "lucide-react";

import { useAuth } from "../context/AuthContext";
import Layout from "../components/Layout";

import { getAllMeetings } from "../api/meetingApi";
import { getAllUsers } from "../api/userApi";
import { getAllActionItems } from "../api/actionItemApi";
import { getAllRecordings } from "../api/recordingApi";
import { getAllSummaries } from "../api/summaryApi";

import {
    getAdminUsers,
    getAllActivityLogs
} from "../api/adminApi";

import "../css/Dashboard.css";

const getArray = (response) => {
    if (Array.isArray(response)) return response;
    if (Array.isArray(response?.data)) return response.data;
    if (Array.isArray(response?.content)) return response.content;
    if (Array.isArray(response?.data?.content)) return response.data.content;
    return [];
};

const formatDate = (dateValue) => {
    if (!dateValue) return "Date not available";

    const date = new Date(dateValue);

    if (Number.isNaN(date.getTime())) return dateValue;

    return date.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric"
    });
};

const getTimeAgo = (dateValue) => {
    if (!dateValue) return "Recently";

    const date = new Date(dateValue);

    if (Number.isNaN(date.getTime())) return "Recently";

    const difference = Date.now() - date.getTime();
    const minutes = Math.floor(difference / 60000);

    if (minutes < 1) return "Just now";
    if (minutes < 60) return `${minutes} minutes ago`;

    const hours = Math.floor(minutes / 60);

    if (hours < 24) return `${hours} hours ago`;

    const days = Math.floor(hours / 24);

    if (days === 1) return "Yesterday";

    return `${days} days ago`;
};

const formatStorage = (bytes) => {
    if (!bytes) return "0 MB";

    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
};

const normalizeStatus = (status) => {
    const value = String(status || "PENDING")
        .toUpperCase()
        .replaceAll(" ", "_");

    const statuses = {
        SCHEDULED: "Scheduled",
        COMPLETED: "Completed",
        CANCELLED: "Cancelled",
        PROCESSING: "Processing",
        IN_PROGRESS: "In Progress",
        PENDING: "Pending"
    };

    return statuses[value] || value.replaceAll("_", " ");
};

const getMeetingDate = (meeting) =>
    meeting.meetingDate || meeting.date || "";

const getMeetingTime = (meeting) =>
    meeting.meetingTime || meeting.time || "";

function Dashboard({ role }) {
    const { user } = useAuth();
    const navigate = useNavigate();

    const currentRole = String(
        role || user?.role || "member"
    ).toLowerCase();

    const firstName = user?.name
        ? user.name.split(" ")[0]
        : user?.fullName
            ? user.fullName.split(" ")[0]
            : "User";

    const userId = user?.id || user?.userId;

    const [meetings, setMeetings] = useState([]);
    const [users, setUsers] = useState([]);
    const [tasks, setTasks] = useState([]);
    const [recordings, setRecordings] = useState([]);
    const [summaries, setSummaries] = useState([]);
    const [adminActivityLogs, setAdminActivityLogs] = useState([]);

    const [loading, setLoading] = useState(true);
    const [errors, setErrors] = useState([]);

    // Fetch dashboard information from backend
    useEffect(() => {
        let active = true;

        const loadDashboard = async () => {
            setLoading(true);
            setErrors([]);

            const requests = await Promise.allSettled([
                getAllMeetings(),

                currentRole === "admin"
                    ? getAdminUsers()
                    : getAllUsers(),

                getAllActionItems(),
                getAllRecordings(),
                getAllSummaries(),

                currentRole === "admin"
                    ? getAllActivityLogs()
                    : Promise.resolve([])
            ]);

            if (!active) return;

            const [
                meetingsResult,
                usersResult,
                tasksResult,
                recordingsResult,
                summariesResult,
                activityLogsResult
            ] = requests;

            const failedRequests = [];

            const updateState = (result, setter, label) => {
                if (result.status === "fulfilled") {
                    setter(getArray(result.value));
                } else {
                    setter([]);
                    failedRequests.push(label);
                    console.error(
                        `${label} loading failed:`,
                        result.reason
                    );
                }
            };

            updateState(meetingsResult, setMeetings, "Meetings");
            updateState(usersResult, setUsers, "Users");
            updateState(tasksResult, setTasks, "Action items");
            updateState(recordingsResult, setRecordings, "Recordings");
            updateState(summariesResult, setSummaries, "Summaries");

            updateState(
                activityLogsResult,
                setAdminActivityLogs,
                "Admin activity logs"
            );

            setErrors(failedRequests);
            setLoading(false);
        };

        loadDashboard();

        return () => {
            active = false;
        };
    }, [currentRole]);

    // Meeting statistics
    const completedMeetings = meetings.filter(
        meeting => normalizeStatus(meeting.status) === "Completed"
    ).length;

    const scheduledMeetings = meetings.filter(
        meeting => normalizeStatus(meeting.status) === "Scheduled"
    ).length;

    // Normalize action items
    const normalizedTasks = useMemo(() => {
        return tasks.map(task => ({
            ...task,
            status: normalizeStatus(task.status),
            deadline: task.dueDate || task.deadline || null,
            assignedToUserId: task.assignedToUserId
        }));
    }, [tasks]);

    // Member-specific tasks
    const myTasks = normalizedTasks.filter(task => {
        if (task.assignedToUserId != null && userId != null) {
            return String(task.assignedToUserId) === String(userId);
        }

        const assignedName = String(
            task.assignee || task.assignedTo || task.assigneeName || ""
        ).toLowerCase();

        const currentName = String(
            user?.name || user?.fullName || ""
        ).toLowerCase();

        return assignedName !== "" && assignedName === currentName;
    });

    const completedTasks = normalizedTasks.filter(
        task => task.status === "Completed"
    ).length;

    const pendingTasks = normalizedTasks.filter(
        task => task.status === "Pending"
    ).length;

    const myCompletedTasks = myTasks.filter(
        task => task.status === "Completed"
    ).length;

    // Admin user statistics
    const activeUsers = users.filter(
        item => String(item.status || "").toLowerCase() === "active"
    ).length;

    const inactiveUsers = users.filter(
        item => String(item.status || "").toLowerCase() === "inactive"
    ).length;

    // Recording storage
    const totalStorage = recordings.reduce((total, recording) => {
        return total + Number(
            recording.fileSize || recording.size || 0
        );
    }, 0);

    // Map meeting IDs to titles
    const meetingTitleMap = useMemo(() => {
        const map = {};

        meetings.forEach(meeting => {
            map[String(meeting.id)] = meeting.title;
        });

        return map;
    }, [meetings]);

    // Recent meetings
    const recentMeetings = useMemo(() => {
        return [...meetings]
            .sort((a, b) => {
                const dateA = new Date(
                    `${getMeetingDate(a)}T${getMeetingTime(a) || "00:00"}`
                ).getTime();

                const dateB = new Date(
                    `${getMeetingDate(b)}T${getMeetingTime(b) || "00:00"}`
                ).getTime();

                return dateB - dateA;
            })
            .slice(0, 5);
    }, [meetings]);

    // Dashboard statistics based on role
    const dashboardData = {
        admin: {
            title: "Admin Dashboard",
            subtitle: "Monitor and manage your entire MeetMind AI platform.",
            stats: [
                {
                    label: "Total Users",
                    value: users.length,
                    change: `${activeUsers} active · ${inactiveUsers} inactive`,
                    icon: Users,
                    color: "purple"
                },
                {
                    label: "Total Meetings",
                    value: meetings.length,
                    change: `${completedMeetings} completed`,
                    icon: CalendarDays,
                    color: "blue"
                },
                {
                    label: "AI Summaries",
                    value: summaries.length,
                    change: "Saved meeting summaries",
                    icon: FileText,
                    color: "green"
                },
                {
                    label: "Storage Used",
                    value: formatStorage(totalStorage),
                    change: "Across uploaded recordings",
                    icon: HardDrive,
                    color: "orange"
                }
            ]
        },

        organizer: {
            title: "Organizer Dashboard",
            subtitle: "Manage your meetings and keep your team organized.",
            stats: [
                {
                    label: "Total Meetings",
                    value: meetings.length,
                    change: `${completedMeetings} completed`,
                    icon: CalendarDays,
                    color: "purple"
                },
                {
                    label: "AI Summaries",
                    value: summaries.length,
                    change: "Saved summaries",
                    icon: FileText,
                    color: "blue"
                },
                {
                    label: "Action Items",
                    value: normalizedTasks.length,
                    change: `${pendingTasks} pending`,
                    icon: ListChecks,
                    color: "orange"
                },
                {
                    label: "Team Members",
                    value: users.length,
                    change: "Registered users",
                    icon: Users,
                    color: "green"
                }
            ]
        },

        member: {
            title: "Team Member Dashboard",
            subtitle: "Your meetings, assigned tasks, and team updates.",
            stats: [
                {
                    label: "My Meetings",
                    value: meetings.length,
                    change: `${scheduledMeetings} scheduled`,
                    icon: CalendarDays,
                    color: "purple"
                },
                {
                    label: "My Tasks",
                    value: myTasks.length,
                    change: `${myTasks.filter(task => task.status === "Pending").length} pending`,
                    icon: ListChecks,
                    color: "blue"
                },
                {
                    label: "Completed Tasks",
                    value: myCompletedTasks,
                    change: "Your completed tasks",
                    icon: CheckCircle,
                    color: "green"
                },
                {
                    label: "Meeting Summaries",
                    value: summaries.length,
                    change: "Available summaries",
                    icon: FileText,
                    color: "orange"
                }
            ]
        }
    };

    const data = dashboardData[currentRole] || dashboardData.member;

    const displayedTasks = currentRole === "member"
        ? myTasks
        : normalizedTasks;

    const recentTasks = useMemo(() => {
        return [...displayedTasks]
            .sort((a, b) => {
                return new Date(b.updatedAt || b.createdAt || 0) -
                    new Date(a.updatedAt || a.createdAt || 0);
            })
            .slice(0, 4);
    }, [displayedTasks]);

    // Recent activity from backend
    const recentActivities = useMemo(() => {
        const activities = [];

        meetings.forEach(meeting => {
            const activityDate = meeting.updatedAt || meeting.createdAt;

            if (activityDate) {
                activities.push({
                    title: "Meeting created or updated",
                    description: meeting.title,
                    date: activityDate,
                    color: "blue-dot"
                });
            }
        });

        recordings.forEach(recording => {
            const activityDate =
                recording.uploadedAt || recording.createdAt;

            if (activityDate) {
                activities.push({
                    title: "New recording uploaded",
                    description:
                        recording.meetingTitle ||
                        recording.fileName ||
                        recording.originalFileName ||
                        "Recording",
                    date: activityDate,
                    color: "purple-dot"
                });
            }
        });

        normalizedTasks.forEach(task => {
            const activityDate = task.updatedAt || task.createdAt;

            if (activityDate) {
                activities.push({
                    title: task.status === "Completed"
                        ? "Action item completed"
                        : "Action item updated",
                    description: task.title,
                    date: activityDate,
                    color: "green-dot"
                });
            }
        });

        summaries.forEach(summary => {
            if (summary.createdAt) {
                activities.push({
                    title: "AI summary generated",
                    description:
                        meetingTitleMap[String(summary.meetingId)] ||
                        "Meeting summary",
                    date: summary.createdAt,
                    color: "blue-dot"
                });
            }
        });

        // Include actual Admin activity logs
        if (currentRole === "admin") {
            adminActivityLogs.forEach(log => {
                if (log.createdAt) {
                    activities.push({
                        title: log.action || "Admin activity",
                        description:
                            log.description ||
                            log.module ||
                            "Platform activity",
                        date: log.createdAt,
                        color: "purple-dot"
                    });
                }
            });
        }

        return activities
            .sort((a, b) => new Date(b.date) - new Date(a.date))
            .slice(0, 5);

    }, [
        meetings,
        recordings,
        normalizedTasks,
        summaries,
        meetingTitleMap,
        adminActivityLogs,
        currentRole
    ]);

    // Navigation
    const meetingRoute = currentRole === "admin"
        ? "/admin/meetings"
        : currentRole === "organizer"
            ? "/organizer/meetings"
            : "/member/meetings";

    const taskRoute = currentRole === "member"
        ? "/member/tasks"
        : "/organizer/actions";

    const activityRoute = currentRole === "admin"
        ? "/admin/activity"
        : currentRole === "member"
            ? "/member/discussions"
            : "/organizer/analytics";

    return (
        <Layout userRole={currentRole}>
            <div className="dashboard-page">

                <div className="dashboard-header">
                    <div>
                        <p className="dashboard-welcome">
                            Welcome back, {firstName} 👋
                        </p>

                        <h1>{data.title}</h1>

                        <p className="dashboard-subtitle">
                            {data.subtitle}
                        </p>
                    </div>

                    {currentRole === "organizer" && (
                        <button
                            className="dashboard-primary-btn"
                            onClick={() => navigate("/organizer/create-meeting")}
                        >
                            <Plus size={18} />
                            Create Meeting
                        </button>
                    )}
                </div>

                {/* API STATUS */}
                {loading && (
                    <p>Loading dashboard information...</p>
                )}

                {!loading && errors.length > 0 && (
                    <div className="dashboard-error">
                        Unable to load: {errors.join(", ")}.
                        Check that your backend is running and the API endpoints are available.
                    </div>
                )}

                {/* STATISTICS */}
                <div className="dashboard-stats">
                    {data.stats.map((stat, index) => {
                        const Icon = stat.icon;

                        return (
                            <div className="dashboard-stat-card" key={index}>
                                <div className="dashboard-stat-top">
                                    <div className={`dashboard-stat-icon ${stat.color}`}>
                                        <Icon size={22} />
                                    </div>

                                    <ArrowUpRight
                                        size={19}
                                        className="dashboard-stat-arrow"
                                    />
                                </div>

                                <p>{stat.label}</p>

                                <h2>{loading ? "..." : stat.value}</h2>

                                <span className="dashboard-stat-change">
                                    <TrendingUp size={14} />
                                    {stat.change}
                                </span>
                            </div>
                        );
                    })}
                </div>

                {/* MAIN CONTENT */}
                <div className="dashboard-main-grid">

                    {/* RECENT MEETINGS */}
                    <div className="dashboard-panel meetings-panel">
                        <div className="dashboard-panel-header">
                            <div>
                                <h3>Recent Meetings</h3>
                                <p>Your latest meeting activity</p>
                            </div>

                            <button
                                className="dashboard-view-btn"
                                onClick={() => navigate(meetingRoute)}
                            >
                                View All
                            </button>
                        </div>

                        <div className="dashboard-meeting-list">
                            {!loading && recentMeetings.length > 0 ? (
                                recentMeetings.map(meeting => (
                                    <div
                                        className="dashboard-meeting-item"
                                        key={meeting.id}
                                    >
                                        <div className="meeting-type-icon">
                                            {String(
                                                meeting.meetingType || meeting.type || ""
                                            ).toLowerCase() === "audio"
                                                ? <Mic size={20} />
                                                : <Video size={20} />
                                            }
                                        </div>

                                        <div className="meeting-info">
                                            <h4>{meeting.title}</h4>

                                            <p>
                                                <CalendarDays size={13} />
                                                {formatDate(getMeetingDate(meeting))}
                                                <Clock size={13} />
                                                {getMeetingTime(meeting) || "Time not set"}
                                            </p>
                                        </div>

                                        <span
                                            className={`meeting-status ${
                                                normalizeStatus(meeting.status)
                                                    .toLowerCase()
                                                    .replaceAll(" ", "-")
                                            }`}
                                        >
                                            {normalizeStatus(meeting.status)}
                                        </span>
                                    </div>
                                ))
                            ) : (
                                !loading && (
                                    <div className="dashboard-empty">
                                        <CalendarDays size={30} />
                                        <p>No meetings available yet.</p>
                                    </div>
                                )
                            )}
                        </div>
                    </div>

                    {/* ACTION ITEMS */}
                    <div className="dashboard-panel tasks-panel">
                        <div className="dashboard-panel-header">
                            <div>
                                <h3>
                                    {currentRole === "member"
                                        ? "My Tasks"
                                        : "Recent Action Items"
                                    }
                                </h3>

                                <p>Track important follow-up work</p>
                            </div>

                            <ListChecks size={21} />
                        </div>

                        <div className="dashboard-task-list">
                            {!loading && recentTasks.length > 0 ? (
                                recentTasks.map(task => (
                                    <div
                                        className="dashboard-task-item"
                                        key={task.id}
                                    >
                                        <div className="task-check-icon">
                                            {task.status === "Completed"
                                                ? <CheckCircle size={19} />
                                                : <CircleAlert size={19} />
                                            }
                                        </div>

                                        <div className="task-info">
                                            <h4>{task.title}</h4>

                                            <p>
                                                {meetingTitleMap[String(task.meetingId)] ||
                                                    task.meetingTitle ||
                                                    "Meeting action item"}
                                            </p>

                                            <div className="task-bottom">
                                                <span>
                                                    Due: {task.deadline
                                                        ? formatDate(task.deadline)
                                                        : "Not set"}
                                                </span>

                                                <span
                                                    className={`task-status ${
                                                        task.status.toLowerCase().replaceAll(" ", "-")
                                                    }`}
                                                >
                                                    {task.status}
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                ))
                            ) : (
                                !loading && (
                                    <div className="dashboard-empty">
                                        <CheckCircle size={30} />
                                        <p>No action items available.</p>
                                    </div>
                                )
                            )}
                        </div>

                        <button
                            className="dashboard-view-btn"
                            onClick={() => navigate(taskRoute)}
                        >
                            View All Tasks
                        </button>
                    </div>
                </div>

                {/* BOTTOM SECTION */}
                <div className="dashboard-bottom-grid">

                    {/* RECENT ACTIVITY */}
                    <div className="dashboard-panel activity-panel">
                        <div className="dashboard-panel-header">
                            <div>
                                <h3>Recent Activity</h3>
                                <p>Latest updates from your workspace</p>
                            </div>

                            <button
                                className="dashboard-view-btn"
                                onClick={() => navigate(activityRoute)}
                            >
                                View All
                            </button>
                        </div>

                        {!loading && recentActivities.length > 0 ? (
                            recentActivities.map((activity, index) => (
                                <div className="activity-item" key={index}>
                                    <span className={`activity-dot ${activity.color}`} />

                                    <div>
                                        <h4>{activity.title}</h4>
                                        <p>
                                            {activity.description} · {getTimeAgo(activity.date)}
                                        </p>
                                    </div>
                                </div>
                            ))
                        ) : (
                            !loading && (
                                <div className="dashboard-empty">
                                    <Activity size={30} />
                                    <p>No recent activity recorded yet.</p>
                                </div>
                            )
                        )}
                    </div>

                    {/* AI ASSISTANT */}
                    <div className="dashboard-panel ai-panel">
                        <div className="ai-panel-icon">
                            <Brain size={28} />
                        </div>

                        <h3>MeetMind AI Assistant</h3>

                        <p>
                            Turn your meeting recordings into meaningful
                            summaries, decisions, and actionable tasks.
                        </p>

                        <div className="ai-panel-feature">
                            <CheckCircle size={16} />
                            Smart meeting insights
                        </div>

                        <div className="ai-panel-feature">
                            <CheckCircle size={16} />
                            Automatic action extraction
                        </div>
                    </div>
                </div>

            </div>
        </Layout>
    );
}

export default Dashboard;