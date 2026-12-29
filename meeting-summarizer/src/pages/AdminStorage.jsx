
import React, { useEffect, useMemo, useState } from "react";
import Layout from "../components/Layout";
import {
    HardDrive,
    Search,
    Music,
    Video,
    File,
    Trash2,
    Eye,
    X,
    Database,
    Upload,
    AlertCircle
} from "lucide-react";
import { getAllRecordings, deleteRecording } from "../api/recordingApi";
import { getAllMeetings } from "../api/meetingApi";
import "../css/AdminStorage.css";

const getArray = (response) => {
    if (Array.isArray(response)) return response;
    if (Array.isArray(response?.data)) return response.data;
    if (Array.isArray(response?.content)) return response.content;
    if (Array.isArray(response?.data?.content)) return response.data.content;
    return [];
};

const getFileType = (recording) => {
    const type = String(recording.fileType || "").toLowerCase();
    const mime = String(recording.mimeType || "").toLowerCase();

    if (type.includes("audio") || mime.startsWith("audio/")) return "Audio";
    if (type.includes("video") || mime.startsWith("video/")) return "Video";

    return recording.fileType || "Unknown";
};

const normalizeStatus = (status) =>
    String(status || "Pending")
        .replaceAll("_", " ")
        .trim()
        .toLowerCase();

