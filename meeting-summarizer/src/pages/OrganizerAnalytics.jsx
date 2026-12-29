
import React, { useEffect, useMemo, useState } from "react";
import {
    BarChart3,
    CalendarDays,
    Users,
    CheckCircle,
    Clock,
    TrendingUp,
    FileText,
    ListChecks,
    Activity
} from "lucide-react";

import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
    PieChart,
    Pie,
    Cell,
    Legend
} from "recharts";

import Layout from "../components/Layout";
import "../css/OrganizerAnalytics.css";

import { getAllMeetings } from "../api/meetingApi";
import { getAllActionItems } from "../api/actionItemApi";
import { getAllSummaries } from "../api/summaryApi";

const COLORS = ["#6c63ff", "#20a779", "#f2a541", "#e65b68"];

const getArray = (data) => {
    if (Array.isArray(data)) return data;
    if (Array.isArray(data?.data)) return data.data;
    if (Array.isArray(data?.content)) return data.content;
    if (Array.isArray(data?.data?.content)) return data.data.content;
    return [];
};

const normalizeStatus = (status) => {
    return (status || "")
        .toString()
        .trim()
        .toUpperCase()
        .replace(/[\s-]+/g, "_");
};

const getMeetingStatus = (status) => {
    const value = normalizeStatus(status);

    if (value === "COMPLETED") return "Completed";
    if (value === "SCHEDULED") return "Scheduled";
    if (value === "PROCESSING") return "Processing";

    return "Other";
};

const getTaskStatus = (status) => {
    const value = normalizeStatus(status);

    if (value === "COMPLETED" || value === "DONE") {
        return "Completed";
    }

    if (
        value === "IN_PROGRESS" ||
        value === "INPROGRESS"
    ) {
        return "In Progress";
    }

    return "Pending";
};

const getMeetingDate = (meeting) => {
    return meeting.meetingDate || meeting.date || "";
};

const getMeetingTime = (meeting) => {
    return meeting.meetingTime || meeting.time || "";
};

const getMeetingTimestamp = (meeting) => {
    const date = getMeetingDate(meeting);
    const time = getMeetingTime(meeting);

    const timestamp = new Date(
        `${date}T${time || "00:00:00"}`
    ).getTime();

    return Number.isNaN(timestamp) ? 0 : timestamp;
};

const getParticipantCount = (meeting) => {
    if (Array.isArray(meeting.participants)) {
        return meeting.participants.length;
    }

    const count = Number(meeting.participants || 0);

    return Number.isFinite(count) ? count : 0;
};

const getErrorMessage = (error) => {
    return (
        error.response?.data?.message ||
        error.response?.data?.error ||
        error.message ||
        "Unable to load analytics data."
    );
};

