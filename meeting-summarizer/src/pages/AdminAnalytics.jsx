
import React, { useEffect, useMemo, useState } from "react";
import Layout from "../components/Layout";

import {
    Users,
    CalendarDays,
    FileText,
    Video,
    CheckCircle,
    Clock,
    HardDrive,
    TrendingUp
} from "lucide-react";

import {
    ResponsiveContainer,
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    PieChart,
    Pie,
    Cell,
    Legend
} from "recharts";

import { getAdminUsers } from "../api/adminApi";
import { getAllMeetings } from "../api/meetingApi";
import { getAllRecordings } from "../api/recordingApi";
import { getAllActionItems } from "../api/actionItemApi";
import { getAllSummaries } from "../api/summaryApi";

import "../css/AdminAnalytics.css";

// Handle different Spring Boot response formats
const getArray = (response) => {
    if (Array.isArray(response)) return response;
    if (Array.isArray(response?.data)) return response.data;
    if (Array.isArray(response?.content)) return response.content;
    if (Array.isArray(response?.data?.content)) return response.data.content;
    return [];
};

const normalizeStatus = (status) => {
    return String(status || "")
        .toUpperCase()
        .replaceAll(" ", "_");
};

const normalizeMeeting = (meeting) => ({
    ...meeting,
    date: meeting.meetingDate || meeting.date || "",
    time: meeting.meetingTime || meeting.time || "",
    type: meeting.meetingType || meeting.type || "Audio",
    status: normalizeStatus(meeting.status)
});

const normalizeTask = (task) => ({
    ...task,
    status: normalizeStatus(task.status),
    deadline: task.dueDate || task.deadline || ""
});

const formatStorage = (bytes) => {
    if (!bytes) return "0 MB";

    const mb = bytes / (1024 * 1024);

    if (mb >= 1024) {
        return `${(mb / 1024).toFixed(2)} GB`;
    }

    return `${mb.toFixed(2)} MB`;
};

const formatDate = (date) => {
    if (!date) return "—";

    const parsedDate = new Date(date);

    return Number.isNaN(parsedDate.getTime())
        ? date
        : parsedDate.toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric"
        });
};

