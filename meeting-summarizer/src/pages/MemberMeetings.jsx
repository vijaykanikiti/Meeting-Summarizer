
import React, { useEffect, useMemo, useState } from "react";
import {
    CalendarDays,
    Clock,
    Users,
    Search,
    Eye,
    FileText,
    X,
    Video,
    Headphones
} from "lucide-react";

import Layout from "../components/Layout";
import { getAllMeetings } from "../api/meetingApi";
import "../css/MemberMeetings.css";

function MemberMeetings() {
    const [meetings, setMeetings] = useState([]);
    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("All");
    const [selectedMeeting, setSelectedMeeting] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    // Convert backend meeting data into the format used by this page.
    const normalizeMeeting = (meeting) => {
        const participants = Array.isArray(meeting.participants)
            ? meeting.participants
            : [];

        const description = meeting.description || "";

        // Agenda was saved inside description by CreateMeeting.jsx.
        const agendaMatch = description.match(/Agenda:\s*([\s\S]*)/i);

        const cleanDescription = agendaMatch
            ? description.replace(/Agenda:\s*[\s\S]*/i, "").trim()
            : description;

        const rawStatus = String(meeting.status || "SCHEDULED")
            .toUpperCase()
            .replace(/[\s-]+/g, "_");

        const statusMap = {
            SCHEDULED: "Scheduled",
            COMPLETED: "Completed",
            PROCESSING: "Processing",
            CANCELLED: "Cancelled",
            IN_PROGRESS: "Processing",
            PENDING: "Scheduled"
        };

        return {
            id: meeting.id,
            title: meeting.title || "Untitled Meeting",
            description: cleanDescription,
            agenda: agendaMatch ? agendaMatch[1].trim() : "",
            date: meeting.meetingDate || "",
            time: meeting.meetingTime || "",
            type: meeting.meetingType || meeting.type || "Audio",
            status: statusMap[rawStatus] || meeting.status || "Scheduled",
            participantNames: participants,
            participants: participants.length
        };
    };

    // Fetch meetings from Spring Boot backend.
    const fetchMeetings = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await getAllMeetings();

            const meetingList = Array.isArray(response)
                ? response
                : response?.data || response?.content || [];

            setMeetings(meetingList.map(normalizeMeeting));
        } catch (err) {
            console.error("Error fetching meetings:", err);

            setError(
                err.response?.data?.message ||
                err.response?.data?.error ||
                "Unable to load meetings. Please check your backend connection."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchMeetings();
    }, []);

    const filteredMeetings = useMemo(() => {
        return meetings.filter((meeting) => {
            const matchesSearch =
                meeting.title.toLowerCase().includes(search.toLowerCase()) ||
                meeting.description.toLowerCase().includes(search.toLowerCase());

            const matchesStatus =
                statusFilter === "All" ||
                meeting.status === statusFilter;

            return matchesSearch && matchesStatus;
        });
    }, [meetings, search, statusFilter]);

    const completedCount = meetings.filter(
        (meeting) => meeting.status === "Completed"
    ).length;

    const scheduledCount = meetings.filter(
        (meeting) => meeting.status === "Scheduled"
    ).length;

    const totalParticipants = meetings.reduce(
        (total, meeting) => total + meeting.participants,
        0
    );

    const getStatusClass = (status) => {
        return status?.toLowerCase().replace(/\s+/g, "-") || "unknown";
    };

    const formatDate = (date) => {
        if (!date) return "Date not available";

        const parsedDate = new Date(`${date}T00:00:00`);

        if (Number.isNaN(parsedDate.getTime())) return date;

        return parsedDate.toLocaleDateString("en-IN", {
            day: "numeric",
            month: "short",
            year: "numeric"
        });
    };

    return (
        <Layout userRole="member">
            <div className="member-meetings-page">

                <div className="member-meetings-heading">
                    <div>
                        <h1>My Meetings</h1>
                        <p>View your meeting schedule and meeting information.</p>
                    </div>

                    <div className="member-heading-icon">
                        <CalendarDays size={25} />
                    </div>
                </div>

                {/* Statistics */}
                <div className="member-meeting-stats">
                    <div className="member-meeting-stat">
                        <div className="member-stat-icon purple">
                            <CalendarDays size={22} />
                        </div>
                        <div>
                            <span>Total Meetings</span>
                            <h2>{meetings.length}</h2>
                        </div>
                    </div>

                    <div className="member-meeting-stat">
                        <div className="member-stat-icon green">
                            <FileText size={22} />
                        </div>
                        <div>
                            <span>Completed</span>
                            <h2>{completedCount}</h2>
                        </div>
                    </div>

                    <div className="member-meeting-stat">
                        <div className="member-stat-icon orange">
                            <Clock size={22} />
                        </div>
                        <div>
                            <span>Scheduled</span>
                            <h2>{scheduledCount}</h2>
                        </div>
                    </div>

                    <div className="member-meeting-stat">
                        <div className="member-stat-icon blue">
                            <Users size={22} />
                        </div>
                        <div>
                            <span>Participants</span>
                            <h2>{totalParticipants}</h2>
                        </div>
                    </div>
                </div>

                {/* Meeting list */}
                <div className="member-meetings-card">
                    <div className="member-meetings-toolbar">
                        <div>
                            <h2>Meeting Records</h2>
                            <p>Browse your available meeting information.</p>
                        </div>

                        <div className="member-meetings-filters">
                            <div className="member-meeting-search">
                                <Search size={18} />
                                <input
                                    type="text"
                                    placeholder="Search meetings..."
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                />
                            </div>

                            <select
                                value={statusFilter}
                                onChange={(e) => setStatusFilter(e.target.value)}
                            >
                                <option value="All">All Status</option>
                                <option value="Scheduled">Scheduled</option>
                                <option value="Completed">Completed</option>
                                <option value="Processing">Processing</option>
                                <option value="Cancelled">Cancelled</option>
                            </select>
                        </div>
                    </div>

                    {loading ? (
                        <div className="member-meetings-empty">
                            <p>Loading meetings...</p>
                        </div>
                    ) : error ? (
                        <div className="member-meetings-empty">
                            <h3>Unable to load meetings</h3>
                            <p>{error}</p>
                            <button
                                className="member-view-meeting-btn"
                                onClick={fetchMeetings}
                            >
                                Try Again
                            </button>
                        </div>
                    ) : filteredMeetings.length > 0 ? (
                        <div className="member-meeting-grid">
                            {filteredMeetings.map((meeting) => (
                                <div className="member-meeting-card" key={meeting.id}>
                                    <div className="member-meeting-card-top">
                                        <div className="member-meeting-type-icon">
                                            {meeting.type.toLowerCase() === "video" ? (
                                                <Video size={21} />
                                            ) : (
                                                <Headphones size={21} />
                                            )}
                                        </div>

                                        <span
                                            className={`member-meeting-status ${getStatusClass(meeting.status)}`}
                                        >
                                            {meeting.status}
                                        </span>
                                    </div>

                                    <h3>{meeting.title}</h3>

                                    <p className="member-meeting-description">
                                        {meeting.description ||
                                            "No meeting description available."}
                                    </p>

                                    <div className="member-meeting-meta">
                                        <span>
                                            <CalendarDays size={15} />
                                            {formatDate(meeting.date)}
                                        </span>

                                        <span>
                                            <Clock size={15} />
                                            {meeting.time || "Time not available"}
                                        </span>

                                        <span>
                                            <Users size={15} />
                                            {meeting.participants} Participants
                                        </span>
                                    </div>

                                    <button
                                        className="member-view-meeting-btn"
                                        onClick={() => setSelectedMeeting(meeting)}
                                    >
                                        <Eye size={17} />
                                        View Details
                                    </button>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="member-meetings-empty">
                            <CalendarDays size={42} />
                            <h3>No meetings found</h3>
                            <p>
                                No meetings match your search or selected filter.
                            </p>
                        </div>
                    )}
                </div>

                {/* Meeting Details Modal */}
                {selectedMeeting && (
                    <div
                        className="member-meeting-modal-overlay"
                        onClick={() => setSelectedMeeting(null)}
                    >
                        <div
                            className="member-meeting-modal"
                            onClick={(e) => e.stopPropagation()}
                        >
                            <div className="member-modal-header">
                                <div>
                                    <h2>Meeting Details</h2>
                                    <p>View the complete meeting information.</p>
                                </div>

                                <button
                                    onClick={() => setSelectedMeeting(null)}
                                    aria-label="Close meeting details"
                                >
                                    <X size={21} />
                                </button>
                            </div>

                            <div className="member-modal-title">
                                <h3>{selectedMeeting.title}</h3>

                                <span
                                    className={`member-meeting-status ${getStatusClass(selectedMeeting.status)}`}
                                >
                                    {selectedMeeting.status}
                                </span>
                            </div>

                            <div className="member-modal-info-grid">
                                <div>
                                    <CalendarDays size={19} />
                                    <span>Date</span>
                                    <strong>{formatDate(selectedMeeting.date)}</strong>
                                </div>

                                <div>
                                    <Clock size={19} />
                                    <span>Time</span>
                                    <strong>{selectedMeeting.time || "Not specified"}</strong>
                                </div>

                                <div>
                                    <Users size={19} />
                                    <span>Participants</span>
                                    <strong>{selectedMeeting.participants}</strong>
                                </div>

                                <div>
                                    {selectedMeeting.type.toLowerCase() === "video" ? (
                                        <Video size={19} />
                                    ) : (
                                        <Headphones size={19} />
                                    )}
                                    <span>Meeting Type</span>
                                    <strong>{selectedMeeting.type}</strong>
                                </div>
                            </div>

                            <div className="member-modal-section">
                                <h4>Description</h4>
                                <p>
                                    {selectedMeeting.description ||
                                        "No description provided."}
                                </p>
                            </div>

                            <div className="member-modal-section">
                                <h4>Agenda</h4>
                                <p>
                                    {selectedMeeting.agenda ||
                                        "No agenda provided."}
                                </p>
                            </div>

                            <div className="member-modal-section">
                                <h4>Participants</h4>

                                {selectedMeeting.participantNames.length > 0 ? (
                                    <div className="member-participant-list">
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
                            </div>

                            <button
                                className="member-modal-close-btn"
                                onClick={() => setSelectedMeeting(null)}
                            >
                                Close
                            </button>
                        </div>
                    </div>
                )}

            </div>
        </Layout>
    );
}

export default MemberMeetings;
