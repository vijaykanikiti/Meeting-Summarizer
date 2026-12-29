
import React, { useEffect, useMemo, useState } from "react";
import {
    CalendarDays,
    Search,
    Video,
    Mic,
    Users,
    CheckCircle,
    Clock,
    LoaderCircle,
    Trash2,
    Eye,
    X,
    Filter,
    FileText,
    MapPin
} from "lucide-react";

import Layout from "../components/Layout";
import { getAllMeetings, deleteMeeting } from "../api/meetingApi";
import "../css/AdminMeetings.css";

const getArray = (response) => {
    if (Array.isArray(response)) return response;
    if (Array.isArray(response?.data)) return response.data;
    if (Array.isArray(response?.content)) return response.content;
    if (Array.isArray(response?.data?.content)) return response.data.content;
    return [];
};

const normalizeStatus = (status) => {
    const value = String(status || "SCHEDULED")
        .toUpperCase()
        .replaceAll(" ", "_");

    const statusMap = {
        SCHEDULED: "Scheduled",
        COMPLETED: "Completed",
        CANCELLED: "Cancelled",
        PROCESSING: "Processing",
        IN_PROGRESS: "Processing",
        PENDING: "Scheduled"
    };

    return statusMap[value] || value.replaceAll("_", " ");
};

const normalizeMeeting = (meeting) => {
    const participants = Array.isArray(meeting.participants)
        ? meeting.participants
        : [];

    const description = meeting.description || "";
    const agendaMatch = description.match(/Agenda:\s*([\s\S]*)/i);

    return {
        ...meeting,
        date: meeting.meetingDate || meeting.date || "",
        time: meeting.meetingTime || meeting.time || "",
        type: meeting.meetingType || meeting.type || "Audio",
        status: normalizeStatus(meeting.status),
        participants,
        participantCount: participants.length,
        participantNames: participants,
        agenda: meeting.agenda || (agendaMatch ? agendaMatch[1].trim() : ""),
        description: agendaMatch
            ? description.replace(agendaMatch[0], "").trim()
            : description
    };
};

