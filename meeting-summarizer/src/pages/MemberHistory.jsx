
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
    ListChecks,
    Filter
} from "lucide-react";
import Layout from "../components/Layout";
import "../css/MemberHistory.css";

function MemberHistory() {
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

    const historyMeetings = useMemo(() => {
        return meetings.filter(meeting => {
            const meetingDate = meeting.date
                ? new Date(`${meeting.date}T${meeting.time || "00:00"}`)
                : null;

            const isPast =
                meeting.status === "Completed" ||
                (meetingDate &&
                    !Number.isNaN(meetingDate.getTime()) &&
                    meetingDate < new Date());

            return isPast;
        });
    }, [meetings]);

    const filteredMeetings = useMemo(() => {
        return historyMeetings.filter(meeting => {
            const searchText = search.toLowerCase();

            const matchesSearch =
                (meeting.title || "").toLowerCase().includes(searchText) ||
                (meeting.description || "").toLowerCase().includes(searchText);

            const matchesStatus =
                statusFilter === "All" || meeting.status === statusFilter;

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
        return String(status || "unknown").toLowerCase().replace(/\s+/g, "-");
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

                {filteredMeetings.length === 0 ? (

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
