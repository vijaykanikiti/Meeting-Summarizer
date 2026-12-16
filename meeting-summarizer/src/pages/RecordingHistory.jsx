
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
import "../css/RecordingHistory.css";

function RecordingHistory() {
    const navigate = useNavigate();

    const [recordings, setRecordings] = useState([]);
    const [searchTerm, setSearchTerm] = useState("");
    const [typeFilter, setTypeFilter] = useState("All");
    const [statusFilter, setStatusFilter] = useState("All");
    const [selectedRecording, setSelectedRecording] = useState(null);
    const [deleteId, setDeleteId] = useState(null);

    useEffect(() => {
        const savedRecordings = JSON.parse(
            localStorage.getItem("meetmind-recordings") || "[]"
        );
        setRecordings(savedRecordings);
    }, []);

    const saveRecordings = (updatedRecordings) => {
        setRecordings(updatedRecordings);
        localStorage.setItem(
            "meetmind-recordings",
            JSON.stringify(updatedRecordings)
        );
    };

    const filteredRecordings = recordings.filter((recording) => {
        const matchesSearch =
            recording.fileName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            recording.meetingTitle?.toLowerCase().includes(searchTerm.toLowerCase());

        const matchesType =
            typeFilter === "All" || recording.fileType === typeFilter;

        const matchesStatus =
            statusFilter === "All" || recording.status === statusFilter;

        return matchesSearch && matchesType && matchesStatus;
    });

    const totalSize = recordings.reduce(
        (total, item) => total + (item.fileSize || 0),
        0
    );

    const formatSize = (bytes) => {
        if (!bytes) return "0 MB";
        return (bytes / (1024 * 1024)).toFixed(2) + " MB";
    };

    const formatDate = (date) => {
        if (!date) return "Not available";
        return new Date(date).toLocaleString();
    };

    const handleDelete = () => {
        const updated = recordings.filter(
            (recording) => recording.id !== deleteId
        );

        saveRecordings(updated);
        setDeleteId(null);
        setSelectedRecording(null);
    };

    return (
        <Layout userRole="organizer">
            <div className="recording-history-page">

                <div className="recording-history-header">
                    <div>
                        <h1>Recording History</h1>
                        <p>View and manage your uploaded meeting recordings.</p>
                    </div>

                    <button
                        className="history-upload-btn"
                        onClick={() => navigate("/organizer/upload")}
                    >
                        <UploadCloud size={18} />
                        Upload Recording
                    </button>
                </div>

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
                            <h2>{recordings.filter(r =>
                                ["Audio", "Video"].includes(r.fileType)
                            ).length}</h2>
                        </div>
                    </div>

                    <div className="recording-stat-card">
                        <div className="recording-stat-icon orange">
                            <Clock size={22} />
                        </div>
                        <div>
                            <span>Pending Processing</span>
                            <h2>{recordings.filter(r =>
                                r.status === "Pending Processing"
                            ).length}</h2>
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
                            <option value="Pending Processing">Pending Processing</option>
                            <option value="Processing">Processing</option>
                            <option value="Completed">Completed</option>
                        </select>
                    </div>
                </div>

                <div className="recording-table-card">
                    <div className="recording-table-heading">
                        <div>
                            <h3>Uploaded Recordings</h3>
                            <p>{filteredRecordings.length} recordings found</p>
                        </div>
                    </div>

                    {filteredRecordings.length > 0 ? (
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
                                                    <div className={`recording-file-icon ${recording.fileType === "Video" ? "video" : "audio"}`}>
                                                        {recording.fileType === "Video"
                                                            ? <FileVideo size={21} />
                                                            : <FileAudio size={21} />
                                                        }
                                                    </div>
                                                    <div>
                                                        <strong>{recording.fileName}</strong>
                                                        <span>{recording.fileType || "File"}</span>
                                                    </div>
                                                </div>
                                            </td>

                                            <td>{recording.meetingTitle || "Not linked"}</td>

                                            <td>{formatSize(recording.fileSize)}</td>

                                            <td>
                                                <div className="recording-date-cell">
                                                    <CalendarDays size={15} />
                                                    {formatDate(recording.uploadedAt)}
                                                </div>
                                            </td>

                                            <td>
                                                <span className={`recording-status ${recording.status === "Completed" ? "completed" : recording.status === "Processing" ? "processing" : "pending"}`}>
                                                    {recording.status || "Pending Processing"}
                                                </span>
                                            </td>

                                            <td>
                                                <div className="recording-actions">
                                                    <button
                                                        className="history-view-btn"
                                                        title="View details"
                                                        onClick={() => setSelectedRecording(recording)}
                                                    >
                                                        <Eye size={17} />
                                                    </button>

                                                    <button
                                                        className="history-delete-btn"
                                                        title="Delete recording"
                                                        onClick={() => setDeleteId(recording.id)}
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

                {selectedRecording && (
                    <div className="history-modal-overlay"
                        onClick={() => setSelectedRecording(null)}>
                        <div className="history-modal"
                            onClick={(e) => e.stopPropagation()}>
                            <div className="history-modal-header">
                                <h3>Recording Details</h3>
                                <button onClick={() => setSelectedRecording(null)}>
                                    <X size={20} />
                                </button>
                            </div>

                            <div className="history-modal-content">
                                <div className="history-detail-row">
                                    <span>File Name</span>
                                    <strong>{selectedRecording.fileName}</strong>
                                </div>
                                <div className="history-detail-row">
                                    <span>File Type</span>
                                    <strong>{selectedRecording.fileType}</strong>
                                </div>
                                <div className="history-detail-row">
                                    <span>File Size</span>
                                    <strong>{formatSize(selectedRecording.fileSize)}</strong>
                                </div>
                                <div className="history-detail-row">
                                    <span>Meeting</span>
                                    <strong>{selectedRecording.meetingTitle || "Not linked"}</strong>
                                </div>
                                <div className="history-detail-row">
                                    <span>Uploaded</span>
                                    <strong>{formatDate(selectedRecording.uploadedAt)}</strong>
                                </div>
                                <div className="history-detail-row">
                                    <span>Status</span>
                                    <strong>{selectedRecording.status}</strong>
                                </div>

                                <div className="history-description">
                                    <span>Description</span>
                                    <p>{selectedRecording.description || "No description provided."}</p>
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
                                    onClick={() => setDeleteId(selectedRecording.id)}
                                >
                                    <Trash2 size={16} /> Delete
                                </button>
                            </div>
                        </div>
                    </div>
                )}

                {deleteId !== null && (
                    <div className="history-modal-overlay">
                        <div className="history-confirm-modal">
                            <div className="confirm-delete-icon">
                                <Trash2 size={25} />
                            </div>
                            <h3>Delete Recording?</h3>
                            <p>Are you sure you want to remove this recording from your history?</p>

                            <div className="history-modal-footer">
                                <button
                                    className="history-close-btn"
                                    onClick={() => setDeleteId(null)}
                                >
                                    Cancel
                                </button>
                                <button
                                    className="history-delete-confirm-btn"
                                    onClick={handleDelete}
                                >
                                    Delete Recording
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
