
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
    Search,
    UploadCloud,
    FileAudio,
    FileVideo,
    CalendarDays,
    Clock,
    Trash2,
    Eye,
    X,
    HardDrive,
    Filter
} from "lucide-react";

import Layout from "../components/Layout";
import { getAllRecordings, deleteRecording } from "../api/recordingApi";
import { getAllMeetings } from "../api/meetingApi";
import "../css/RecordingHistory.css";

function RecordingHistory() {
    const navigate = useNavigate();

    const [recordings, setRecordings] = useState([]);
    const [meetings, setMeetings] = useState([]);
    const [searchTerm, setSearchTerm] = useState("");
    const [typeFilter, setTypeFilter] = useState("All");
    const [statusFilter, setStatusFilter] = useState("All");
    const [selectedRecording, setSelectedRecording] = useState(null);
    const [deleteId, setDeleteId] = useState(null);
    const [loading, setLoading] = useState(true);
    const [deleting, setDeleting] = useState(false);
    const [error, setError] = useState("");

    // Load recordings and meetings from backend
    const loadData = async () => {
        try {
            setLoading(true);
            setError("");

            const [recordingsResponse, meetingsResponse] =
                await Promise.all([
                    getAllRecordings(),
                    getAllMeetings()
                ]);

            const recordingList = Array.isArray(recordingsResponse)
                ? recordingsResponse
                : recordingsResponse?.data || [];

            const meetingList = Array.isArray(meetingsResponse)
                ? meetingsResponse
                : meetingsResponse?.data || [];

            setMeetings(meetingList);

            // Attach meeting title because recording API may only return meetingId
            const updatedRecordings = recordingList.map((recording) => {
                const linkedMeeting = meetingList.find(
                    (meeting) =>
                        String(meeting.id) === String(recording.meetingId)
                );

                return {
                    ...recording,
                    fileName:
                        recording.fileName || recording.originalFileName || "Unknown file",
                    fileType: normalizeFileType(
                        recording.fileType,
                        recording.fileName
                    ),
                    fileSize: Number(recording.fileSize) || 0,
                    meetingTitle:
                        linkedMeeting?.title ||
                        recording.meetingTitle ||
                        "Not linked",
                    status: normalizeStatus(recording.status)
                };
            });

            setRecordings(updatedRecordings);
        } catch (err) {
            console.error("Error loading recording history:", err);
            setError(
                err.response?.data?.message ||
                "Unable to load recording history. Please check your backend."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadData();
    }, []);

    // Normalize backend file type
    function normalizeFileType(type, fileName = "") {
        const value = String(type || "").toLowerCase();

        if (value.includes("audio")) return "Audio";
        if (value.includes("video")) return "Video";

        const extension = String(fileName).split(".").pop().toLowerCase();

        return ["mp3", "wav", "m4a", "aac", "ogg"].includes(extension)
            ? "Audio"
            : "Video";
    }

    // Normalize backend status for the existing filters
    function normalizeStatus(status) {
        const value = String(status || "").toLowerCase();

        if (value.includes("complete")) return "Completed";
        if (value.includes("process") && !value.includes("pending")) {
            return "Processing";
        }

        return "Pending Processing";
    }

    const filteredRecordings = recordings.filter((recording) => {
        const search = searchTerm.toLowerCase();

        const matchesSearch =
            recording.fileName?.toLowerCase().includes(search) ||
            recording.meetingTitle?.toLowerCase().includes(search);

        const matchesType =
            typeFilter === "All" || recording.fileType === typeFilter;

        const matchesStatus =
            statusFilter === "All" || recording.status === statusFilter;

        return matchesSearch && matchesType && matchesStatus;
    });

    const totalSize = recordings.reduce(
        (total, item) => total + (Number(item.fileSize) || 0),
        0
    );

    const formatSize = (bytes) => {
        if (!bytes) return "0 MB";

        return (bytes / (1024 * 1024)).toFixed(2) + " MB";
    };

    const formatDate = (date) => {
        if (!date) return "Not available";

        const parsedDate = new Date(date);

        if (Number.isNaN(parsedDate.getTime())) {
            return "Not available";
        }

        return parsedDate.toLocaleString("en-IN");
    };

    // Delete recording from backend
    const handleDelete = async () => {
        if (deleteId === null) return;

        try {
            setDeleting(true);
            setError("");

            await deleteRecording(deleteId);

            setRecordings((previous) =>
                previous.filter(
                    (recording) => String(recording.id) !== String(deleteId)
                )
            );

            setDeleteId(null);
            setSelectedRecording(null);
        } catch (err) {
            console.error("Error deleting recording:", err);

            setError(
                err.response?.data?.message ||
                "Unable to delete recording. Please try again."
            );
            setDeleteId(null);
        } finally {
            setDeleting(false);
        }
    };

    return (
        <Layout userRole="organizer">
            <div className="recording-history-page">

                {/* HEADER */}
                <div className="recording-history-header">
                    <div>
                        <h1>Recording History</h1>
                        <p>
                            View and manage your uploaded meeting recordings.
                        </p>
                    </div>

                    <button
                        className="history-upload-btn"
                        onClick={() => navigate("/organizer/upload")}
                    >
                        <UploadCloud size={18} />
                        Upload Recording
                    </button>
                </div>

                {/* ERROR MESSAGE */}
                {error && (
                    <div className="upload-error-message">
                        <X size={18} />
                        {error}
                    </div>
                )}

                {/* STATISTICS */}
                <div className="recording-stats">
                    <div className="recording-stat-card">
                        <div className="recording-stat-icon purple">
                            <FileAudio size={22} />
                        </div>
                        <div>
                            <span>Total Recordings</span>
                            <h2>{recordings.length}</h2>
                        </div>
                    </div>

                    <div className="recording-stat-card">
                        <div className="recording-stat-icon blue">
                            <FileVideo size={22} />
                        </div>
                        <div>
                            <span>Audio / Video</span>
                            <h2>
                                {recordings.filter((recording) =>
                                    ["Audio", "Video"].includes(recording.fileType)
                                ).length}
                            </h2>
                        </div>
                    </div>

                    <div className="recording-stat-card">
                        <div className="recording-stat-icon orange">
                            <Clock size={22} />
                        </div>
                        <div>
                            <span>Pending Processing</span>
                            <h2>
                                {recordings.filter(
                                    (recording) =>
                                        recording.status === "Pending Processing"
                                ).length}
                            </h2>
                        </div>
                    </div>

                    <div className="recording-stat-card">
                        <div className="recording-stat-icon green">
                            <HardDrive size={22} />
                        </div>
                        <div>
                            <span>Total File Size</span>
                            <h2>{formatSize(totalSize)}</h2>
                        </div>
                    </div>
                </div>

                {/* SEARCH AND FILTERS */}
                <div className="recording-filter-card">
                    <div className="recording-search">
                        <Search size={19} />
                        <input
                            type="text"
                            placeholder="Search recording or meeting..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>

                    <div className="recording-filter">
                        <Filter size={17} />
                        <select
                            value={typeFilter}
                            onChange={(e) => setTypeFilter(e.target.value)}
                        >
                            <option value="All">All Types</option>
                            <option value="Audio">Audio</option>
                            <option value="Video">Video</option>
                        </select>
                    </div>

                    <div className="recording-filter">
                        <select
                            value={statusFilter}
                            onChange={(e) => setStatusFilter(e.target.value)}
                        >
                            <option value="All">All Status</option>
                            <option value="Pending Processing">
                                Pending Processing
                            </option>
                            <option value="Processing">Processing</option>
                            <option value="Completed">Completed</option>
                        </select>
                    </div>
                </div>

                {/* RECORDINGS TABLE */}
                <div className="recording-table-card">
                    <div className="recording-table-heading">
                        <div>
                            <h3>Uploaded Recordings</h3>
                            <p>{filteredRecordings.length} recordings found</p>
                        </div>
                    </div>

                    {loading ? (
                        <div className="recording-empty-state">
                            <h3>Loading recordings...</h3>
                        </div>
                    ) : filteredRecordings.length > 0 ? (
                        <div className="recording-table-wrapper">
                            <table className="recording-table">
                                <thead>
                                    <tr>
                                        <th>Recording</th>
                                        <th>Meeting</th>
                                        <th>File Size</th>
                                        <th>Uploaded Date</th>
                                        <th>Status</th>
                                        <th>Actions</th>
                                    </tr>
                                </thead>

                                <tbody>
                                    {filteredRecordings.map((recording) => (
                                        <tr key={recording.id}>
                                            <td>
                                                <div className="recording-file-cell">
                                                    <div
                                                        className={`recording-file-icon ${
                                                            recording.fileType === "Video"
                                                                ? "video"
                                                                : "audio"
                                                        }`}
                                                    >
                                                        {recording.fileType === "Video" ? (
                                                            <FileVideo size={21} />
                                                        ) : (
                                                            <FileAudio size={21} />
                                                        )}
                                                    </div>

                                                    <div>
                                                        <strong>
                                                            {recording.fileName}
                                                        </strong>
                                                        <span>
                                                            {recording.fileType || "File"}
                                                        </span>
                                                    </div>
                                                </div>
                                            </td>

                                            <td>
                                                {recording.meetingTitle || "Not linked"}
                                            </td>

                                            <td>{formatSize(recording.fileSize)}</td>

                                            <td>
                                                <div className="recording-date-cell">
                                                    <CalendarDays size={15} />
                                                    {formatDate(recording.uploadedAt)}
                                                </div>
                                            </td>

                                            <td>
                                                <span
                                                    className={`recording-status ${
                                                        recording.status === "Completed"
                                                            ? "completed"
                                                            : recording.status === "Processing"
                                                            ? "processing"
                                                            : "pending"
                                                    }`}
                                                >
                                                    {recording.status}
                                                </span>
                                            </td>

                                            <td>
                                                <div className="recording-actions">
                                                    <button
                                                        className="history-view-btn"
                                                        title="View details"
                                                        onClick={() =>
                                                            setSelectedRecording(recording)
                                                        }
                                                    >
                                                        <Eye size={17} />
                                                    </button>

                                                    <button
                                                        className="history-delete-btn"
                                                        title="Delete recording"
                                                        onClick={() =>
                                                            setDeleteId(recording.id)
                                                        }
                                                    >
                                                        <Trash2 size={17} />
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    ) : (
                        <div className="recording-empty-state">
                            <div className="empty-recording-icon">
                                <FileAudio size={35} />
                            </div>

                            <h3>No recordings found</h3>

                            <p>
                                {recordings.length === 0
                                    ? "Upload your first meeting recording to see it here."
                                    : "Try changing your search or filters."}
                            </p>

                            {recordings.length === 0 && (
                                <button
                                    className="history-upload-btn"
                                    onClick={() => navigate("/organizer/upload")}
                                >
                                    <UploadCloud size={17} />
                                    Upload Recording
                                </button>
                            )}
                        </div>
                    )}
                </div>

                {/* RECORDING DETAILS MODAL */}
                {selectedRecording && (
                    <div
                        className="history-modal-overlay"
                        onClick={() => setSelectedRecording(null)}
                    >
                        <div
                            className="history-modal"
                            onClick={(e) => e.stopPropagation()}
                        >
                            <div className="history-modal-header">
                                <h3>Recording Details</h3>

                                <button
                                    onClick={() => setSelectedRecording(null)}
                                >
                                    <X size={20} />
                                </button>
                            </div>

                            <div className="history-modal-content">
                                <div className="history-detail-row">
                                    <span>File Name</span>
                                    <strong>
                                        {selectedRecording.fileName}
                                    </strong>
                                </div>

                                <div className="history-detail-row">
                                    <span>File Type</span>
                                    <strong>
                                        {selectedRecording.fileType}
                                    </strong>
                                </div>

                                <div className="history-detail-row">
                                    <span>File Size</span>
                                    <strong>
                                        {formatSize(selectedRecording.fileSize)}
                                    </strong>
                                </div>

                                <div className="history-detail-row">
                                    <span>Meeting</span>
                                    <strong>
                                        {selectedRecording.meetingTitle || "Not linked"}
                                    </strong>
                                </div>

                                <div className="history-detail-row">
                                    <span>Uploaded</span>
                                    <strong>
                                        {formatDate(selectedRecording.uploadedAt)}
                                    </strong>
                                </div>

                                <div className="history-detail-row">
                                    <span>Status</span>
                                    <strong>{selectedRecording.status}</strong>
                                </div>

                                <div className="history-description">
                                    <span>Description</span>
                                    <p>
                                        {selectedRecording.description ||
                                            "No description provided."}
                                    </p>
                                </div>
                            </div>

                            <div className="history-modal-footer">
                                <button
                                    className="history-close-btn"
                                    onClick={() => setSelectedRecording(null)}
                                >
                                    Close
                                </button>

                                <button
                                    className="history-delete-confirm-btn"
                                    onClick={() =>
                                        setDeleteId(selectedRecording.id)
                                    }
                                >
                                    <Trash2 size={16} />
                                    Delete
                                </button>
                            </div>
                        </div>
                    </div>
                )}

                {/* DELETE CONFIRMATION */}
                {deleteId !== null && (
                    <div className="history-modal-overlay">
                        <div className="history-confirm-modal">
                            <div className="confirm-delete-icon">
                                <Trash2 size={25} />
                            </div>

                            <h3>Delete Recording?</h3>

                            <p>
                                Are you sure you want to remove this recording
                                from your history?
                            </p>

                            <div className="history-modal-footer">
                                <button
                                    className="history-close-btn"
                                    onClick={() => setDeleteId(null)}
                                    disabled={deleting}
                                >
                                    Cancel
                                </button>

                                <button
                                    className="history-delete-confirm-btn"
                                    onClick={handleDelete}
                                    disabled={deleting}
                                >
                                    {deleting
                                        ? "Deleting..."
                                        : "Delete Recording"}
                                </button>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </Layout>
    );
}

export default RecordingHistory;