function OrganizerAnalytics() {
    const [meetings, setMeetings] = useState([]);
    const [tasks, setTasks] = useState([]);
    const [summaries, setSummaries] = useState([]);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    // Load backend data
    useEffect(() => {
        const loadAnalytics = async () => {
            try {
                setLoading(true);
                setError("");

                const results = await Promise.allSettled([
                    getAllMeetings(),
                    getAllActionItems(),
                    getAllSummaries()
                ]);

                const [meetingResult, taskResult, summaryResult] = results;

                if (meetingResult.status === "fulfilled") {
                    setMeetings(getArray(meetingResult.value));
                } else {
                    setError(
                        "Meetings: " +
                        getErrorMessage(meetingResult.reason)
                    );
                }

                if (taskResult.status === "fulfilled") {
                    setTasks(getArray(taskResult.value));
                } else {
                    setError((prev) =>
                        prev
                            ? prev + " | Action items: " +
                              getErrorMessage(taskResult.reason)
                            : "Action items: " +
                              getErrorMessage(taskResult.reason)
                    );
                }

                if (summaryResult.status === "fulfilled") {
                    setSummaries(getArray(summaryResult.value));
                } else {
                    setError((prev) =>
                        prev
                            ? prev + " | Summaries: " +
                              getErrorMessage(summaryResult.reason)
                            : "Summaries: " +
                              getErrorMessage(summaryResult.reason)
                    );
                }
            } catch (err) {
                setError(getErrorMessage(err));
            } finally {
                setLoading(false);
            }
        };

        loadAnalytics();
    }, []);

    // Meeting statistics
    const totalMeetings = meetings.length;

    const completedMeetings = meetings.filter(
        (meeting) =>
            getMeetingStatus(meeting.status) === "Completed"
    ).length;

    const scheduledMeetings = meetings.filter(
        (meeting) =>
            getMeetingStatus(meeting.status) === "Scheduled"
    ).length;

    const processingMeetings = meetings.filter(
        (meeting) =>
            getMeetingStatus(meeting.status) === "Processing"
    ).length;

    const totalParticipants = meetings.reduce(
        (total, meeting) =>
            total + getParticipantCount(meeting),
        0
    );

    // Task statistics
    const completedTasks = tasks.filter(
        (task) => getTaskStatus(task.status) === "Completed"
    ).length;

    const pendingTasks = tasks.filter(
        (task) => getTaskStatus(task.status) === "Pending"
    ).length;

    const inProgressTasks = tasks.filter(
        (task) => getTaskStatus(task.status) === "In Progress"
    ).length;

    const taskCompletionRate = tasks.length
        ? Math.round((completedTasks / tasks.length) * 100)
        : 0;

    // Meeting status chart
    const meetingStatusData = [
        { name: "Completed", value: completedMeetings },
        { name: "Scheduled", value: scheduledMeetings },
        { name: "Processing", value: processingMeetings },
        {
            name: "Other",
            value:
                totalMeetings -
                completedMeetings -
                scheduledMeetings -
                processingMeetings
        }
    ].filter((item) => item.value > 0);

    // Task status chart
    const taskStatusData = [
        { name: "Completed", value: completedTasks },
        { name: "In Progress", value: inProgressTasks },
        { name: "Pending", value: pendingTasks }
    ].filter((item) => item.value > 0);

    // Monthly meeting activity
    const monthlyData = useMemo(() => {
        const months = [
            "Jan", "Feb", "Mar", "Apr", "May", "Jun",
            "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"
        ];

        const currentYear = new Date().getFullYear();

        const data = months.map((month) => ({
            month,
            meetings: 0
        }));

        meetings.forEach((meeting) => {
            const dateValue = getMeetingDate(meeting);

            if (!dateValue) return;

            const date = new Date(`${dateValue}T00:00:00`);

            if (
                !Number.isNaN(date.getTime()) &&
                date.getFullYear() === currentYear
            ) {
                data[date.getMonth()].meetings += 1;
            }
        });

        return data;
    }, [meetings]);

    // Recent meetings
    const recentMeetings = useMemo(() => {
        return [...meetings]
            .sort(
                (a, b) =>
                    getMeetingTimestamp(b) -
                    getMeetingTimestamp(a)
            )
            .slice(0, 5);
    }, [meetings]);

    const summaryCount = summaries.length;

    return (
        <Layout userRole="organizer">
            <div className="organizer-analytics">

                <div className="analytics-heading">
                    <div>
                        <h1>Organizer Analytics</h1>
                        <p>
                            Monitor your meeting performance and team productivity.
                        </p>
                    </div>

                    <div className="analytics-heading-icon">
                        <BarChart3 size={25} />
                    </div>
                </div>

                {loading && (
                    <p className="analytics-no-data">
                        Loading analytics data...
                    </p>
                )}

                {error && (
                    <p className="analytics-no-data">
                        {error}
                    </p>
                )}

                {/* Statistics */}
                <div className="analytics-stats-grid">

                    <div className="analytics-stat-card">
                        <div className="analytics-stat-icon purple">
                            <CalendarDays size={23} />
                        </div>
                        <div>
                            <span>Total Meetings</span>
                            <h2>{totalMeetings}</h2>
                            <small>All recorded meetings</small>
                        </div>
                    </div>

                    <div className="analytics-stat-card">
                        <div className="analytics-stat-icon green">
                            <CheckCircle size={23} />
                        </div>
                        <div>
                            <span>Completed Meetings</span>
                            <h2>{completedMeetings}</h2>
                            <small>Successfully completed</small>
                        </div>
                    </div>

                    <div className="analytics-stat-card">
                        <div className="analytics-stat-icon orange">
                            <Clock size={23} />
                        </div>
                        <div>
                            <span>Scheduled Meetings</span>
                            <h2>{scheduledMeetings}</h2>
                            <small>Upcoming meetings</small>
                        </div>
                    </div>

                    <div className="analytics-stat-card">
                        <div className="analytics-stat-icon blue">
                            <Users size={23} />
                        </div>
                        <div>
                            <span>Total Participants</span>
                            <h2>{totalParticipants}</h2>
                            <small>Across all meetings</small>
                        </div>
                    </div>

                </div>

                {/* Task performance */}
                <div className="analytics-task-overview">
                    <div className="analytics-task-info">
                        <div className="analytics-section-title">
                            <div className="analytics-small-icon">
                                <TrendingUp size={19} />
                            </div>
                            <div>
                                <h3>Task Completion Rate</h3>
                                <p>Overall action item progress</p>
                            </div>
                        </div>

                        <div className="analytics-progress-value">
                            {taskCompletionRate}%
                        </div>

                        <div className="analytics-progress-track">
                            <div
                                className="analytics-progress-fill"
                                style={{
                                    width: `${taskCompletionRate}%`
                                }}
                            />
                        </div>

                        <p className="analytics-progress-caption">
                            {completedTasks} of {tasks.length} tasks completed
                        </p>
                    </div>

                    <div className="analytics-task-breakdown">
                        <div>
                            <span className="task-dot completed-dot"></span>
                            Completed
                            <strong>{completedTasks}</strong>
                        </div>

                        <div>
                            <span className="task-dot progress-dot"></span>
                            In Progress
                            <strong>{inProgressTasks}</strong>
                        </div>

                        <div>
                            <span className="task-dot pending-dot"></span>
                            Pending
                            <strong>{pendingTasks}</strong>
                        </div>
                    </div>
                </div>

                {/* Charts */}
                <div className="analytics-charts-grid">

                    <div className="analytics-chart-card">
                        <div className="analytics-chart-heading">
                            <div>
                                <h3>Meeting Activity</h3>
                                <p>Meetings by month - {new Date().getFullYear()}</p>
                            </div>
                            <BarChart3 size={21} />
                        </div>

                        <div className="analytics-chart">
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={monthlyData}>
                                    <CartesianGrid
                                        strokeDasharray="3 3"
                                        vertical={false}
                                        stroke="var(--border)"
                                    />

                                    <XAxis
                                        dataKey="month"
                                        tick={{
                                            fill: "var(--text-secondary)",
                                            fontSize: 11
                                        }}
                                        axisLine={false}
                                        tickLine={false}
                                    />

                                    <YAxis
                                        allowDecimals={false}
                                        tick={{
                                            fill: "var(--text-secondary)",
                                            fontSize: 11
                                        }}
                                        axisLine={false}
                                        tickLine={false}
                                    />

                                    <Tooltip />

                                    <Bar
                                        dataKey="meetings"
                                        fill="#6c63ff"
                                        radius={[6, 6, 0, 0]}
                                    />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    </div>

                    <div className="analytics-chart-card">
                        <div className="analytics-chart-heading">
                            <div>
                                <h3>Meeting Status</h3>
                                <p>Meeting status distribution</p>
                            </div>
                            <Activity size={21} />
                        </div>

                        <div className="analytics-pie-chart">
                            {meetingStatusData.length > 0 ? (
                                <ResponsiveContainer
                                    width="100%"
                                    height="100%"
                                >
                                    <PieChart>
                                        <Pie
                                            data={meetingStatusData}
                                            dataKey="value"
                                            nameKey="name"
                                            cx="50%"
                                            cy="45%"
                                            innerRadius={55}
                                            outerRadius={85}
                                            paddingAngle={4}
                                        >
                                            {meetingStatusData.map(
                                                (entry, index) => (
                                                    <Cell
                                                        key={entry.name}
                                                        fill={
                                                            COLORS[
                                                                index % COLORS.length
                                                            ]
                                                        }
                                                    />
                                                )
                                            )}
                                        </Pie>

                                        <Tooltip />
                                        <Legend />
                                    </PieChart>
                                </ResponsiveContainer>
                            ) : (
                                <p className="analytics-no-data">
                                    No meeting data available.
                                </p>
                            )}
                        </div>
                    </div>

                </div>

                {/* Task chart */}
                <div className="analytics-chart-card analytics-task-chart-card">
                    <div className="analytics-chart-heading">
                        <div>
                            <h3>Action Item Distribution</h3>
                            <p>Task status breakdown</p>
                        </div>
                        <ListChecks size={21} />
                    </div>

                    <div className="analytics-task-chart">
                        {taskStatusData.length > 0 ? (
                            <ResponsiveContainer
                                width="100%"
                                height="100%"
                            >
                                <PieChart>
                                    <Pie
                                        data={taskStatusData}
                                        dataKey="value"
                                        nameKey="name"
                                        cx="50%"
                                        cy="50%"
                                        outerRadius={95}
                                        label
                                    >
                                        {taskStatusData.map(
                                            (entry, index) => (
                                                <Cell
                                                    key={entry.name}
                                                    fill={[
                                                        "#20a779",
                                                        "#f2a541",
                                                        "#6c63ff"
                                                    ][index]}
                                                />
                                            )
                                        )}
                                    </Pie>

                                    <Tooltip />
                                    <Legend />
                                </PieChart>
                            </ResponsiveContainer>
                        ) : (
                            <p className="analytics-no-data">
                                No action items available.
                            </p>
                        )}
                    </div>
                </div>

                {/* Recent meetings */}
                <div className="analytics-recent-card">
                    <div className="analytics-chart-heading">
                        <div>
                            <h3>Recent Meetings</h3>
                            <p>Latest meeting records</p>
                        </div>
                        <FileText size={21} />
                    </div>

                    {recentMeetings.length > 0 ? (
                        <div className="analytics-recent-list">
                            {recentMeetings.map((meeting) => {
                                const status = getMeetingStatus(
                                    meeting.status
                                );

                                const date = getMeetingDate(meeting);
                                const time = getMeetingTime(meeting);

                                return (
                                    <div
                                        className="analytics-recent-item"
                                        key={meeting.id}
                                    >
                                        <div className="analytics-recent-icon">
                                            <CalendarDays size={19} />
                                        </div>

                                        <div className="analytics-recent-details">
                                            <strong>{meeting.title}</strong>
                                            <span>
                                                {date || "Date not specified"}
                                                {time ? ` • ${time}` : ""}
                                            </span>
                                        </div>

                                        <span
                                            className={`analytics-meeting-status ${status.toLowerCase()}`}
                                        >
                                            {status}
                                        </span>
                                    </div>
                                );
                            })}
                        </div>
                    ) : (
                        <p className="analytics-no-data">
                            No meetings have been created yet.
                        </p>
                    )}
                </div>

                {/* Additional summary */}
                <div className="analytics-summary-strip">
                    <div>
                        <FileText size={21} />
                        <span>Generated Summaries</span>
                        <strong>{summaryCount}</strong>
                    </div>

                    <div>
                        <ListChecks size={21} />
                        <span>Total Action Items</span>
                        <strong>{tasks.length}</strong>
                    </div>

                    <div>
                        <Clock size={21} />
                        <span>Processing Meetings</span>
                        <strong>{processingMeetings}</strong>
                    </div>
                </div>

            </div>
        </Layout>
    );
}

export default OrganizerAnalytics;