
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

import {
    getAllMeetings,
    updateMeeting,
    deleteMeeting as deleteMeetingApi
} from "../api/meetingApi";

// Convert backend data into the format used by this page
const normalizeMeeting = (meeting) => {
    const meetingDate = meeting.meetingDate || meeting.date || "";

    const participants = Array.isArray(meeting.participants)
        ? meeting.participants
        : [];

    return {
        ...meeting,
        id: meeting.id,
        title: meeting.title || "",
        description: meeting.description || "",
        date: meetingDate ? meetingDate.split("T")[0] : "",
        time: meetingDate.includes("T")
            ? meetingDate.split("T")[1].substring(0, 5)
            : meeting.time || "",
        participants,
        participantCount: Array.isArray(meeting.participants)
            ? participants.length
            : Number(meeting.participantCount || meeting.participants || 0),
        type: meeting.type || meeting.meetingType || "Video",
        status: formatStatus(meeting.status)
    };
};

const formatStatus = (status) => {
    if (!status) return "Scheduled";

    const value = String(status).toLowerCase();

    return value.charAt(0).toUpperCase() + value.slice(1);
};

function Meetings() {
    const navigate = useNavigate();
    const location = useLocation();

    const [meetings, setMeetings] = useState([]);
    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("All");

    const [editingMeeting, setEditingMeeting] = useState(null);
    const [showDeleteConfirm, setShowDeleteConfirm] = useState(null);

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");

    // Load meetings from Spring Boot backend
    const loadMeetings = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await getAllMeetings();

            const data = Array.isArray(response)
                ? response
                : response.content || response.data || [];

            setMeetings(data.map(normalizeMeeting));

        } catch (err) {
            console.error("Meeting loading error:", err);
            setError(
                err.response?.data?.message ||
                err.response?.data?.error ||
                "Unable to load meetings. Please check your backend."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadMeetings();
    }, []);

    // Open edit modal when returning from Meeting Details
    useEffect(() => {
        const editMeetingId = location.state?.editMeetingId;

        if (editMeetingId && meetings.length > 0) {
            const meetingToEdit = meetings.find(
                (meeting) =>
                    String(meeting.id) === String(editMeetingId)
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

    // Search and filter meetings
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

    // Save updated meeting to backend
    const saveMeeting = async (e) => {
        e.preventDefault();

        if (!editingMeeting.title.trim()) {
            alert("Please enter a meeting title.");
            return;
        }

        try {
            setSaving(true);
            setError("");

            const meetingDate = editingMeeting.date
                ? `${editingMeeting.date}T${editingMeeting.time || "00:00"}:00`
                : null;

            const meetingData = {
                title: editingMeeting.title.trim(),
                description: editingMeeting.description || "",
                meetingDate,
                location: editingMeeting.location || "",
                status: (editingMeeting.status || "Scheduled").toUpperCase(),
                createdByUserId: editingMeeting.createdByUserId,
                participants: Array.isArray(editingMeeting.participants)
                    ? editingMeeting.participants
                    : []
            };

            await updateMeeting(editingMeeting.id, meetingData);

            await loadMeetings();

            setEditingMeeting(null);

            alert("Meeting updated successfully!");

        } catch (err) {
            console.error("Meeting update error:", err);

            setError(
                err.response?.data?.message ||
                err.response?.data?.error ||
                "Unable to update meeting."
            );
        } finally {
            setSaving(false);
        }
    };

    // Delete meeting from backend
    const deleteMeeting = async () => {
        try {
            setError("");

            await deleteMeetingApi(showDeleteConfirm);

            setMeetings((previous) =>
                previous.filter(
                    (meeting) =>
                        String(meeting.id) !== String(showDeleteConfirm)
                )
            );

            setShowDeleteConfirm(null);

            alert("Meeting deleted successfully!");

        } catch (err) {
            console.error("Meeting deletion error:", err);

            setError(
                err.response?.data?.message ||
                err.response?.data?.error ||
                "Unable to delete meeting."
            );

            setShowDeleteConfirm(null);
        }
    };

    // Format date
    const formatDate = (date) => {
        if (!date) return "Not specified";

        return new Date(`${date}T00:00:00`).toLocaleDateString(
            "en-IN",
            {
                day: "2-digit",
                month: "short",
                year: "numeric"
            }
        );
    };

    // Open details page
    const viewMeeting = (meeting) => {
        navigate(`/organizer/meetings/${meeting.id}`);
    };

    // Participant count
    const getParticipantCount = (meeting) => {
        return meeting.participantCount || 0;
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

                {/* ERROR MESSAGE */}
                {error && (
                    <div
                        style={{
                            background: "#fee2e2",
                            color: "#991b1b",
                            padding: "12px 16px",
                            borderRadius: "8px",
                            marginBottom: "16px"
                        }}
                    >
                        {error}
                    </div>
                )}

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
                                {
                                    meetings.filter(
                                        (m) => m.status === "Completed"
                                    ).length
                                }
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
                                {
                                    meetings.filter(
                                        (m) => m.status === "Scheduled"
                                    ).length
                                }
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
                                        total + getParticipantCount(meeting),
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
                                onChange={(e) =>
                                    setSearch(e.target.value)
                                }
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

                                {loading ? (
                                    <tr>
                                        <td colSpan="6">
                                            <div className="meetings-empty">
                                                Loading meetings...
                                            </div>
                                        </td>
                                    </tr>
                                ) : filteredMeetings.map((meeting) => (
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
                                                {getParticipantCount(meeting)}
                                            </div>
                                        </td>

                                        <td>
                                            <span className="meeting-type">
                                                {meeting.type === "Audio" ? (
                                                    <Mic size={15} />
                                                ) : (
                                                    <Video size={15} />
                                                )}
                                                {meeting.type}
                                            </span>
                                        </td>

                                        <td>
                                            <span
                                                className={`meeting-status-badge ${
                                                    (meeting.status || "Scheduled").toLowerCase()
                                                }`}
                                            >
                                                {meeting.status}
                                            </span>
                                        </td>

                                        <td>
                                            <div className="meeting-actions">

                                                <button
                                                    title="View Meeting Details"
                                                    onClick={() =>
                                                        viewMeeting(meeting)
                                                    }
                                                >
                                                    <Eye size={17} />
                                                </button>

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

                                {!loading && filteredMeetings.length === 0 && (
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
                                    disabled={saving}
                                >
                                    {saving ? "Saving..." : "Save Changes"}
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