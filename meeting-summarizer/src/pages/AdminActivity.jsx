
import React, { useEffect, useMemo, useState } from "react";
import Layout from "../components/Layout";
import {
    Activity,
    CalendarDays,
    Upload,
    Users,
    ListChecks,
    MessageSquare,
    Search,
    RefreshCw,
    Clock,
    Filter,
    ShieldCheck
} from "lucide-react";
import { getAllActivityLogs } from "../api/adminApi";
import "../css/AdminActivity.css";

const getArray = (response) => {
    if (Array.isArray(response)) return response;
    if (Array.isArray(response?.data)) return response.data;
    if (Array.isArray(response?.content)) return response.content;
    if (Array.isArray(response?.data?.content)) return response.data.content;
    return [];
};

const getActivityType = (log) => {
    const moduleName = String(
        log.module || log.type || log.category || "General"
    ).toLowerCase();

    if (moduleName.includes("meeting")) return "Meeting";
    if (moduleName.includes("recording") || moduleName.includes("upload")) {
        return "Recording";
    }
    if (moduleName.includes("task") || moduleName.includes("action")) {
        return "Task";
    }
    if (moduleName.includes("user") || moduleName.includes("role")) {
        return "User";
    }
    if (moduleName.includes("discussion") || moduleName.includes("comment")) {
        return "Discussion";
    }

    return "General";
};

const getUserName = (log) => {
    return (
        log.userName ||
        log.username ||
        log.user?.name ||
        log.user?.email ||
        (log.userId ? `User #${log.userId}` : "Administrator")
    );
};

