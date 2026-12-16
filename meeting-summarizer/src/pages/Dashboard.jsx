
import React from "react";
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
    Plus
} from "lucide-react";

import { useAuth } from "../context/AuthContext";
import Layout from "../components/Layout";
import "../css/Dashboard.css";

const dashboardData = {
    admin: {
        title: "Admin Dashboard",
        subtitle: "Monitor and manage your entire MeetMind AI platform.",
        stats: [
            {
                label: "Total Users",
                value: "248",
                change: "+12 this month",
                icon: Users,
                color: "purple"
            },
            {
                label: "Total Meetings",
                value: "1,284",
                change: "+18% this month",
                icon: CalendarDays,
                color: "blue"
            },
            {
                label: "AI Summaries",
                value: "956",
                change: "+24% this month",
                icon: FileText,
                color: "green"
            },
            {
                label: "Storage Used",
                value: "68%",
                change: "Within storage limit",
                icon: Activity,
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
                value: "42",
                change: "+8 this month",
                icon: CalendarDays,
                color: "purple"
            },
            {
                label: "AI Summaries",
                value: "36",
                change: "Ready to review",
                icon: FileText,
                color: "blue"
            },
            {
                label: "Action Items",
                value: "58",
                change: "12 pending",
                icon: ListChecks,
                color: "orange"
            },
            {
                label: "Team Members",
                value: "18",
                change: "Active members",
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
                value: "16",
                change: "4 upcoming",
                icon: CalendarDays,
                color: "purple"
            },
            {
                label: "My Tasks",
                value: "12",
                change: "5 pending",
                icon: ListChecks,
                color: "blue"
            },
            {
                label: "Completed Tasks",
                value: "28",
                change: "Great progress",
                icon: CheckCircle,
                color: "green"
            },
            {
                label: "Meeting Summaries",
                value: "14",
                change: "Available to view",
                icon: FileText,
                color: "orange"
            }
        ]
    }
};

const recentMeetings = [
    {
        title: "Weekly Team Meeting",
        date: "Dec 14, 2026",
        time: "10:00 AM",
        status: "Completed",
        type: "Audio Recording"
    },
    {
        title: "Project Planning Discussion",
        date: "Dec 13, 2026",
        time: "02:30 PM",
        status: "Processing",
        type: "Video Recording"
    },
    {
        title: "Marketing Strategy Meeting",
        date: "Dec 12, 2026",
        time: "11:00 AM",
        status: "Completed",
        type: "Audio Recording"
    },
    {
        title: "Product Review Meeting",
        date: "Dec 11, 2026",
        time: "04:00 PM",
        status: "Completed",
        type: "Video Recording"
    }
];

const tasks = [
    {
        title: "Prepare project documentation",
        meeting: "Weekly Team Meeting",
        due: "Today",
        status: "Pending"
    },
    {
        title: "Review meeting summary",
        meeting: "Project Planning Discussion",
        due: "Tomorrow",
        status: "In Progress"
    },
    {
        title: "Share action items with team",
        meeting: "Marketing Strategy Meeting",
        due: "Dec 17",
        status: "Completed"
    }
];

function Dashboard({ role }) {
    const { user } = useAuth();

    const currentRole = role || user?.role || "member";
    const data = dashboardData[currentRole] || dashboardData.member;

    const firstName = user?.name
        ? user.name.split(" ")[0]
        : "User";

    return (
        <Layout userRole={currentRole}>

            <div className="dashboard-page">

                {/* PAGE HEADER */}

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
                        <button className="dashboard-primary-btn">
                            <Plus size={18} />
                            Create Meeting
                        </button>
                    )}

                </div>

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

                                <h2>{stat.value}</h2>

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

                            <button className="dashboard-view-btn">
                                View All
                            </button>
                        </div>

                        <div className="dashboard-meeting-list">

                            {recentMeetings.map((meeting, index) => (
                                <div
                                    className="dashboard-meeting-item"
                                    key={index}
                                >

                                    <div className="meeting-type-icon">
                                        {meeting.type === "Audio Recording"
                                            ? <Mic size={20} />
                                            : <Video size={20} />
                                        }
                                    </div>

                                    <div className="meeting-info">
                                        <h4>{meeting.title}</h4>

                                        <p>
                                            <CalendarDays size={13} />
                                            {meeting.date}
                                            <Clock size={13} />
                                            {meeting.time}
                                        </p>
                                    </div>

                                    <span
                                        className={`meeting-status ${
                                            meeting.status === "Completed"
                                                ? "completed"
                                                : "processing"
                                        }`}
                                    >
                                        {meeting.status}
                                    </span>

                                </div>
                            ))}

                        </div>

                    </div>

                    {/* TASKS */}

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

                            {tasks.map((task, index) => (
                                <div className="dashboard-task-item" key={index}>

                                    <div className="task-check-icon">
                                        {task.status === "Completed"
                                            ? <CheckCircle size={19} />
                                            : <CircleAlert size={19} />
                                        }
                                    </div>

                                    <div className="task-info">
                                        <h4>{task.title}</h4>
                                        <p>{task.meeting}</p>

                                        <div className="task-bottom">
                                            <span>Due: {task.due}</span>

                                            <span
                                                className={`task-status ${
                                                    task.status
                                                        .toLowerCase()
                                                        .replace(" ", "-")
                                                }`}
                                            >
                                                {task.status}
                                            </span>
                                        </div>
                                    </div>

                                </div>
                            ))}

                        </div>

                    </div>

                </div>

                {/* BOTTOM SECTION */}

                <div className="dashboard-bottom-grid">

                    <div className="dashboard-panel activity-panel">

                        <div className="dashboard-panel-header">
                            <div>
                                <h3>Recent Activity</h3>
                                <p>Latest updates from your workspace</p>
                            </div>

                            <Activity size={21} />
                        </div>

                        <div className="activity-item">
                            <span className="activity-dot purple-dot"></span>
                            <div>
                                <h4>Meeting summary generated</h4>
                                <p>Weekly Team Meeting · 10 minutes ago</p>
                            </div>
                        </div>

                        <div className="activity-item">
                            <span className="activity-dot green-dot"></span>
                            <div>
                                <h4>Action item completed</h4>
                                <p>Project documentation · 1 hour ago</p>
                            </div>
                        </div>

                        <div className="activity-item">
                            <span className="activity-dot blue-dot"></span>
                            <div>
                                <h4>New meeting uploaded</h4>
                                <p>Project Planning Discussion · Yesterday</p>
                            </div>
                        </div>

                    </div>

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
