
import React, { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
    Search,
    Plus,
    CalendarDays,
    Clock,
    Users,
    Eye,
    Pencil,
    Trash2,
    X,
    Video,
    Mic,
    Filter
} from "lucide-react";

import Layout from "../components/Layout";
import "../css/Meetings.css";

const initialMeetings = [
    {
        id: 1,
        title: "Weekly Team Meeting",
        description: "Discuss weekly progress, blockers, and upcoming tasks.",
        date: "2026-12-14",
        time: "10:00",
        participants: 8,
        type: "Audio",
        status: "Completed"
    },
    {
        id: 2,
        title: "Project Planning Discussion",
        description: "Plan project milestones and allocate team responsibilities.",
        date: "2026-12-16",
        time: "14:30",
        participants: 12,
        type: "Video",
        status: "Scheduled"
    },
    {
        id: 3,
        title: "Marketing Strategy Meeting",
        description: "Review marketing performance and discuss new campaigns.",
        date: "2026-12-12",
        time: "11:00",
        participants: 6,
        type: "Audio",
        status: "Completed"
    },
    {
        id: 4,
        title: "Product Review Meeting",
        description: "Review product development progress and feedback.",
        date: "2026-12-18",
        time: "16:00",
        participants: 10,
        type: "Video",
        status: "Scheduled"
    },
    {
        id: 5,
        title: "Client Discussion",
        description: "Discuss client requirements and project updates.",
        date: "2026-12-10",
        time: "15:00",
        participants: 5,
        type: "Video",
        status: "Processing"
    }
];