function AdminActivity() {
    const [activities, setActivities] = useState([]);
    const [search, setSearch] = useState("");
    const [typeFilter, setTypeFilter] = useState("All");
    const [dateFilter, setDateFilter] = useState("All");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const loadActivities = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await getAllActivityLogs();
            const logs = getArray(response);

            const mappedActivities = logs.map((log, index) => {
                const date =
                    log.createdAt ||
                    log.timestamp ||
                    log.date ||
                    log.updatedAt;

                return {
                    id: log.id ?? `activity-${index}`,
                    type: getActivityType(log),
                    title: log.action || log.title || "Activity recorded",
                    description:
                        log.description || "Application activity was recorded.",
                    user: getUserName(log),
                    date,
                    module: log.module || "General"
                };
            }).filter(activity =>
                activity.date &&
                !Number.isNaN(new Date(activity.date).getTime())
            );

            mappedActivities.sort(
                (a, b) => new Date(b.date) - new Date(a.date)
            );

            setActivities(mappedActivities);
        } catch (err) {
            console.error("Failed to load activity logs:", err);
            setError(
                err.response?.data?.message ||
                "Unable to load activity logs. Please check your backend connection."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadActivities();
    }, []);

    const filteredActivities = useMemo(() => {
        const now = new Date();

        return activities.filter(activity => {
            const query = search.toLowerCase();

            const matchesSearch =
                activity.title.toLowerCase().includes(query) ||
                activity.description.toLowerCase().includes(query) ||
                activity.user.toLowerCase().includes(query) ||
                activity.module.toLowerCase().includes(query);

            const matchesType =
                typeFilter === "All" || activity.type === typeFilter;

            const activityDate = new Date(activity.date);
            const ageInDays =
                (now.getTime() - activityDate.getTime()) /
                (1000 * 60 * 60 * 24);

            let matchesDate = true;

            if (dateFilter === "Today") {
                matchesDate =
                    activityDate.toDateString() === now.toDateString();
            } else if (dateFilter === "7 days") {
                matchesDate = ageInDays >= 0 && ageInDays <= 7;
            } else if (dateFilter === "30 days") {
                matchesDate = ageInDays >= 0 && ageInDays <= 30;
            }

            return matchesSearch && matchesType && matchesDate;
        });
    }, [activities, search, typeFilter, dateFilter]);

    const todayCount = activities.filter(activity =>
        new Date(activity.date).toDateString() === new Date().toDateString()
    ).length;

    const uniqueUsers = new Set(
        activities.map(activity => activity.user)
    ).size;

    const activityTypes = [
        { label: "All", value: "All" },
        { label: "Meetings", value: "Meeting" },
        { label: "Recordings", value: "Recording" },
        { label: "Tasks", value: "Task" },
        { label: "Users", value: "User" },
        { label: "Discussions", value: "Discussion" },
        { label: "General", value: "General" }
    ];

    const getIcon = type => {
        switch (type) {
            case "Meeting":
                return <CalendarDays size={19} />;
            case "Recording":
                return <Upload size={19} />;
            case "Task":
                return <ListChecks size={19} />;
            case "User":
                return <Users size={19} />;
            case "Discussion":
                return <MessageSquare size={19} />;
            default:
                return <Activity size={19} />;
        }
    };

    const formatDate = value => {
        return new Date(value).toLocaleString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit"
        });
    };

    const timeAgo = value => {
        const seconds = Math.floor(
            (Date.now() - new Date(value).getTime()) / 1000
        );

        if (seconds < 60) return "Just now";
        if (seconds < 3600) return `${Math.floor(seconds / 60)} min ago`;
        if (seconds < 86400) return `${Math.floor(seconds / 3600)} hr ago`;
        if (seconds < 604800) return `${Math.floor(seconds / 86400)} days ago`;

        return new Date(value).toLocaleDateString();
    };

    return (
        <Layout userRole="admin">
            <div className="admin-activity-page">

                <div className="activity-page-header">
                    <div>
                        <span className="activity-eyebrow">ADMINISTRATION</span>
                        <h1>Activity Logs</h1>
                        <p>
                            Review recorded application activity and team interactions.
                        </p>
                    </div>

                    <button
                        className="activity-refresh-btn"
                        onClick={loadActivities}
                        disabled={loading}
                    >
                        <RefreshCw size={17} />
                        {loading ? "Loading..." : "Refresh"}
                    </button>
                </div>

                {error && (
                    <div className="activity-note">
                        <ShieldCheck size={18} />
                        <span>{error}</span>
                    </div>
                )}

                {/* Statistics */}
                <div className="activity-stats-grid">
                    <div className="activity-stat-card">
                        <div className="activity-stat-icon purple">
                            <Activity size={22} />
                        </div>
                        <div>
                            <p>Total Activities</p>
                            <h2>{loading ? "..." : activities.length}</h2>
                            <span>Backend activity records</span>
                        </div>
                    </div>

                    <div className="activity-stat-card">
                        <div className="activity-stat-icon green">
                            <Clock size={22} />
                        </div>
                        <div>
                            <p>Today's Activities</p>
                            <h2>{loading ? "..." : todayCount}</h2>
                            <span>Records dated today</span>
                        </div>
                    </div>

                    <div className="activity-stat-card">
                        <div className="activity-stat-icon blue">
                            <Users size={22} />
                        </div>
                        <div>
                            <p>Contributors</p>
                            <h2>{loading ? "..." : uniqueUsers}</h2>
                            <span>Distinct recorded users</span>
                        </div>
                    </div>

                    <div className="activity-stat-card">
                        <div className="activity-stat-icon orange">
                            <ShieldCheck size={22} />
                        </div>
                        <div>
                            <p>Activity Types</p>
                            <h2>
                                {loading
                                    ? "..."
                                    : new Set(activities.map(item => item.type)).size}
                            </h2>
                            <span>Categories represented</span>
                        </div>
                    </div>
                </div>

                {/* Activity list */}
                <div className="activity-content-card">

                    <div className="activity-content-heading">
                        <div>
                            <h3>Recent Activity</h3>
                            <p>Browse activity records from your application.</p>
                        </div>

                        <span className="activity-results-count">
                            {filteredActivities.length} results
                        </span>
                    </div>

                    <div className="activity-filters">
                        <div className="activity-search">
                            <Search size={18} />
                            <input
                                type="text"
                                placeholder="Search activity, description or user..."
                                value={search}
                                onChange={e => setSearch(e.target.value)}
                            />
                        </div>

                        <div className="activity-filter-control">
                            <Filter size={16} />
                            <select
                                value={typeFilter}
                                onChange={e => setTypeFilter(e.target.value)}
                            >
                                {activityTypes.map(type => (
                                    <option key={type.value} value={type.value}>
                                        {type.label}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <select
                            className="activity-date-select"
                            value={dateFilter}
                            onChange={e => setDateFilter(e.target.value)}
                        >
                            <option value="All">All Dates</option>
                            <option value="Today">Today</option>
                            <option value="7 days">Last 7 Days</option>
                            <option value="30 days">Last 30 Days</option>
                        </select>
                    </div>

                    {loading ? (
                        <div className="activity-empty-state">
                            <Activity size={40} />
                            <h3>Loading activity records...</h3>
                        </div>
                    ) : filteredActivities.length > 0 ? (
                        <div className="activity-timeline">
                            {filteredActivities.map(activity => (
                                <div
                                    className="activity-timeline-item"
                                    key={activity.id}
                                >
                                    <div
                                        className={`activity-timeline-icon ${activity.type.toLowerCase()}`}
                                    >
                                        {getIcon(activity.type)}
                                    </div>

                                    <div className="activity-timeline-content">
                                        <div className="activity-title-row">
                                            <h4>{activity.title}</h4>
                                            <span className="activity-time-ago">
                                                {timeAgo(activity.date)}
                                            </span>
                                        </div>

                                        <p>{activity.description}</p>

                                        <div className="activity-meta">
                                            <span className="activity-user">
                                                <Users size={13} />
                                                {activity.user}
                                            </span>

                                            <span className="activity-type-label">
                                                {activity.type}
                                            </span>

                                            <span className="activity-full-date">
                                                {formatDate(activity.date)}
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="activity-empty-state">
                            <Activity size={40} />
                            <h3>No activity records found</h3>
                            <p>
                                Try changing your filters or create activity in another section.
                            </p>
                        </div>
                    )}
                </div>

                <div className="activity-note">
                    <ShieldCheck size={18} />
                    <span>
                        Activity records are loaded directly from the backend
                        Activity Logs API. Only activities saved through the
                        backend logging functionality appear here.
                    </span>
                </div>

            </div>
        </Layout>
    );
}

export default AdminActivity;
