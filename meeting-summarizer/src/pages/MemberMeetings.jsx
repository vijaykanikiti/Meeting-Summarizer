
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
    Headphones,
    MapPin
} from "lucide-react";
import Layout from "../components/Layout";
import "../css/MemberMeetings.css";

function MemberMeetings() {
    const [meetings, setMeetings] = useState([]);
    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("All");
    const [selectedMeeting, setSelectedMeeting] = useState(null);

    useEffect(() => {
        const savedMeetings = JSON.parse(
            localStorage.getItem("meetmind-meetings") || "[]"
        );

        setMeetings(savedMeetings);
    }, []);

    const filteredMeetings = useMemo(() => {
        return meetings.filter((meeting) => {
            const matchesSearch =
                meeting.title?.toLowerCase().includes(search.toLowerCase()) ||
                meeting.description?.toLowerCase().includes(search.toLowerCase());

            const matchesStatus =
                statusFilter === "All" || meeting.status === statusFilter;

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
        (total, meeting) => total + Number(meeting.participants || 0),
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

                    {filteredMeetings.length > 0 ? (
                        <div className="member-meeting-grid">
                            {filteredMeetings.map((meeting) => (
                                <div className="member-meeting-card" key={meeting.id}>
                                    <div className="member-meeting-card-top">
                                        <div className="member-meeting-type-icon">
                                            {meeting.type === "Video" ? (
                                                <Video size={21} />
                                            ) : (
                                                <Headphones size={21} />
                                            )}
                                        </div>

                                        <span className={`member-meeting-status ${getStatusClass(meeting.status)}`}>
                                            {meeting.status}
                                        </span>
                                    </div>

                                    <h3>{meeting.title}</h3>

                                    <p className="member-meeting-description">
                                        {meeting.description || "No meeting description available."}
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
                                            {meeting.participants || 0} Participants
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
                                <span className={`member-meeting-status ${getStatusClass(selectedMeeting.status)}`}>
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
                                    <strong>{selectedMeeting.participants || 0}</strong>
                                </div>

                                <div>
                                    {selectedMeeting.type === "Video" ? (
                                        <Video size={19} />
                                    ) : (
                                        <Headphones size={19} />
                                    )}
                                    <span>Meeting Type</span>
                                    <strong>{selectedMeeting.type || "Audio"}</strong>
                                </div>
                            </div>

                            <div className="member-modal-section">
                                <h4>Description</h4>
                                <p>
                                    {selectedMeeting.description || "No description provided."}
                                </p>
                            </div>

                            <div className="member-modal-section">
                                <h4>Agenda</h4>
                                <p>
                                    {selectedMeeting.agenda || "No agenda provided."}
                                </p>
                            </div>

                            <div className="member-modal-section">
                                <h4>Participants</h4>

                                {selectedMeeting.participantNames?.length > 0 ? (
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
