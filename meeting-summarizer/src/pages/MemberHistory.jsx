
import React, { useEffect, useMemo, useState } from "react";
import {
    History,
    Search,
    CalendarDays,
    Clock,
    Users,
    Video,
    Headphones,
    Eye,
    X,
    CheckCircle,
    FileText,
    Filter
} from "lucide-react";

import Layout from "../components/Layout";
import { getAllMeetings } from "../api/meetingApi";
import "../css/MemberHistory.css";

function MemberHistory() {
    const [meetings, setMeetings] = useState([]);
    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("All");
    const [selectedMeeting, setSelectedMeeting] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    // Convert different API response formats into an array
    const getArray = (response) => {
        if (Array.isArray(response)) return response;
        if (Array.isArray(response?.data)) return response.data;
        if (Array.isArray(response?.content)) return response.content;
        if (Array.isArray(response?.data?.content)) {
            return response.data.content;
        }
        return [];
    };

    // Convert backend status into frontend status
    const normalizeStatus = (status) => {
        const value = String(status || "").toUpperCase();

        switch (value) {
            case "COMPLETED":
                return "Completed";
            case "CANCELLED":
                return "Cancelled";
            case "PROCESSING":
            case "IN_PROGRESS":
                return "Processing";
            case "SCHEDULED":
                return "Scheduled";
            default:
                return status || "Unknown";
        }
    };

    // Load meetings from Spring Boot backend
    useEffect(() => {
        const fetchMeetings = async () => {
            try {
                setLoading(true);
                setError("");

                const response = await getAllMeetings();
                const meetingList = getArray(response);

                const formattedMeetings = meetingList.map((meeting) => {
                    const participants = Array.isArray(meeting.participants)
                        ? meeting.participants
                        : [];

                    const description = meeting.description || "";

                    // Extract agenda from description if it was saved there
                    let agenda = meeting.agenda || [];

                    if (
                        (!agenda || agenda.length === 0) &&
                        description.includes("Agenda:")
                    ) {
                        const agendaText = description
                            .split("Agenda:")
                            .slice(1)
                            .join("Agenda:");

                        agenda = agendaText
                            .split("\n")
                            .map(item => item.trim())
                            .filter(Boolean);
                    }

                    return {
                        ...meeting,
                        id: meeting.id,
                        title: meeting.title || "Untitled Meeting",
                        date: meeting.meetingDate || meeting.date || "",
                        time: meeting.meetingTime || meeting.time || "",
                        type: meeting.meetingType || meeting.type || "Audio",
                        description,
                        agenda,
                        participants: participants.length,
                        participantNames: participants.map(item =>
                            typeof item === "string"
                                ? item
                                : item?.name || item?.fullName || "Participant"
                        ),
                        status: normalizeStatus(meeting.status)
                    };
                });

                setMeetings(formattedMeetings);
            } catch (err) {
                console.error("Failed to load meeting history:", err);
                setError(
                    err.response?.data?.message ||
                    "Unable to load meeting history. Please check your backend connection."
                );
            } finally {
                setLoading(false);
            }
        };

        fetchMeetings();
    }, []);

    // Identify past meetings
    const historyMeetings = useMemo(() => {
        const now = new Date();

        return meetings.filter(meeting => {
            const meetingDate = meeting.date
                ? new Date(`${meeting.date}T${meeting.time || "00:00"}`)
                : null;

            const isPast =
                meeting.status === "Completed" ||
                meeting.status === "Cancelled" ||
                (
                    meetingDate &&
                    !Number.isNaN(meetingDate.getTime()) &&
                    meetingDate < now
                );

            return isPast;
        });
    }, [meetings]);

    // Search and status filtering
    const filteredMeetings = useMemo(() => {
        return historyMeetings.filter(meeting => {
            const searchText = search.toLowerCase();

            const matchesSearch =
                (meeting.title || "").toLowerCase().includes(searchText) ||
                (meeting.description || "").toLowerCase().includes(searchText);

            const matchesStatus =
                statusFilter === "All" ||
                meeting.status === statusFilter;

            return matchesSearch && matchesStatus;
        });
    }, [historyMeetings, search, statusFilter]);

    const completedCount = historyMeetings.filter(
        meeting => meeting.status === "Completed"
    ).length;

    const participantCount = historyMeetings.reduce(
        (total, meeting) => total + Number(meeting.participants || 0),
        0
    );

    const getMeetingTypeIcon = type => {
        return String(type || "").toLowerCase() === "video"
            ? <Video size={17} />
            : <Headphones size={17} />;
    };

    const formatDate = date => {
        if (!date) return "Date unavailable";

        const parsedDate = new Date(date);

        if (Number.isNaN(parsedDate.getTime())) return date;

        return parsedDate.toLocaleDateString("en-IN", {
            day: "numeric",
            month: "short",
            year: "numeric"
        });
    };

    const getStatusClass = status => {
        return String(status || "unknown")
            .toLowerCase()
            .replace(/\s+/g, "-");
    };

    const getMeetingAgenda = meeting => {
        if (Array.isArray(meeting.agenda)) {
            return meeting.agenda;
        }

        if (typeof meeting.agenda === "string" && meeting.agenda.trim()) {
            return meeting.agenda
                .split("\n")
                .map(item => item.trim())
                .filter(Boolean);
        }

        return [];
    };

    return (
        <Layout userRole="member">
            <div className="member-history-page">

                {/* Header */}
                <div className="member-history-header">
                    <div>
                        <span className="member-history-eyebrow">
                            <History size={15} /> MEETING RECORDS
                        </span>

                        <h1>Meeting History</h1>

                        <p>
                            Review your previous meetings and revisit important discussions.
                        </p>
                    </div>
                </div>

                {/* Statistics */}
                <div className="member-history-stats">

                    <div className="member-history-stat-card">
                        <div className="member-history-stat-icon purple">
                            <History size={22} />
                        </div>
                        <div>
                            <h3>{historyMeetings.length}</h3>
                            <p>Total Past Meetings</p>
                        </div>
                    </div>

                    <div className="member-history-stat-card">
                        <div className="member-history-stat-icon green">
                            <CheckCircle size={22} />
                        </div>
                        <div>
                            <h3>{completedCount}</h3>
                            <p>Completed Meetings</p>
                        </div>
                    </div>

                    <div className="member-history-stat-card">
                        <div className="member-history-stat-icon blue">
                            <Users size={22} />
                        </div>
                        <div>
                            <h3>{participantCount}</h3>
                            <p>Total Participants</p>
                        </div>
                    </div>

                </div>

                {/* Search and Filters */}
                <div className="member-history-toolbar">

                    <div className="member-history-search">
                        <Search size={19} />
                        <input
                            type="text"
                            placeholder="Search meeting history..."
                            value={search}
                            onChange={e => setSearch(e.target.value)}
                        />
                    </div>

                    <div className="member-history-filter">
                        <Filter size={17} />
                        <select
                            value={statusFilter}
                            onChange={e => setStatusFilter(e.target.value)}
                        >
                            <option value="All">All Status</option>
                            <option value="Completed">Completed</option>
                            <option value="Cancelled">Cancelled</option>
                            <option value="Processing">Processing</option>
                            <option value="Scheduled">Scheduled</option>
                        </select>
                    </div>

                </div>

                {/* Meeting List */}
                <div className="member-history-list-heading">
                    <div>
                        <h2>Previous Meetings</h2>
                        <p>{filteredMeetings.length} records found</p>
                    </div>
                </div>

                {loading ? (
                    <div className="member-history-empty">
                        <p>Loading meeting history...</p>
                    </div>
                ) : error ? (
                    <div className="member-history-empty">
                        <h3>Unable to load meetings</h3>
                        <p>{error}</p>
                    </div>
                ) : filteredMeetings.length === 0 ? (

                    <div className="member-history-empty">
                        <div className="member-history-empty-icon">
                            <History size={32} />
                        </div>

                        <h3>No meeting history found</h3>

                        <p>
                            Previous meeting records will appear here once meetings are completed.
                        </p>
                    </div>

                ) : (

                    <div className="member-history-table-wrapper">

                        <table className="member-history-table">
                            <thead>
                                <tr>
                                    <th>Meeting</th>
                                    <th>Date & Time</th>
                                    <th>Type</th>
                                    <th>Participants</th>
                                    <th>Status</th>
                                    <th>Action</th>
                                </tr>
                            </thead>

                            <tbody>
                                {filteredMeetings.map(meeting => (

                                    <tr key={meeting.id}>

                                        <td>
                                            <div className="member-history-meeting-cell">
                                                <div className="member-history-meeting-icon">
                                                    <FileText size={19} />
                                                </div>

                                                <div>
                                                    <strong>{meeting.title}</strong>
                                                    <p>
                                                        {meeting.description || "No description"}
                                                    </p>
                                                </div>
                                            </div>
                                        </td>

                                        <td>
                                            <div className="member-history-date">
                                                <CalendarDays size={15} />
                                                {formatDate(meeting.date)}
                                            </div>

                                            <div className="member-history-time">
                                                <Clock size={14} />
                                                {meeting.time || "Time unavailable"}
                                            </div>
                                        </td>

                                        <td>
                                            <span className="member-history-type">
                                                {getMeetingTypeIcon(meeting.type)}
                                                {meeting.type || "Audio"}
                                            </span>
                                        </td>

                                        <td>
                                            <span className="member-history-participants">
                                                <Users size={15} />
                                                {meeting.participants || 0}
                                            </span>
                                        </td>

                                        <td>
                                            <span className={`member-history-status ${getStatusClass(meeting.status)}`}>
                                                {meeting.status || "Unknown"}
                                            </span>
                                        </td>

                                        <td>
                                            <button
                                                className="member-history-view-btn"
                                                onClick={() => setSelectedMeeting(meeting)}
                                                title="View meeting details"
                                            >
                                                <Eye size={17} />
                                            </button>
                                        </td>

                                    </tr>

                                ))}
                            </tbody>
                        </table>

                    </div>

                )}

                {/* Meeting Details Modal */}
                {selectedMeeting && (

                    <div
                        className="member-history-modal-overlay"
                        onClick={() => setSelectedMeeting(null)}
                    >
                        <div
                            className="member-history-modal"
                            onClick={e => e.stopPropagation()}
                        >

                            <div className="member-history-modal-header">
                                <div>
                                    <span className="member-history-eyebrow">
                                        MEETING DETAILS
                                    </span>

                                    <h2>{selectedMeeting.title}</h2>

                                    <p>{formatDate(selectedMeeting.date)}</p>
                                </div>

                                <button
                                    className="member-history-modal-close"
                                    onClick={() => setSelectedMeeting(null)}
                                >
                                    <X size={21} />
                                </button>
                            </div>

                            <div className="member-history-modal-body">

                                <div className="member-history-detail-grid">

                                    <div className="member-history-detail-item">
                                        <CalendarDays size={18} />
                                        <div>
                                            <span>Date</span>
                                            <strong>{formatDate(selectedMeeting.date)}</strong>
                                        </div>
                                    </div>

                                    <div className="member-history-detail-item">
                                        <Clock size={18} />
                                        <div>
                                            <span>Time</span>
                                            <strong>{selectedMeeting.time || "Not available"}</strong>
                                        </div>
                                    </div>

                                    <div className="member-history-detail-item">
                                        {getMeetingTypeIcon(selectedMeeting.type)}
                                        <div>
                                            <span>Meeting Type</span>
                                            <strong>{selectedMeeting.type || "Audio"}</strong>
                                        </div>
                                    </div>

                                    <div className="member-history-detail-item">
                                        <Users size={18} />
                                        <div>
                                            <span>Participants</span>
                                            <strong>{selectedMeeting.participants || 0}</strong>
                                        </div>
                                    </div>

                                </div>

                                <section className="member-history-detail-section">
                                    <h3>Meeting Description</h3>
                                    <p>
                                        {selectedMeeting.description || "No description available."}
                                    </p>
                                </section>

                                <section className="member-history-detail-section">
                                    <h3>Meeting Agenda</h3>

                                    {getMeetingAgenda(selectedMeeting).length > 0 ? (
                                        <ul>
                                            {getMeetingAgenda(selectedMeeting).map(
                                                (item, index) => (
                                                    <li key={index}>{item}</li>
                                                )
                                            )}
                                        </ul>
                                    ) : (
                                        <p>No agenda available.</p>
                                    )}
                                </section>

                                <section className="member-history-detail-section">
                                    <h3>Participants</h3>

                                    {selectedMeeting.participantNames?.length ? (
                                        <div className="member-history-participant-list">
                                            {selectedMeeting.participantNames.map(
                                                (name, index) => (
                                                    <span key={index}>
                                                        <Users size={14} />
                                                        {name}
                                                    </span>
                                                )
                                            )}
                                        </div>
                                    ) : (
                                        <p>Participant names are not available.</p>
                                    )}
                                </section>

                                <section className="member-history-detail-section">
                                    <h3>Meeting Status</h3>

                                    <span className={`member-history-status ${getStatusClass(selectedMeeting.status)}`}>
                                        {selectedMeeting.status || "Unknown"}
                                    </span>
                                </section>

                            </div>

                            <div className="member-history-modal-footer">
                                <button onClick={() => setSelectedMeeting(null)}>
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

export default MemberHistory;