function Meetings() {
    const navigate = useNavigate();
    const location = useLocation();

    // Load meetings from localStorage
    const [meetings, setMeetings] = useState(() => {
        try {
            const savedMeetings = localStorage.getItem("meetmind-meetings");
            return savedMeetings
                ? JSON.parse(savedMeetings)
                : initialMeetings;
        } catch {
            return initialMeetings;
        }
    });

    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("All");
    const [editingMeeting, setEditingMeeting] = useState(null);
    const [showDeleteConfirm, setShowDeleteConfirm] = useState(null);

    // Save meetings whenever the list changes
    useEffect(() => {
        localStorage.setItem(
            "meetmind-meetings",
            JSON.stringify(meetings)
        );
    }, [meetings]);

    // Open the edit modal when returning from Meeting Details
    useEffect(() => {
        const editMeetingId = location.state?.editMeetingId;

        if (editMeetingId) {
            const meetingToEdit = meetings.find(
                (meeting) => String(meeting.id) === String(editMeetingId)
            );

            if (meetingToEdit) {
                setEditingMeeting({ ...meetingToEdit });
            }

            navigate(location.pathname, {
                replace: true,
                state: null
            });
        }
    }, [location.state, location.pathname, meetings, navigate]);

    // Search and filter
    const filteredMeetings = meetings.filter((meeting) => {
        const title = (meeting.title || "").toLowerCase();
        const description = (meeting.description || "").toLowerCase();
        const searchText = search.toLowerCase();

        const matchesSearch =
            title.includes(searchText) ||
            description.includes(searchText);

        const matchesStatus =
            statusFilter === "All" ||
            meeting.status === statusFilter;

        return matchesSearch && matchesStatus;
    });

    // Edit form changes
    const handleEditChange = (e) => {
        const { name, value } = e.target;

        setEditingMeeting((previous) => ({
            ...previous,
            [name]: value
        }));
    };

    // Save edited meeting
    const saveMeeting = (e) => {
        e.preventDefault();

        if (!editingMeeting.title.trim()) {
            alert("Please enter a meeting title.");
            return;
        }

        setMeetings((previous) =>
            previous.map((meeting) =>
                String(meeting.id) === String(editingMeeting.id)
                    ? {
                        ...editingMeeting,
                        participants: Number(editingMeeting.participants)
                    }
                    : meeting
            )
        );

        setEditingMeeting(null);
    };

    // Delete meeting
    const deleteMeeting = () => {
        setMeetings((previous) =>
            previous.filter(
                (meeting) =>
                    String(meeting.id) !== String(showDeleteConfirm)
            )
        );

        setShowDeleteConfirm(null);
    };

    // Format date
    const formatDate = (date) => {
        if (!date) return "Not specified";

        return new Date(`${date}T00:00:00`).toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric"
        });
    };

    // Open details page
    const viewMeeting = (meeting) => {
        navigate(`/organizer/meetings/${meeting.id}`);
    };

    return (
        <Layout userRole="organizer">
            <div className="meetings-page">

                {/* PAGE HEADER */}
                <div className="meetings-header">
                    <div>
                        <h1>Manage Meetings</h1>
                        <p>
                            Organize, monitor, and manage all your meetings
                            in one place.
                        </p>
                    </div>

                    <button
                        className="meetings-create-btn"
                        onClick={() =>
                            navigate("/organizer/create-meeting")
                        }
                    >
                        <Plus size={19} />
                        Create Meeting
                    </button>
                </div>

                {/* SUMMARY CARDS */}
                <div className="meetings-summary">

                    <div className="meetings-summary-card">
                        <div className="meetings-summary-icon purple">
                            <CalendarDays size={22} />
                        </div>
                        <div>
                            <p>Total Meetings</p>
                            <h2>{meetings.length}</h2>
                        </div>
                    </div>

                    <div className="meetings-summary-card">
                        <div className="meetings-summary-icon green">
                            <Video size={22} />
                        </div>
                        <div>
                            <p>Completed</p>
                            <h2>
                                {meetings.filter(
                                    (m) => m.status === "Completed"
                                ).length}
                            </h2>
                        </div>
                    </div>

                    <div className="meetings-summary-card">
                        <div className="meetings-summary-icon blue">
                            <Clock size={22} />
                        </div>
                        <div>
                            <p>Scheduled</p>
                            <h2>
                                {meetings.filter(
                                    (m) => m.status === "Scheduled"
                                ).length}
                            </h2>
                        </div>
                    </div>

                    <div className="meetings-summary-card">
                        <div className="meetings-summary-icon orange">
                            <Users size={22} />
                        </div>
                        <div>
                            <p>Total Participants</p>
                            <h2>
                                {meetings.reduce(
                                    (total, meeting) =>
                                        total +
                                        Number(meeting.participants || 0),
                                    0
                                )}
                            </h2>
                        </div>
                    </div>

                </div>

                {/* MEETINGS TABLE */}
                <div className="meetings-content">

                    {/* SEARCH AND FILTER */}
                    <div className="meetings-toolbar">

                        <div className="meetings-search">
                            <Search size={19} />

                            <input
                                type="text"
                                placeholder="Search meetings..."
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                            />
                        </div>

                        <div className="meetings-filter">
                            <Filter size={17} />

                            <select
                                value={statusFilter}
                                onChange={(e) =>
                                    setStatusFilter(e.target.value)
                                }
                            >
                                <option value="All">All Status</option>
                                <option value="Scheduled">Scheduled</option>
                                <option value="Completed">Completed</option>
                                <option value="Processing">Processing</option>
                                <option value="Cancelled">Cancelled</option>
                            </select>
                        </div>

                    </div>

                    {/* TABLE */}
                    <div className="meetings-table-wrapper">
                        <table className="meetings-table">

                            <thead>
                                <tr>
                                    <th>Meeting Details</th>
                                    <th>Date & Time</th>
                                    <th>Participants</th>
                                    <th>Type</th>
                                    <th>Status</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>

                            <tbody>
                                {filteredMeetings.map((meeting) => (
                                    <tr key={meeting.id}>

                                        <td>
                                            <div className="meeting-table-title">
                                                <div className="meeting-table-icon">
                                                    <CalendarDays size={19} />
                                                </div>

                                                <div>
                                                    <h4>{meeting.title}</h4>
                                                    <p>{meeting.description}</p>
                                                </div>
                                            </div>
                                        </td>

                                        <td>
                                            <div className="meeting-date">
                                                <strong>
                                                    {formatDate(meeting.date)}
                                                </strong>
                                                <span>{meeting.time}</span>
                                            </div>
                                        </td>

                                        <td>
                                            <div className="meeting-participants">
                                                <Users size={16} />
                                                {meeting.participants || 0}
                                            </div>
                                        </td>

                                        <td>
                                            <span className="meeting-type">
                                                {meeting.type === "Audio" ? (
                                                    <Mic size={15} />
                                                ) : (
                                                    <Video size={15} />
                                                )}
                                                {meeting.type || "Video"}
                                            </span>
                                        </td>

                                        <td>
                                            <span
                                                className={`meeting-status-badge ${
                                                    (meeting.status || "Scheduled").toLowerCase()
                                                }`}
                                            >
                                                {meeting.status || "Scheduled"}
                                            </span>
                                        </td>

                                        <td>
                                            <div className="meeting-actions">

                                                {/* VIEW */}
                                                <button
                                                    title="View Meeting Details"
                                                    onClick={() =>
                                                        viewMeeting(meeting)
                                                    }
                                                >
                                                    <Eye size={17} />
                                                </button>

                                                {/* EDIT */}
                                                <button
                                                    title="Edit Meeting"
                                                    onClick={() =>
                                                        setEditingMeeting({
                                                            ...meeting
                                                        })
                                                    }
                                                >
                                                    <Pencil size={17} />
                                                </button>

                                                {/* DELETE */}
                                                <button
                                                    title="Delete Meeting"
                                                    className="delete-action"
                                                    onClick={() =>
                                                        setShowDeleteConfirm(
                                                            meeting.id
                                                        )
                                                    }
                                                >
                                                    <Trash2 size={17} />
                                                </button>

                                            </div>
                                        </td>

                                    </tr>
                                ))}

                                {filteredMeetings.length === 0 && (
                                    <tr>
                                        <td colSpan="6">
                                            <div className="meetings-empty">
                                                <CalendarDays size={35} />
                                                <h3>No meetings found</h3>
                                                <p>
                                                    Try changing your search
                                                    or status filter.
                                                </p>
                                            </div>
                                        </td>
                                    </tr>
                                )}
                            </tbody>

                        </table>
                    </div>

                    <div className="meetings-table-footer">
                        Showing {filteredMeetings.length} of {meetings.length} meetings
                    </div>

                </div>

                {/* EDIT MEETING MODAL */}
                {editingMeeting && (
                    <div
                        className="meeting-modal-overlay"
                        onClick={() => setEditingMeeting(null)}
                    >
                        <div
                            className="meeting-modal"
                            onClick={(e) => e.stopPropagation()}
                        >
                            <div className="meeting-modal-header">
                                <h2>Edit Meeting</h2>

                                <button
                                    type="button"
                                    onClick={() => setEditingMeeting(null)}
                                >
                                    <X size={21} />
                                </button>
                            </div>

                            <form
                                onSubmit={saveMeeting}
                                className="meeting-edit-form"
                            >
                                <label>Meeting Title</label>
                                <input
                                    name="title"
                                    value={editingMeeting.title || ""}
                                    onChange={handleEditChange}
                                    required
                                />

                                <label>Description</label>
                                <textarea
                                    name="description"
                                    value={editingMeeting.description || ""}
                                    onChange={handleEditChange}
                                    rows="3"
                                />

                                <label>Date</label>
                                <input
                                    type="date"
                                    name="date"
                                    value={editingMeeting.date || ""}
                                    onChange={handleEditChange}
                                    required
                                />

                                <label>Time</label>
                                <input
                                    type="time"
                                    name="time"
                                    value={editingMeeting.time || ""}
                                    onChange={handleEditChange}
                                    required
                                />

                                <label>Participants</label>
                                <input
                                    type="number"
                                    name="participants"
                                    min="0"
                                    value={editingMeeting.participants ?? 0}
                                    onChange={handleEditChange}
                                    required
                                />

                                <label>Meeting Type</label>
                                <select
                                    name="type"
                                    value={editingMeeting.type || "Video"}
                                    onChange={handleEditChange}
                                >
                                    <option value="Video">Video</option>
                                    <option value="Audio">Audio</option>
                                </select>

                                <label>Status</label>
                                <select
                                    name="status"
                                    value={editingMeeting.status || "Scheduled"}
                                    onChange={handleEditChange}
                                >
                                    <option value="Scheduled">Scheduled</option>
                                    <option value="Processing">Processing</option>
                                    <option value="Completed">Completed</option>
                                    <option value="Cancelled">Cancelled</option>
                                </select>

                                <button
                                    type="submit"
                                    className="meetings-save-btn"
                                >
                                    Save Changes
                                </button>
                            </form>
                        </div>
                    </div>
                )}

                {/* DELETE CONFIRMATION */}
                {showDeleteConfirm !== null && (
                    <div className="meeting-modal-overlay">
                        <div className="meeting-delete-modal">

                            <div className="delete-modal-icon">
                                <Trash2 size={27} />
                            </div>

                            <h3>Delete Meeting?</h3>

                            <p>
                                Are you sure you want to delete this meeting?
                                This action cannot be undone.
                            </p>

                            <div className="delete-modal-actions">
                                <button
                                    className="cancel-delete-btn"
                                    onClick={() => setShowDeleteConfirm(null)}
                                >
                                    Cancel
                                </button>

                                <button
                                    className="confirm-delete-btn"
                                    onClick={deleteMeeting}
                                >
                                    Delete
                                </button>
                            </div>

                        </div>
                    </div>
                )}

            </div>
        </Layout>
    );
}

export default Meetings;
