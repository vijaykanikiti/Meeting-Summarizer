
import React, { useEffect, useState } from "react";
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

const COLORS = ["#6c63ff", "#20a779", "#f2a541", "#e65b68"];

function OrganizerAnalytics() {
    const [meetings, setMeetings] = useState([]);
    const [tasks, setTasks] = useState([]);
    const [summaries, setSummaries] = useState({});

    useEffect(() => {
        const loadData = () => {
            setMeetings(
                JSON.parse(localStorage.getItem("meetmind-meetings") || "[]")
            );

            setTasks(
                JSON.parse(localStorage.getItem("meetmind-action-items") || "[]")
            );

            setSummaries(
                JSON.parse(localStorage.getItem("meetmind-summaries") || "{}")
            );
        };

        loadData();

        window.addEventListener("storage", loadData);

        return () => window.removeEventListener("storage", loadData);
    }, []);

    const totalMeetings = meetings.length;

    const completedMeetings = meetings.filter(
        (meeting) => meeting.status === "Completed"
    ).length;

    const scheduledMeetings = meetings.filter(
        (meeting) => meeting.status === "Scheduled"
    ).length;

    const processingMeetings = meetings.filter(
        (meeting) => meeting.status === "Processing"
    ).length;

    const totalParticipants = meetings.reduce(
        (total, meeting) => total + Number(meeting.participants || 0),
        0
    );

    const completedTasks = tasks.filter(
        (task) => task.status === "Completed"
    ).length;

    const pendingTasks = tasks.filter(
        (task) => task.status === "Pending"
    ).length;

    const inProgressTasks = tasks.filter(
        (task) => task.status === "In Progress"
    ).length;

    const taskCompletionRate = tasks.length
        ? Math.round((completedTasks / tasks.length) * 100)
        : 0;

    const meetingStatusData = [
        { name: "Completed", value: completedMeetings },
        { name: "Scheduled", value: scheduledMeetings },
        { name: "Processing", value: processingMeetings },
        {
            name: "Other",
            value: meetings.filter(
                (meeting) =>
                    !["Completed", "Scheduled", "Processing"].includes(meeting.status)
            ).length
        }
    ].filter((item) => item.value > 0);

    const taskStatusData = [
        { name: "Completed", value: completedTasks },
        { name: "In Progress", value: inProgressTasks },
        { name: "Pending", value: pendingTasks }
    ].filter((item) => item.value > 0);

    const monthlyData = (() => {
        const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun",
            "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

        const data = months.map((month) => ({
            month,
            meetings: 0
        }));

        meetings.forEach((meeting) => {
            if (!meeting.date) return;

            const date = new Date(meeting.date + "T00:00:00");

            if (!Number.isNaN(date.getTime())) {
                data[date.getMonth()].meetings += 1;
            }
        });

        return data;
    })();

    const recentMeetings = [...meetings]
        .sort((a, b) => Number(b.id) - Number(a.id))
        .slice(0, 5);

    const summaryCount = Object.keys(summaries).length;

    return (
        <Layout userRole="organizer">
            <div className="organizer-analytics">

                <div className="analytics-heading">
                    <div>
                        <h1>Organizer Analytics</h1>
                        <p>Monitor your meeting performance and team productivity.</p>
                    </div>

                    <div className="analytics-heading-icon">
                        <BarChart3 size={25} />
                    </div>
                </div>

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
                                style={{ width: `${taskCompletionRate}%` }}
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
                                <p>Meetings by month</p>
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
                                        tick={{ fill: "var(--text-secondary)", fontSize: 11 }}
                                        axisLine={false}
                                        tickLine={false}
                                    />
                                    <YAxis
                                        allowDecimals={false}
                                        tick={{ fill: "var(--text-secondary)", fontSize: 11 }}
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
                                <ResponsiveContainer width="100%" height="100%">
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
                                            {meetingStatusData.map((entry, index) => (
                                                <Cell
                                                    key={entry.name}
                                                    fill={COLORS[index % COLORS.length]}
                                                />
                                            ))}
                                        </Pie>
                                        <Tooltip />
                                        <Legend />
                                    </PieChart>
                                </ResponsiveContainer>
                            ) : (
                                <p className="analytics-no-data">No meeting data available.</p>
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
                            <ResponsiveContainer width="100%" height="100%">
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
                                        {taskStatusData.map((entry, index) => (
                                            <Cell
                                                key={entry.name}
                                                fill={["#20a779", "#f2a541", "#6c63ff"][index]}
                                            />
                                        ))}
                                    </Pie>
                                    <Tooltip />
                                    <Legend />
                                </PieChart>
                            </ResponsiveContainer>
                        ) : (
                            <p className="analytics-no-data">No action items available.</p>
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
                            {recentMeetings.map((meeting) => (
                                <div className="analytics-recent-item" key={meeting.id}>
                                    <div className="analytics-recent-icon">
                                        <CalendarDays size={19} />
                                    </div>

                                    <div className="analytics-recent-details">
                                        <strong>{meeting.title}</strong>
                                        <span>
                                            {meeting.date} • {meeting.time}
                                        </span>
                                    </div>

                                    <span className={`analytics-meeting-status ${meeting.status?.toLowerCase()}`}>
                                        {meeting.status}
                                    </span>
                                </div>
                            ))}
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