function AdminMeetings() {
    const [meetings, setMeetings] = useState([]);
    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("All");
    const [typeFilter, setTypeFilter] = useState("All");
    const [selectedMeeting, setSelectedMeeting] = useState(null);

    const [loading, setLoading] = useState(true);
    const [deletingId, setDeletingId] = useState(null);
    const [error, setError] = useState("");

    // Fetch meetings from Spring Boot
    const loadMeetings = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await getAllMeetings();
            const meetingList = getArray(response);

            setMeetings(meetingList.map(normalizeMeeting));
        } catch (err) {
            console.error("Failed to load meetings:", err);
            setError(
                err.response?.data?.message ||
                "Unable to load meetings. Check your backend connection."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadMeetings();
    }, []);

    // Search and filters
    const filteredMeetings = useMemo(() => {
        return meetings.filter((meeting) => {
            const searchText = search.toLowerCase();

            const matchesSearch =
                (meeting.title || "").toLowerCase().includes(searchText) ||
                (meeting.description || "").toLowerCase().includes(searchText) ||
                (meeting.agenda || "").toLowerCase().includes(searchText);

            const matchesStatus =
                statusFilter === "All" ||
                meeting.status === statusFilter;

            const matchesType =
                typeFilter === "All" ||
                meeting.type.toLowerCase() === typeFilter.toLowerCase();

            return matchesSearch && matchesStatus && matchesType;
        });
    }, [meetings, search, statusFilter, typeFilter]);

    // Statistics
    const completedCount = meetings.filter(
        meeting => meeting.status === "Completed"
    ).length;

    const scheduledCount = meetings.filter(
        meeting => meeting.status === "Scheduled"
    ).length;

    const processingCount = meetings.filter(
        meeting => meeting.status === "Processing"
    ).length;

    const totalParticipants = meetings.reduce(
        (total, meeting) =>
            total + meeting.participantCount,
        0
    );

    // Delete meeting from backend
    const handleDelete = async (meeting) => {
        const confirmed = window.confirm(
            `Are you sure you want to delete "${meeting.title}"?`
        );

        if (!confirmed) return;

        try {
            setDeletingId(meeting.id);
            setError("");

            await deleteMeeting(meeting.id);

            setMeetings(previous =>
                previous.filter(
                    item => String(item.id) !== String(meeting.id)
                )
            );

            if (
                selectedMeeting &&
                String(selectedMeeting.id) === String(meeting.id)
            ) {
                setSelectedMeeting(null);
            }
        } catch (err) {
            console.error("Meeting deletion failed:", err);

            setError(
                err.response?.data?.message ||
                "Failed to delete meeting. Please try again."
            );
        } finally {
            setDeletingId(null);
        }
    };

    const formatDate = (date) => {
        if (!date) return "—";

        const parsedDate = new Date(`${date}T00:00:00`);

        if (Number.isNaN(parsedDate.getTime())) return date;

        return parsedDate.toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric"
        });
    };

    const getStatusClass = (status) => {
        return (status || "Scheduled")
            .toLowerCase()
            .replace(/\s+/g, "-");
    };

    const stats = [
        {
            label: "Total Meetings",
            value: meetings.length,
            icon: CalendarDays,
            color: "purple"
        },
        {
            label: "Completed",
            value: completedCount,
            icon: CheckCircle,
            color: "green"
        },
        {
            label: "Scheduled",
            value: scheduledCount,
            icon: Clock,
            color: "blue"
        },
        {
            label: "Processing",
            value: processingCount,
            icon: LoaderCircle,
            color: "orange"
        }
    ];

    return (
        <Layout userRole="admin">
            <div className="admin-meetings-page">

                {/* Header */}
                <div className="admin-meetings-header">
                    <div>
                        <span className="admin-meetings-eyebrow">
                            <CalendarDays size={15} />
                            PLATFORM MANAGEMENT
                        </span>

                        <h1>Meeting Management</h1>

                        <p>
                            Monitor, review and manage all platform meetings.
                        </p>
                    </div>

                    <div className="admin-participant-total">
                        <Users size={18} />
                        <div>
                            <strong>{totalParticipants}</strong>
                            <span>Total Participants</span>
                        </div>
                    </div>
                </div>

                {/* Statistics */}
                <div className="admin-meeting-stats">
                    {stats.map((stat) => {
                        const Icon = stat.icon;

                        return (
                            <div
                                className="admin-meeting-stat-card"
                                key={stat.label}
                            >
                                <div className={`admin-meeting-stat-icon ${stat.color}`}>
                                    <Icon size={22} />
                                </div>

                                <div>
                                    <p>{stat.label}</p>
                                    <h2>{loading ? "..." : stat.value}</h2>
                                </div>
                            </div>
                        );
                    })}
                </div>

                {/* Main Panel */}
                <div className="admin-meetings-panel">

                    <div className="admin-meetings-panel-heading">
                        <div>
                            <h2>All Platform Meetings</h2>
                            <p>
                                Showing {filteredMeetings.length} of {meetings.length} meetings
                            </p>
                        </div>
                    </div>

                    {/* Search and Filters */}
                    <div className="admin-meetings-toolbar">

                        <div className="admin-meetings-search">
                            <Search size={18} />

                            <input
                                type="text"
                                placeholder="Search meeting title or description..."
                                value={search}
                                onChange={(event) =>
                                    setSearch(event.target.value)
                                }
                            />
                        </div>

                        <div className="admin-meetings-filter">
                            <Filter size={16} />

                            <select
                                value={statusFilter}
                                onChange={(event) =>
                                    setStatusFilter(event.target.value)
                                }
                            >
                                <option value="All">All Status</option>
                                <option value="Scheduled">Scheduled</option>
                                <option value="Completed">Completed</option>
                                <option value="Processing">Processing</option>
                                <option value="Cancelled">Cancelled</option>
                            </select>
                        </div>

                        <select
                            className="admin-meetings-type-filter"
                            value={typeFilter}
                            onChange={(event) =>
                                setTypeFilter(event.target.value)
                            }
                        >
                            <option value="All">All Types</option>
                            <option value="Audio">Audio</option>
                            <option value="Video">Video</option>
                        </select>
                    </div>

                    {/* API Error */}
                    {error && (
                        <div className="dashboard-error">
                            {error}
                        </div>
                    )}

                    {/* Meetings Table */}
                    <div className="admin-meetings-table-wrapper">
                        <table className="admin-meetings-table">
                            <thead>
                                <tr>
                                    <th>Meeting</th>
                                    <th>Date & Time</th>
                                    <th>Type</th>
                                    <th>Participants</th>
                                    <th>Status</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>

                            <tbody>
                                {loading ? (
                                    <tr>
                                        <td colSpan="6">
                                            <div className="admin-meetings-empty">
                                                <LoaderCircle size={32} />
                                                <h3>Loading meetings...</h3>
                                            </div>
                                        </td>
                                    </tr>
                                ) : filteredMeetings.length > 0 ? (
                                    filteredMeetings.map((meeting) => (
                                        <tr key={meeting.id}>
                                            <td>
                                                <div className="admin-meeting-name">
                                                    <strong>{meeting.title}</strong>
                                                    <small>
                                                        {meeting.description || "No description"}
                                                    </small>
                                                </div>
                                            </td>

                                            <td>
                                                <div className="admin-meeting-date">
                                                    <strong>
                                                        {formatDate(meeting.date)}
                                                    </strong>
                                                    <small>
                                                        {meeting.time || "—"}
                                                    </small>
                                                </div>
                                            </td>

                                            <td>
                                                <span className="admin-meeting-type">
                                                    {meeting.type.toLowerCase() === "video" ? (
                                                        <Video size={15} />
                                                    ) : (
                                                        <Mic size={15} />
                                                    )}
                                                    {meeting.type}
                                                </span>
                                            </td>

                                            <td>
                                                <span className="admin-meeting-participants">
                                                    <Users size={15} />
                                                    {meeting.participantCount}
                                                </span>
                                            </td>

                                            <td>
                                                <span
                                                    className={`admin-meeting-status ${getStatusClass(meeting.status)}`}
                                                >
                                                    {meeting.status}
                                                </span>
                                            </td>

                                            <td>
                                                <div className="admin-meeting-actions">
                                                    <button
                                                        type="button"
                                                        title="View details"
                                                        className="admin-meeting-view-btn"
                                                        onClick={() =>
                                                            setSelectedMeeting(meeting)
                                                        }
                                                    >
                                                        <Eye size={16} />
                                                    </button>

                                                    <button
                                                        type="button"
                                                        title="Delete meeting"
                                                        className="admin-meeting-delete-btn"
                                                        disabled={deletingId === meeting.id}
                                                        onClick={() =>
                                                            handleDelete(meeting)
                                                        }
                                                    >
                                                        {deletingId === meeting.id
                                                            ? <LoaderCircle size={16} />
                                                            : <Trash2 size={16} />
                                                        }
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td colSpan="6">
                                            <div className="admin-meetings-empty">
                                                <CalendarDays size={38} />
                                                <h3>No meetings found</h3>
                                                <p>
                                                    Try another search or change
                                                    your filters.
                                                </p>
                                            </div>
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* Meeting Details Modal */}
                {selectedMeeting && (
                    <div
                        className="admin-meeting-modal-overlay"
                        onClick={() => setSelectedMeeting(null)}
                    >
                        <div
                            className="admin-meeting-modal"
                            onClick={(event) => event.stopPropagation()}
                        >
                            <div className="admin-meeting-modal-header">
                                <div>
                                    <span>MEETING DETAILS</span>
                                    <h2>{selectedMeeting.title}</h2>
                                </div>

                                <button
                                    type="button"
                                    onClick={() => setSelectedMeeting(null)}
                                    aria-label="Close details"
                                >
                                    <X size={20} />
                                </button>
                            </div>

                            <div className="admin-meeting-detail-status">
                                <span
                                    className={`admin-meeting-status ${getStatusClass(selectedMeeting.status)}`}
                                >
                                    {selectedMeeting.status}
                                </span>
                            </div>

                            <div className="admin-meeting-detail-grid">
                                <div className="admin-meeting-detail-item">
                                    <CalendarDays size={19} />
                                    <div>
                                        <span>Date</span>
                                        <strong>
                                            {formatDate(selectedMeeting.date)}
                                        </strong>
                                    </div>
                                </div>

                                <div className="admin-meeting-detail-item">
                                    <Clock size={19} />
                                    <div>
                                        <span>Time</span>
                                        <strong>
                                            {selectedMeeting.time || "—"}
                                        </strong>
                                    </div>
                                </div>

                                <div className="admin-meeting-detail-item">
                                    {selectedMeeting.type.toLowerCase() === "video" ? (
                                        <Video size={19} />
                                    ) : (
                                        <Mic size={19} />
                                    )}
                                    <div>
                                        <span>Meeting Type</span>
                                        <strong>
                                            {selectedMeeting.type}
                                        </strong>
                                    </div>
                                </div>

                                <div className="admin-meeting-detail-item">
                                    <Users size={19} />
                                    <div>
                                        <span>Participants</span>
                                        <strong>
                                            {selectedMeeting.participantCount}
                                        </strong>
                                    </div>
                                </div>
                            </div>

                            <div className="admin-meeting-detail-section">
                                <h3>
                                    <FileText size={17} />
                                    Description
                                </h3>
                                <p>
                                    {selectedMeeting.description ||
                                        "No description provided."}
                                </p>
                            </div>

                            <div className="admin-meeting-detail-section">
                                <h3>
                                    <MapPin size={17} />
                                    Agenda
                                </h3>
                                <p>
                                    {selectedMeeting.agenda ||
                                        "No agenda provided."}
                                </p>
                            </div>

                            <div className="admin-meeting-detail-section">
                                <h3>
                                    <Users size={17} />
                                    Participants
                                </h3>

                                {selectedMeeting.participantNames.length > 0 ? (
                                    <div className="admin-meeting-participant-list">
                                        {selectedMeeting.participantNames.map(
                                            (person, index) => (
                                                <span key={index}>
                                                    {typeof person === "string"
                                                        ? person
                                                        : person?.name || person?.email || "Participant"
                                                    }
                                                </span>
                                            )
                                        )}
                                    </div>
                                ) : (
                                    <p>No participant names available.</p>
                                )}
                            </div>

                            <div className="admin-meeting-modal-footer">
                                <button
                                    type="button"
                                    onClick={() => setSelectedMeeting(null)}
                                >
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

export default AdminMeetings;
