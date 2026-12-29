
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
    UploadCloud,
    FileAudio,
    FileVideo,
    X,
    CheckCircle,
    Music,
    Video,
    FileText,
    ArrowLeft,
    Trash2
} from "lucide-react";

import Layout from "../components/Layout";
import { getAllMeetings } from "../api/meetingApi";
import { uploadRecording } from "../api/recordingApi";
import "../css/UploadRecording.css";

function UploadRecording() {
    const navigate = useNavigate();

    const [file, setFile] = useState(null);
    const [meetingId, setMeetingId] = useState("");
    const [description, setDescription] = useState("");
    const [meetings, setMeetings] = useState([]);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [dragActive, setDragActive] = useState(false);
    const [previewUrl, setPreviewUrl] = useState("");
    const [uploading, setUploading] = useState(false);
    const [uploadProgress, setUploadProgress] = useState(0);

    const MAX_FILE_SIZE = 500 * 1024 * 1024;

    // Load meetings from backend
    useEffect(() => {
        const loadMeetings = async () => {
            try {
                const response = await getAllMeetings();

                const meetingList = Array.isArray(response)
                    ? response
                    : response?.data || [];

                setMeetings(meetingList);
            } catch (err) {
                console.error("Error loading meetings:", err);
                setError("Unable to load meetings from the backend.");
            }
        };

        loadMeetings();
    }, []);

    // Create and clean up recording preview
    useEffect(() => {
        if (!file) {
            setPreviewUrl("");
            return;
        }

        const url = URL.createObjectURL(file);
        setPreviewUrl(url);

        return () => URL.revokeObjectURL(url);
    }, [file]);

    const isValidFile = (selectedFile) => {
        if (!selectedFile) return false;

        const allowedExtensions = [
            "mp3", "wav", "m4a", "aac", "ogg",
            "mp4", "mov", "webm", "avi", "mkv"
        ];

        const extension = selectedFile.name
            .split(".")
            .pop()
            .toLowerCase();

        const validMime =
            selectedFile.type.startsWith("audio/") ||
            selectedFile.type.startsWith("video/");

        return validMime || allowedExtensions.includes(extension);
    };

    const handleFile = (selectedFile) => {
        if (uploading) return;

        setError("");
        setSuccess("");

        if (!selectedFile) return;

        if (!isValidFile(selectedFile)) {
            setFile(null);
            setError("Please select a supported audio or video file.");
            return;
        }

        if (selectedFile.size > MAX_FILE_SIZE) {
            setFile(null);
            setError("File size must be less than 500 MB.");
            return;
        }

        setFile(selectedFile);
    };

    const handleFileChange = (e) => {
        handleFile(e.target.files?.[0]);
        e.target.value = "";
    };

    const handleDrop = (e) => {
        e.preventDefault();
        setDragActive(false);
        handleFile(e.dataTransfer.files?.[0]);
    };

    const formatFileSize = (bytes) => {
        if (bytes < 1024 * 1024) {
            return `${(bytes / 1024).toFixed(1)} KB`;
        }

        return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
    };

    const getFileType = (selectedFile) => {
        if (!selectedFile) return "";

        if (selectedFile.type.startsWith("audio/")) return "Audio";
        if (selectedFile.type.startsWith("video/")) return "Video";

        const extension = selectedFile.name
            .split(".")
            .pop()
            .toLowerCase();

        return ["mp3", "wav", "m4a", "aac", "ogg"].includes(extension)
            ? "Audio"
            : "Video";
    };

    // Upload recording to Spring Boot
    const handleSubmit = async (e) => {
        e.preventDefault();

        setError("");
        setSuccess("");
        setUploadProgress(0);

        if (!file) {
            setError("Please select an audio or video recording.");
            return;
        }

        try {
            setUploading(true);

            const response = await uploadRecording(
                file,
                meetingId,
                description.trim(),
                (progress) => setUploadProgress(progress)
            );

            setSuccess(
                response?.message ||
                "Recording uploaded successfully!"
            );

            setFile(null);
            setMeetingId("");
            setDescription("");
            setUploadProgress(100);
        } catch (err) {
            console.error("Recording upload error:", err);

            const backendMessage =
                err.response?.data?.message ||
                err.response?.data?.error ||
                err.response?.data;

            setError(
                typeof backendMessage === "string"
                    ? backendMessage
                    : "Recording upload failed. Please check the backend and try again."
            );
        } finally {
            setUploading(false);
        }
    };

    return (
        <Layout userRole="organizer">
            <div className="upload-recording-page">

                {/* HEADER */}
                <div className="upload-page-header">
                    <div>
                        <button
                            className="upload-back-btn"
                            type="button"
                            onClick={() => navigate("/organizer")}
                            disabled={uploading}
                        >
                            <ArrowLeft size={17} />
                            Back to Dashboard
                        </button>

                        <h1>Upload Recording</h1>
                        <p>
                            Upload your meeting audio or video to prepare it
                            for AI-powered transcription and analysis.
                        </p>
                    </div>
                </div>

                <div className="upload-recording-layout">

                    {/* UPLOAD FORM */}
                    <form
                        className="upload-recording-form"
                        onSubmit={handleSubmit}
                    >
                        <div className="upload-section-card">
                            <div className="upload-section-heading">
                                <div className="upload-heading-icon">
                                    <UploadCloud size={22} />
                                </div>

                                <div>
                                    <h2>Select Recording</h2>
                                    <p>
                                        Choose an audio or video file from
                                        your device.
                                    </p>
                                </div>
                            </div>

                            {!file ? (
                                <label
                                    className={`recording-dropzone ${
                                        dragActive ? "drag-active" : ""
                                    }`}
                                    onDragOver={(e) => {
                                        e.preventDefault();
                                        if (!uploading) setDragActive(true);
                                    }}
                                    onDragLeave={() => setDragActive(false)}
                                    onDrop={handleDrop}
                                >
                                    <input
                                        type="file"
                                        accept="audio/*,video/*,.mp3,.wav,.m4a,.aac,.ogg,.mp4,.mov,.webm,.avi,.mkv"
                                        onChange={handleFileChange}
                                        disabled={uploading}
                                    />

                                    <div className="dropzone-icon">
                                        <UploadCloud size={35} />
                                    </div>

                                    <h3>
                                        Drag and drop your recording here
                                    </h3>

                                    <p>or click to browse files</p>

                                    <span className="browse-file-btn">
                                        Browse Files
                                    </span>

                                    <small>
                                        Audio: MP3, WAV, M4A, AAC, OGG
                                        <br />
                                        Video: MP4, MOV, WEBM, AVI, MKV
                                        <br />
                                        Maximum file size: 500 MB
                                    </small>
                                </label>
                            ) : (
                                <div className="selected-recording">
                                    <div className="selected-file-icon">
                                        {getFileType(file) === "Audio" ? (
                                            <FileAudio size={30} />
                                        ) : (
                                            <FileVideo size={30} />
                                        )}
                                    </div>

                                    <div className="selected-file-info">
                                        <strong>{file.name}</strong>
                                        <span>
                                            {formatFileSize(file.size)} ·{" "}
                                            {getFileType(file)} file
                                        </span>
                                    </div>

                                    <button
                                        type="button"
                                        className="remove-selected-file"
                                        onClick={() => setFile(null)}
                                        title="Remove file"
                                        disabled={uploading}
                                    >
                                        <Trash2 size={19} />
                                    </button>
                                </div>
                            )}
                        </div>

                        {/* PREVIEW */}
                        {file && previewUrl && (
                            <div className="upload-section-card">
                                <div className="upload-section-heading">
                                    <div className="upload-heading-icon">
                                        {getFileType(file) === "Audio" ? (
                                            <Music size={21} />
                                        ) : (
                                            <Video size={21} />
                                        )}
                                    </div>

                                    <div>
                                        <h2>Recording Preview</h2>
                                        <p>
                                            Check your selected recording
                                            before uploading.
                                        </p>
                                    </div>
                                </div>

                                <div className="recording-preview">
                                    {getFileType(file) === "Audio" ? (
                                        <audio
                                            controls
                                            src={previewUrl}
                                            className="audio-preview"
                                        >
                                            Your browser does not support
                                            audio playback.
                                        </audio>
                                    ) : (
                                        <video
                                            controls
                                            src={previewUrl}
                                            className="video-preview"
                                        >
                                            Your browser does not support
                                            video playback.
                                        </video>
                                    )}
                                </div>
                            </div>
                        )}

                        {/* MEETING DETAILS */}
                        <div className="upload-section-card">
                            <div className="upload-section-heading">
                                <div className="upload-heading-icon">
                                    <FileText size={21} />
                                </div>

                                <div>
                                    <h2>Recording Information</h2>
                                    <p>
                                        Connect the recording to a meeting
                                        and add a description.
                                    </p>
                                </div>
                            </div>

                            <div className="upload-form-group">
                                <label>Select Meeting</label>

                                <select
                                    value={meetingId}
                                    onChange={(e) =>
                                        setMeetingId(e.target.value)
                                    }
                                    disabled={uploading}
                                >
                                    <option value="">
                                        General Recording / No Meeting
                                    </option>

                                    {meetings.map((meeting) => (
                                        <option
                                            key={meeting.id}
                                            value={meeting.id}
                                        >
                                            {meeting.title}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div className="upload-form-group">
                                <label>Recording Description</label>

                                <textarea
                                    rows="4"
                                    placeholder="Enter a short description about this recording..."
                                    value={description}
                                    onChange={(e) =>
                                        setDescription(e.target.value)
                                    }
                                    disabled={uploading}
                                />
                            </div>
                        </div>

                        {/* UPLOAD PROGRESS */}
                        {uploading && (
                            <div className="upload-section-card">
                                <p>
                                    Uploading recording: {uploadProgress}%
                                </p>

                                <progress
                                    value={uploadProgress}
                                    max="100"
                                    style={{ width: "100%" }}
                                />
                            </div>
                        )}

                        {/* MESSAGES */}
                        {error && (
                            <div className="upload-error-message">
                                <X size={18} />
                                {error}
                            </div>
                        )}

                        {success && (
                            <div className="upload-success-message">
                                <CheckCircle size={19} />
                                <span>{success}</span>
                            </div>
                        )}

                        {/* ACTIONS */}
                        <div className="upload-form-actions">
                            <button
                                type="button"
                                className="upload-cancel-btn"
                                onClick={() => navigate("/organizer")}
                                disabled={uploading}
                            >
                                Cancel
                            </button>

                            <button
                                type="submit"
                                className="upload-submit-btn"
                                disabled={uploading}
                            >
                                <UploadCloud size={18} />
                                {uploading
                                    ? `Uploading ${uploadProgress}%`
                                    : "Upload Recording"}
                            </button>
                        </div>
                    </form>

                    {/* INFORMATION PANEL */}
                    <aside className="upload-info-panel">
                        <div className="upload-info-card">
                            <div className="upload-info-icon">
                                <CheckCircle size={23} />
                            </div>

                            <h3>Supported Formats</h3>

                            <p>
                                Upload common audio and video recording
                                formats for meeting analysis.
                            </p>

                            <div className="supported-format">
                                <FileAudio size={19} />
                                <div>
                                    <strong>Audio Files</strong>
                                    <span>MP3, WAV, M4A, AAC, OGG</span>
                                </div>
                            </div>

                            <div className="supported-format">
                                <FileVideo size={19} />
                                <div>
                                    <strong>Video Files</strong>
                                    <span>MP4, MOV, WEBM, AVI, MKV</span>
                                </div>
                            </div>
                        </div>

                        <div className="upload-process-card">
                            <h3>AI Processing Workflow</h3>
                            <p>
                                After uploading, your recording can be
                                processed through these steps.
                            </p>

                            <div className="process-step">
                                <span>1</span>
                                <div>
                                    <strong>Upload Recording</strong>
                                    <small>Select and upload your meeting file.</small>
                                </div>
                            </div>

                            <div className="process-step">
                                <span>2</span>
                                <div>
                                    <strong>Speech to Text</strong>
                                    <small>Convert speech into a transcript.</small>
                                </div>
                            </div>

                            <div className="process-step">
                                <span>3</span>
                                <div>
                                    <strong>AI Analysis</strong>
                                    <small>Identify topics and decisions.</small>
                                </div>
                            </div>

                            <div className="process-step">
                                <span>4</span>
                                <div>
                                    <strong>Generate Summary</strong>
                                    <small>Create summaries and action items.</small>
                                </div>
                            </div>
                        </div>
                    </aside>
                </div>
            </div>
        </Layout>
    );
}

export default UploadRecording;