function AdminStorage() {
    const [recordings, setRecordings] = useState([]);
    const [meetings, setMeetings] = useState([]);
    const [search, setSearch] = useState("");
    const [typeFilter, setTypeFilter] = useState("All");
    const [statusFilter, setStatusFilter] = useState("All");
    const [selectedRecording, setSelectedRecording] = useState(null);
    const [deleteId, setDeleteId] = useState(null);
    const [notification, setNotification] = useState("");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [deleting, setDeleting] = useState(false);

    const loadStorageData = async () => {
        try {
            setLoading(true);
            setError("");

            const [recordingResponse, meetingResponse] = await Promise.all([
                getAllRecordings(),
                getAllMeetings()
            ]);

            const meetingList = getArray(meetingResponse);
            const recordingList = getArray(recordingResponse);

            setMeetings(meetingList);

            const mappedRecordings = recordingList.map(recording => {
                const meeting = meetingList.find(
                    item => String(item.id) === String(recording.meetingId)
                );

                return {
                    ...recording,
                    fileName:
                        recording.fileName ||
                        recording.originalFileName ||
                        recording.filename ||
                        "Unnamed recording",
                    fileType: getFileType(recording),
                    fileSize: Number(recording.fileSize ?? recording.size ?? 0),
                    meetingTitle:
                        recording.meetingTitle ||
                        meeting?.title ||
                        "Not linked",
                    uploadedAt:
                        recording.uploadedAt ||
                        recording.createdAt ||
                        recording.uploadDate,
                    status: recording.status || "Pending"
                };
            });

            setRecordings(mappedRecordings);
        } catch (err) {
            console.error("Failed to load storage data:", err);
            setError(
                err.response?.data?.message ||
                "Unable to load recording information. Check whether the backend is running."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadStorageData();
    }, []);

    const filteredRecordings = useMemo(() => {
        return recordings.filter(recording => {
            const searchText = search.toLowerCase();

            const matchesSearch =
                (recording.fileName || "").toLowerCase().includes(searchText) ||
                (recording.meetingTitle || "").toLowerCase().includes(searchText);

            const matchesType =
                typeFilter === "All" ||
                recording.fileType.toLowerCase() === typeFilter.toLowerCase();

            const status = normalizeStatus(recording.status);
            const matchesStatus =
                statusFilter === "All" ||
                status === normalizeStatus(statusFilter);

            return matchesSearch && matchesType && matchesStatus;
        });
    }, [recordings, search, typeFilter, statusFilter]);

    const stats = useMemo(() => {
        const totalSize = recordings.reduce(
            (total, recording) =>
                total + (Number(recording.fileSize) || 0),
            0
        );

        const audioCount = recordings.filter(
            recording => recording.fileType.toLowerCase() === "audio"
        ).length;

        const videoCount = recordings.filter(
            recording => recording.fileType.toLowerCase() === "video"
        ).length;

        const pendingCount = recordings.filter(
            recording => normalizeStatus(recording.status).includes("pending")
        ).length;

        const completedCount = recordings.filter(
            recording => normalizeStatus(recording.status) === "completed"
        ).length;

        return {
            totalSize,
            audioCount,
            videoCount,
            pendingCount,
            completedCount
        };
    }, [recordings]);

    const formatSize = bytes => {
        if (!bytes) return "0 MB";

        const mb = bytes / (1024 * 1024);

        if (mb >= 1024) {
            return `${(mb / 1024).toFixed(2)} GB`;
        }

        return `${mb.toFixed(2)} MB`;
    };

    const formatDate = date => {
        if (!date) return "—";

        const parsed = new Date(date);

        return Number.isNaN(parsed.getTime())
            ? date
            : parsed.toLocaleString();
    };

    const getFileIcon = recording => {
        const type = getFileType(recording).toLowerCase();

        if (type === "audio") return <Music size={21} />;
        if (type === "video") return <Video size={21} />;

        return <File size={21} />;
    };

    const getStatusClass = status => {
        const value = normalizeStatus(status);

        if (value.includes("completed")) return "storage-completed";
        if (value.includes("processing")) return "storage-processing";
        if (value.includes("pending")) return "storage-pending";
        if (value.includes("failed")) return "storage-failed";

        return "storage-default";
    };

    const handleDelete = async () => {
        if (deleteId === null) return;

        try {
            setDeleting(true);

            await deleteRecording(deleteId);

            setRecordings(previous =>
                previous.filter(
                    recording => String(recording.id) !== String(deleteId)
                )
            );

            setDeleteId(null);
            setSelectedRecording(null);
            setNotification("Recording deleted successfully.");

            setTimeout(() => setNotification(""), 3000);
        } catch (err) {
            console.error("Failed to delete recording:", err);
            setNotification(
                err.response?.data?.message ||
                "Failed to delete recording. Please try again."
            );

            setTimeout(() => setNotification(""), 4000);
        } finally {
            setDeleting(false);
        }
    };

    return (
        <Layout userRole="admin">
            <div className="admin-storage-page">

                <div className="storage-page-header">
                    <div>
                        <span className="storage-eyebrow">ADMINISTRATION</span>
                        <h1>Storage Management</h1>
                        <p>
                            Monitor recording records and manage application storage.
                        </p>
                    </div>

                    <div className="storage-header-icon">
                        <HardDrive size={25} />
                    </div>
                </div>

                {error && (
                    <div className="storage-info-message">
                        <AlertCircle size={17} />
                        <span>{error}</span>
                        <button onClick={loadStorageData}>Retry</button>
                    </div>
                )}

                {/* Statistics */}
                <div className="storage-stats-grid">

                    <div className="storage-stat-card">
                        <div className="storage-stat-icon purple">
                            <Database size={22} />
                        </div>
                        <div>
                            <p>Total Recordings</p>
                            <h2>{loading ? "..." : recordings.length}</h2>
                            <span>Uploaded recording records</span>
                        </div>
                    </div>

                    <div className="storage-stat-card">
                        <div className="storage-stat-icon blue">
                            <HardDrive size={22} />
                        </div>
                        <div>
                            <p>Storage Used</p>
                            <h2>{loading ? "..." : formatSize(stats.totalSize)}</h2>
                            <span>Based on saved file sizes</span>
                        </div>
                    </div>

                    <div className="storage-stat-card">
                        <div className="storage-stat-icon green">
                            <Music size={22} />
                        </div>
                        <div>
                            <p>Audio Recordings</p>
                            <h2>{loading ? "..." : stats.audioCount}</h2>
                            <span>Audio file records</span>
                        </div>
                    </div>

                    <div className="storage-stat-card">
                        <div className="storage-stat-icon orange">
                            <Video size={22} />
                        </div>
                        <div>
                            <p>Video Recordings</p>
                            <h2>{loading ? "..." : stats.videoCount}</h2>
                            <span>Video file records</span>
                        </div>
                    </div>

                </div>

                {/* Storage summary */}
                <div className="storage-summary-card">
                    <div className="storage-summary-heading">
                        <div className="storage-summary-icon">
                            <HardDrive size={22} />
                        </div>
                        <div>
                            <h3>Storage Overview</h3>
                            <p>Current recording metadata summary</p>
                        </div>
                    </div>

                    <div className="storage-summary-details">
                        <div>
                            <span>Total storage used</span>
                            <strong>{formatSize(stats.totalSize)}</strong>
                        </div>
                        <div>
                            <span>Audio files</span>
                            <strong>{stats.audioCount}</strong>
                        </div>
                        <div>
                            <span>Video files</span>
                            <strong>{stats.videoCount}</strong>
                        </div>
                        <div>
                            <span>Pending records</span>
                            <strong>{stats.pendingCount}</strong>
                        </div>
                        <div>
                            <span>Completed records</span>
                            <strong>{stats.completedCount}</strong>
                        </div>
                    </div>

                    <div className="storage-info-message">
                        <AlertCircle size={17} />
                        <span>
                            Recording information is loaded from the backend.
                            Storage usage is calculated from the file sizes
                            returned by the recording API.
                        </span>
                    </div>
                </div>

                {/* Recordings table */}
                <div className="storage-recordings-card">

                    <div className="storage-table-heading">
                        <div>
                            <h3>Recording Records</h3>
                            <p>View and manage uploaded recording information.</p>
                        </div>
                        <span className="storage-record-count">
                            {filteredRecordings.length} records
                        </span>
                    </div>

                    <div className="storage-filters">
                        <div className="storage-search">
                            <Search size={18} />
                            <input
                                type="text"
                                placeholder="Search file or meeting..."
                                value={search}
                                onChange={e => setSearch(e.target.value)}
                            />
                        </div>

                        <select
                            value={typeFilter}
                            onChange={e => setTypeFilter(e.target.value)}
                        >
                            <option value="All">All File Types</option>
                            <option value="Audio">Audio</option>
                            <option value="Video">Video</option>
                        </select>

                        <select
                            value={statusFilter}
                            onChange={e => setStatusFilter(e.target.value)}
                        >
                            <option value="All">All Statuses</option>
                            <option value="Pending Processing">Pending Processing</option>
                            <option value="Processing">Processing</option>
                            <option value="Completed">Completed</option>
                        </select>
                    </div>

                    <div className="storage-table-wrapper">
                        <table className="storage-table">
                            <thead>
                                <tr>
                                    <th>File Information</th>
                                    <th>Meeting</th>
                                    <th>Type</th>
                                    <th>Size</th>
                                    <th>Uploaded</th>
                                    <th>Status</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>

                            <tbody>
                                {loading ? (
                                    <tr>
                                        <td colSpan="7">
                                            <div className="storage-empty-state">
                                                <HardDrive size={35} />
                                                <h3>Loading recordings...</h3>
                                            </div>
                                        </td>
                                    </tr>
                                ) : filteredRecordings.length > 0 ? (
                                    filteredRecordings.map(recording => (
                                        <tr key={recording.id}>
                                            <td>
                                                <div className="storage-file-cell">
                                                    <div className="storage-file-icon">
                                                        {getFileIcon(recording)}
                                                    </div>
                                                    <div>
                                                        <strong>{recording.fileName}</strong>
                                                        <span>
                                                            {recording.mimeType || "Unknown format"}
                                                        </span>
                                                    </div>
                                                </div>
                                            </td>

                                            <td>
                                                <span className="storage-meeting-name">
                                                    {recording.meetingTitle || "Not linked"}
                                                </span>
                                            </td>

                                            <td>
                                                <span className="storage-type">
                                                    {recording.fileType || "Unknown"}
                                                </span>
                                            </td>

                                            <td>
                                                {formatSize(Number(recording.fileSize) || 0)}
                                            </td>

                                            <td>{formatDate(recording.uploadedAt)}</td>

                                            <td>
                                                <span className={`storage-status ${getStatusClass(recording.status)}`}>
                                                    {String(recording.status || "Pending").replaceAll("_", " ")}
                                                </span>
                                            </td>

                                            <td>
                                                <div className="storage-action-buttons">
                                                    <button
                                                        className="storage-view-btn"
                                                        title="View details"
                                                        onClick={() => setSelectedRecording(recording)}
                                                    >
                                                        <Eye size={17} />
                                                    </button>

                                                    <button
                                                        className="storage-delete-btn"
                                                        title="Delete record"
                                                        onClick={() => setDeleteId(recording.id)}
                                                    >
                                                        <Trash2 size={17} />
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td colSpan="7">
                                            <div className="storage-empty-state">
                                                <HardDrive size={35} />
                                                <h3>No recordings found</h3>
                                                <p>
                                                    Upload a recording or change your search filters.
                                                </p>
                                            </div>
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* Recording details modal */}
                {selectedRecording && (
                    <div
                        className="storage-modal-overlay"
                        onClick={() => setSelectedRecording(null)}
                    >
                        <div
                            className="storage-modal"
                            onClick={e => e.stopPropagation()}
                        >
                            <div className="storage-modal-header">
                                <div>
                                    <h2>Recording Details</h2>
                                    <p>Uploaded recording information</p>
                                </div>
                                <button onClick={() => setSelectedRecording(null)}>
                                    <X size={21} />
                                </button>
                            </div>

                            <div className="storage-modal-file">
                                <div className="storage-file-icon large">
                                    {getFileIcon(selectedRecording)}
                                </div>
                                <div>
                                    <strong>{selectedRecording.fileName}</strong>
                                    <span>
                                        {selectedRecording.mimeType || "Unknown format"}
                                    </span>
                                </div>
                            </div>

                            <div className="storage-detail-list">
                                <div>
                                    <span>Meeting</span>
                                    <strong>{selectedRecording.meetingTitle || "Not linked"}</strong>
                                </div>
                                <div>
                                    <span>File type</span>
                                    <strong>{selectedRecording.fileType || "Unknown"}</strong>
                                </div>
                                <div>
                                    <span>File size</span>
                                    <strong>{formatSize(Number(selectedRecording.fileSize) || 0)}</strong>
                                </div>
                                <div>
                                    <span>Status</span>
                                    <strong>{selectedRecording.status || "Pending"}</strong>
                                </div>
                                <div>
                                    <span>Uploaded at</span>
                                    <strong>{formatDate(selectedRecording.uploadedAt)}</strong>
                                </div>
                                <div>
                                    <span>Description</span>
                                    <strong>{selectedRecording.description || "No description"}</strong>
                                </div>
                            </div>

                            <div className="storage-modal-footer">
                                <button
                                    className="storage-modal-delete"
                                    onClick={() => setDeleteId(selectedRecording.id)}
                                >
                                    <Trash2 size={16} />
                                    Delete Record
                                </button>
                                <button
                                    className="storage-modal-close"
                                    onClick={() => setSelectedRecording(null)}
                                >
                                    Close
                                </button>
                            </div>
                        </div>
                    </div>
                )}

                {/* Delete confirmation */}
                {deleteId !== null && (
                    <div className="storage-modal-overlay">
                        <div className="storage-confirm-modal">
                            <div className="storage-delete-warning">
                                <Trash2 size={24} />
                            </div>
                            <h3>Delete Recording?</h3>
                            <p>
                                This will delete the recording through the backend.
                                This action cannot be undone.
                            </p>

                            <div className="storage-confirm-actions">
                                <button
                                    className="storage-cancel-btn"
                                    onClick={() => setDeleteId(null)}
                                    disabled={deleting}
                                >
                                    Cancel
                                </button>
                                <button
                                    className="storage-confirm-delete-btn"
                                    onClick={handleDelete}
                                    disabled={deleting}
                                >
                                    {deleting ? "Deleting..." : "Delete"}
                                </button>
                            </div>
                        </div>
                    </div>
                )}

                {notification && (
                    <div className="storage-notification">
                        <Upload size={17} />
                        {notification}
                    </div>
                )}

            </div>
        </Layout>
    );
}

export default AdminStorage;