function AdminAnalytics() {
    const [users, setUsers] = useState([]);
    const [meetings, setMeetings] = useState([]);
    const [recordings, setRecordings] = useState([]);
    const [tasks, setTasks] = useState([]);
    const [summaries, setSummaries] = useState([]);

    const [loading, setLoading] = useState(true);
    const [errors, setErrors] = useState([]);

    // Fetch analytics data from backend
    const loadAnalytics = async () => {
        setLoading(true);
        setErrors([]);

        const results = await Promise.allSettled([
            getAdminUsers(),
            getAllMeetings(),
            getAllRecordings(),
            getAllActionItems(),
            getAllSummaries()
        ]);

        const [
            usersResult,
            meetingsResult,
            recordingsResult,
            tasksResult,
            summariesResult
        ] = results;

        const failed = [];

        const processResult = (result, setter, label, normalize = value => value) => {
            if (result.status === "fulfilled") {
                setter(getArray(result.value).map(normalize));
            } else {
                console.error(`${label} API error:`, result.reason);
                setter([]);
                failed.push(label);
            }
        };

        processResult(usersResult, setUsers, "Users");
        processResult(meetingsResult, setMeetings, "Meetings", normalizeMeeting);
        processResult(recordingsResult, setRecordings, "Recordings");
        processResult(tasksResult, setTasks, "Action items", normalizeTask);
        processResult(summariesResult, setSummaries, "Summaries");

        setErrors(failed);
        setLoading(false);
    };

    useEffect(() => {
        loadAnalytics();
    }, []);

    // Main analytics calculations
    const analytics = useMemo(() => {
        const completedMeetings = meetings.filter(
            meeting => meeting.status === "COMPLETED"
        ).length;

        const scheduledMeetings = meetings.filter(
            meeting => meeting.status === "SCHEDULED"
        ).length;

        const processingMeetings = meetings.filter(
            meeting =>
                meeting.status === "PROCESSING" ||
                meeting.status === "IN_PROGRESS"
        ).length;

        const completedTasks = tasks.filter(
            task => task.status === "COMPLETED"
        ).length;

        const pendingTasks = tasks.filter(
            task => task.status === "PENDING"
        ).length;

        const inProgressTasks = tasks.filter(
            task =>
                task.status === "IN_PROGRESS" ||
                task.status === "INPROGRESS"
        ).length;

        const totalParticipants = meetings.reduce(
            (total, meeting) => {
                const participants = Array.isArray(meeting.participants)
                    ? meeting.participants.length
                    : Number(meeting.participants) || 0;

                return total + participants;
            },
            0
        );

        const totalStorage = recordings.reduce(
            (total, recording) => {
                return total + Number(
                    recording.fileSize ||
                    recording.size ||
                    0
                );
            },
            0
        );

        const taskCompletion = tasks.length
            ? Math.round((completedTasks / tasks.length) * 100)
            : 0;

        return {
            completedMeetings,
            scheduledMeetings,
            processingMeetings,
            completedTasks,
            pendingTasks,
            inProgressTasks,
            totalParticipants,
            totalStorage,
            summaryCount: summaries.length,
            taskCompletion
        };
    }, [meetings, recordings, tasks, summaries]);

    // Users by role
    const userRoleData = useMemo(() => {
        const roles = {
            Admin: 0,
            Organizer: 0,
            "Team Member": 0
        };

        users.forEach(user => {
            const role = String(user.role || "").toLowerCase();

            if (role.includes("admin")) {
                roles.Admin++;
            } else if (role.includes("organizer")) {
                roles.Organizer++;
            } else if (role.includes("member")) {
                roles["Team Member"]++;
            }
        });

        return Object.entries(roles).map(([name, value]) => ({
            name,
            value
        }));
    }, [users]);

    // Meeting status chart
    const meetingStatusData = useMemo(() => {
        const statuses = [
            { name: "Scheduled", key: "SCHEDULED" },
            { name: "Completed", key: "COMPLETED" },
            { name: "Processing", key: "PROCESSING" },
            { name: "Cancelled", key: "CANCELLED" }
        ];

        return statuses.map(status => ({
            name: status.name,
            value: meetings.filter(
                meeting =>
                    meeting.status === status.key ||
                    (status.key === "PROCESSING" &&
                        meeting.status === "IN_PROGRESS")
            ).length
        }));
    }, [meetings]);

    // Monthly meetings chart
    const monthlyMeetingData = useMemo(() => {
        const monthNames = [
            "Jan", "Feb", "Mar", "Apr", "May", "Jun",
            "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"
        ];

        const currentYear = new Date().getFullYear();

        const monthlyData = monthNames.map(month => ({
            month,
            meetings: 0
        }));

        meetings.forEach(meeting => {
            if (!meeting.date) return;

            const date = new Date(`${meeting.date}T00:00:00`);

            if (
                !Number.isNaN(date.getTime()) &&
                date.getFullYear() === currentYear
            ) {
                monthlyData[date.getMonth()].meetings++;
            }
        });

        return monthlyData;
    }, [meetings]);

    // Action item status chart
    const taskStatusData = useMemo(() => [
        { name: "Pending", value: analytics.pendingTasks },
        { name: "In Progress", value: analytics.inProgressTasks },
        { name: "Completed", value: analytics.completedTasks }
    ], [analytics]);

    // Recent meetings
    const recentMeetings = useMemo(() => {
        return [...meetings]
            .sort((a, b) => {
                return new Date(b.date || 0) - new Date(a.date || 0);
            })
            .slice(0, 5);
    }, [meetings]);

    const roleColors = ["#6c63ff", "#18a999", "#f4a340"];
    const statusColors = ["#f4a340", "#18a999", "#6c63ff", "#e56b6f"];
    const taskColors = ["#f4a340", "#6c63ff", "#18a999"];

    return (
        <Layout userRole="admin">
            <div className="admin-analytics-page">

                {/* Header */}
                <div className="analytics-header">
                    <div>
                        <span className="analytics-eyebrow">
                            ADMINISTRATION
                        </span>

                        <h1>Platform Analytics</h1>

                        <p>
                            Monitor users, meetings, AI summaries and platform activity.
                        </p>
                    </div>

                    <div className="analytics-date">
                        <CalendarDays size={17} />
                        {new Date().toLocaleDateString("en-IN", {
                            day: "numeric",
                            month: "long",
                            year: "numeric"
                        })}
                    </div>
                </div>

                {/* API status */}
                {loading && (
                    <div className="analytics-api-message">
                        Loading analytics from database...
                    </div>
                )}

                {!loading && errors.length > 0 && (
                    <div className="analytics-api-error">
                        Unable to load: {errors.join(", ")}.
                        <button onClick={loadAnalytics}>
                            Retry
                        </button>
                    </div>
                )}

                {/* Statistics */}
                <div className="admin-analytics-stats">

                    <div className="analytics-stat-card">
                        <div className="analytics-stat-icon purple">
                            <Users size={22} />
                        </div>
                        <div>
                            <p>Total Users</p>
                            <h2>{loading ? "..." : users.length}</h2>
                            <span>Registered team records</span>
                        </div>
                    </div>

                    <div className="analytics-stat-card">
                        <div className="analytics-stat-icon blue">
                            <CalendarDays size={22} />
                        </div>
                        <div>
                            <p>Total Meetings</p>
                            <h2>{loading ? "..." : meetings.length}</h2>
                            <span>{analytics.completedMeetings} completed</span>
                        </div>
                    </div>

                    <div className="analytics-stat-card">
                        <div className="analytics-stat-icon green">
                            <FileText size={22} />
                        </div>
                        <div>
                            <p>AI Summaries</p>
                            <h2>{loading ? "..." : analytics.summaryCount}</h2>
                            <span>Saved meeting summaries</span>
                        </div>
                    </div>

                    <div className="analytics-stat-card">
                        <div className="analytics-stat-icon orange">
                            <Video size={22} />
                        </div>
                        <div>
                            <p>Recordings</p>
                            <h2>{loading ? "..." : recordings.length}</h2>
                            <span>Uploaded recording records</span>
                        </div>
                    </div>

                    <div className="analytics-stat-card">
                        <div className="analytics-stat-icon teal">
                            <CheckCircle size={22} />
                        </div>
                        <div>
                            <p>Task Completion</p>
                            <h2>{loading ? "..." : `${analytics.taskCompletion}%`}</h2>
                            <span>{analytics.completedTasks} completed tasks</span>
                        </div>
                    </div>

                    <div className="analytics-stat-card">
                        <div className="analytics-stat-icon pink">
                            <HardDrive size={22} />
                        </div>
                        <div>
                            <p>Storage Used</p>
                            <h2>{loading ? "..." : formatStorage(analytics.totalStorage)}</h2>
                            <span>Based on recording metadata</span>
                        </div>
                    </div>

                </div>

                {/* Charts */}
                <div className="admin-analytics-chart-grid">

                    <div className="analytics-chart-card monthly-chart">
                        <div className="analytics-card-heading">
                            <div>
                                <h3>Monthly Meetings</h3>
                                <p>Meetings created during {new Date().getFullYear()}</p>
                            </div>
                            <TrendingUp size={21} />
                        </div>

                        {meetings.length > 0 ? (
                            <ResponsiveContainer width="100%" height={280}>
                                <BarChart data={monthlyMeetingData}>
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} />
                                    <XAxis dataKey="month" />
                                    <YAxis allowDecimals={false} />
                                    <Tooltip />
                                    <Bar
                                        dataKey="meetings"
                                        fill="#6c63ff"
                                        radius={[6, 6, 0, 0]}
                                        name="Meetings"
                                    />
                                </BarChart>
                            </ResponsiveContainer>
                        ) : (
                            <div className="analytics-empty-chart">
                                No meeting data available yet.
                            </div>
                        )}
                    </div>

                    <div className="analytics-chart-card">
                        <div className="analytics-card-heading">
                            <div>
                                <h3>Users by Role</h3>
                                <p>Team role distribution</p>
                            </div>
                            <Users size={21} />
                        </div>

                        {users.length > 0 ? (
                            <ResponsiveContainer width="100%" height={280}>
                                <PieChart>
                                    <Pie
                                        data={userRoleData}
                                        dataKey="value"
                                        nameKey="name"
                                        cx="50%"
                                        cy="45%"
                                        innerRadius={55}
                                        outerRadius={90}
                                        paddingAngle={4}
                                    >
                                        {userRoleData.map((entry, index) => (
                                            <Cell
                                                key={entry.name}
                                                fill={roleColors[index]}
                                            />
                                        ))}
                                    </Pie>
                                    <Tooltip />
                                    <Legend />
                                </PieChart>
                            </ResponsiveContainer>
                        ) : (
                            <div className="analytics-empty-chart">
                                No user records available yet.
                            </div>
                        )}
                    </div>

                    <div className="analytics-chart-card">
                        <div className="analytics-card-heading">
                            <div>
                                <h3>Meeting Status</h3>
                                <p>Current meeting distribution</p>
                            </div>
                            <CalendarDays size={21} />
                        </div>

                        {meetings.length > 0 ? (
                            <ResponsiveContainer width="100%" height={280}>
                                <PieChart>
                                    <Pie
                                        data={meetingStatusData}
                                        dataKey="value"
                                        nameKey="name"
                                        cx="50%"
                                        cy="45%"
                                        outerRadius={90}
                                        paddingAngle={3}
                                    >
                                        {meetingStatusData.map((entry, index) => (
                                            <Cell
                                                key={entry.name}
                                                fill={statusColors[index]}
                                            />
                                        ))}
                                    </Pie>
                                    <Tooltip />
                                    <Legend />
                                </PieChart>
                            </ResponsiveContainer>
                        ) : (
                            <div className="analytics-empty-chart">
                                No meeting records available yet.
                            </div>
                        )}
                    </div>

                    <div className="analytics-chart-card">
                        <div className="analytics-card-heading">
                            <div>
                                <h3>Action Item Progress</h3>
                                <p>Task status distribution</p>
                            </div>
                            <CheckCircle size={21} />
                        </div>

                        {tasks.length > 0 ? (
                            <ResponsiveContainer width="100%" height={280}>
                                <PieChart>
                                    <Pie
                                        data={taskStatusData}
                                        dataKey="value"
                                        nameKey="name"
                                        cx="50%"
                                        cy="45%"
                                        innerRadius={55}
                                        outerRadius={90}
                                        paddingAngle={4}
                                    >
                                        {taskStatusData.map((entry, index) => (
                                            <Cell
                                                key={entry.name}
                                                fill={taskColors[index]}
                                            />
                                        ))}
                                    </Pie>
                                    <Tooltip />
                                    <Legend />
                                </PieChart>
                            </ResponsiveContainer>
                        ) : (
                            <div className="analytics-empty-chart">
                                No action items available yet.
                            </div>
                        )}
                    </div>

                </div>

                {/* Platform Overview */}
                <div className="analytics-bottom-grid">

                    <div className="analytics-overview-card">
                        <h3>Platform Overview</h3>
                        <p className="analytics-overview-subtitle">
                            Current application activity
                        </p>

                        <div className="overview-row">
                            <span>
                                <CalendarDays size={17} />
                                Scheduled Meetings
                            </span>
                            <strong>{analytics.scheduledMeetings}</strong>
                        </div>

                        <div className="overview-row">
                            <span>
                                <Clock size={17} />
                                Processing Meetings
                            </span>
                            <strong>{analytics.processingMeetings}</strong>
                        </div>

                        <div className="overview-row">
                            <span>
                                <CheckCircle size={17} />
                                Completed Action Items
                            </span>
                            <strong>{analytics.completedTasks}</strong>
                        </div>

                        <div className="overview-row">
                            <span>
                                <Clock size={17} />
                                Pending Action Items
                            </span>
                            <strong>{analytics.pendingTasks}</strong>
                        </div>

                        <div className="overview-row">
                            <span>
                                <Users size={17} />
                                Meeting Participants
                            </span>
                            <strong>{analytics.totalParticipants}</strong>
                        </div>

                        <div className="overview-row">
                            <span>
                                <FileText size={17} />
                                Saved Summaries
                            </span>
                            <strong>{analytics.summaryCount}</strong>
                        </div>
                    </div>

                    {/* Recent Meetings */}
                    <div className="analytics-recent-card">
                        <div className="analytics-card-heading">
                            <div>
                                <h3>Recent Meetings</h3>
                                <p>Latest meeting records</p>
                            </div>
                        </div>

                        {recentMeetings.length > 0 ? (
                            <div className="recent-meetings-list">
                                {recentMeetings.map(meeting => (
                                    <div
                                        className="recent-meeting-row"
                                        key={meeting.id}
                                    >
                                        <div className="recent-meeting-icon">
                                            <Video size={18} />
                                        </div>

                                        <div className="recent-meeting-info">
                                            <strong>{meeting.title}</strong>
                                            <span>{formatDate(meeting.date)}</span>
                                        </div>

                                        <span
                                            className={`meeting-status-badge ${
                                                (meeting.status || "SCHEDULED")
                                                    .toLowerCase()
                                                    .replace(/_/g, "-")
                                            }`}
                                        >
                                            {meeting.status.replace(/_/g, " ")}
                                        </span>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="analytics-empty-list">
                                No meetings have been created yet.
                            </div>
                        )}
                    </div>

                </div>

                <div className="analytics-demo-note">
                    <HardDrive size={17} />
                    <span>
                        Analytics are now loaded from Spring Boot APIs and
                        database records. Discussion statistics are not included
                        because the discussion backend integration was skipped.
                    </span>
                </div>

            </div>
        </Layout>
    );
}

export default AdminAnalytics;