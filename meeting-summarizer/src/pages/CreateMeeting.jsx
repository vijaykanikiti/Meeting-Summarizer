
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
    CalendarDays,
    Clock,
    Users,
    Video,
    Mic,
    ArrowLeft,
    Save
} from "lucide-react";

import Layout from "../components/Layout";
import { createMeeting } from "../api/meetingApi";
import "../css/CreateMeeting.css";

function CreateMeeting() {
    const navigate = useNavigate();

    const [formData, setFormData] = useState({
        title: "",
        description: "",
        date: "",
        time: "",
        meetingType: "Video",
        participants: "",
        agenda: ""
    });

    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [loading, setLoading] = useState(false);

    const today = new Date();

    const minDate = [
        today.getFullYear(),
        String(today.getMonth() + 1).padStart(2, "0"),
        String(today.getDate()).padStart(2, "0")
    ].join("-");

    const handleChange = (e) => {
        const { name, value } = e.target;

        setFormData((prev) => ({
            ...prev,
            [name]: value
        }));

        setError("");
        setSuccess("");
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!formData.title.trim()) {
            setError("Please enter a meeting title.");
            return;
        }

        if (!formData.date || !formData.time) {
            setError("Please select the meeting date and time.");
            return;
        }

        if (formData.date < minDate) {
            setError("Meeting date cannot be in the past.");
            return;
        }

        if (!formData.meetingType) {
            setError("Please select a meeting type.");
            return;
        }

        const participantNames = formData.participants
            .split(",")
            .map((name) => name.trim())
            .filter(Boolean);

        // Get logged-in user ID.
        let createdByUserId = null;

        try {
            const storedUser = JSON.parse(
                localStorage.getItem("user") || "{}"
            );

            createdByUserId =
                storedUser.id || storedUser.userId || null;

        } catch (err) {
            console.error("Unable to read user information:", err);
        }

        // Prepare backend request.
        const meetingData = {
            title: formData.title.trim(),

            description: [
                formData.description.trim(),
                formData.agenda.trim()
                    ? `Agenda:\n${formData.agenda.trim()}`
                    : ""
            ]
                .filter(Boolean)
                .join("\n\n"),

            meetingDate: formData.date,
            meetingTime: formData.time,
            meetingType: formData.meetingType,

            createdByUserId: createdByUserId,
            participants: participantNames,
            status: "SCHEDULED"
        };

        try {
            setLoading(true);
            setError("");
            setSuccess("");

            console.log("Meeting request:", meetingData);

            await createMeeting(meetingData);

            setSuccess("Meeting created successfully!");

            setTimeout(() => {
                navigate("/organizer/meetings");
            }, 1000);

        } catch (err) {
            console.error("Create meeting error:", err);

            setError(
                err.response?.data?.message ||
                err.response?.data?.error ||
                "Unable to create meeting. Please try again."
            );

        } finally {
            setLoading(false);
        }
    };

    return (
        <Layout userRole="organizer">
            <div className="create-meeting-page">

                {/* Header */}
                <div className="create-meeting-header">
                    <div>
                        <button
                            className="back-button"
                            type="button"
                            onClick={() =>
                                navigate("/organizer/meetings")
                            }
                        >
                            <ArrowLeft size={18} />
                            Back to Meetings
                        </button>

                        <h1>Create New Meeting</h1>
                        <p>
                            Schedule a meeting and organize your team discussion.
                        </p>
                    </div>
                </div>

                <form
                    className="meeting-form"
                    onSubmit={handleSubmit}
                >

                    {/* Meeting Information */}
                    <div className="form-section">

                        <div className="section-heading">
                            <div className="section-icon">
                                <CalendarDays size={21} />
                            </div>

                            <div>
                                <h2>Meeting Information</h2>
                                <p>
                                    Enter the basic details of your meeting.
                                </p>
                            </div>
                        </div>

                        <div className="form-group">
                            <label>Meeting Title *</label>

                            <input
                                type="text"
                                name="title"
                                placeholder="e.g. Weekly Research Discussion"
                                value={formData.title}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        <div className="form-group">
                            <label>Description</label>

                            <textarea
                                name="description"
                                rows="3"
                                placeholder="What is this meeting about?"
                                value={formData.description}
                                onChange={handleChange}
                            />
                        </div>

                        <div className="form-row">

                            <div className="form-group">
                                <label>
                                    <CalendarDays size={15} />
                                    Meeting Date *
                                </label>

                                <input
                                    type="date"
                                    name="date"
                                    min={minDate}
                                    value={formData.date}
                                    onChange={handleChange}
                                    required
                                />
                            </div>

                            <div className="form-group">
                                <label>
                                    <Clock size={15} />
                                    Meeting Time *
                                </label>

                                <input
                                    type="time"
                                    name="time"
                                    value={formData.time}
                                    onChange={handleChange}
                                    required
                                />
                            </div>

                        </div>
                    </div>

                    {/* Meeting Type */}
                    <div className="form-section">

                        <div className="section-heading">
                            <div className="section-icon">
                                <Video size={21} />
                            </div>

                            <div>
                                <h2>Meeting Type</h2>
                                <p>
                                    Choose how the meeting will take place.
                                </p>
                            </div>
                        </div>

                        <div className="meeting-type-options">

                            <button
                                type="button"
                                className={`meeting-type-card ${
                                    formData.meetingType === "Video"
                                        ? "selected"
                                        : ""
                                }`}
                                onClick={() =>
                                    setFormData((prev) => ({
                                        ...prev,
                                        meetingType: "Video"
                                    }))
                                }
                            >
                                <Video size={24} />
                                <strong>Video Meeting</strong>
                                <span>
                                    Face-to-face online discussion
                                </span>
                            </button>

                            <button
                                type="button"
                                className={`meeting-type-card ${
                                    formData.meetingType === "Audio"
                                        ? "selected"
                                        : ""
                                }`}
                                onClick={() =>
                                    setFormData((prev) => ({
                                        ...prev,
                                        meetingType: "Audio"
                                    }))
                                }
                            >
                                <Mic size={24} />
                                <strong>Audio Meeting</strong>
                                <span>Voice-only discussion</span>
                            </button>

                        </div>
                    </div>

                    {/* Participants and Agenda */}
                    <div className="form-section">

                        <div className="section-heading">
                            <div className="section-icon">
                                <Users size={21} />
                            </div>

                            <div>
                                <h2>Participants & Agenda</h2>
                                <p>
                                    Add team members and meeting topics.
                                </p>
                            </div>
                        </div>

                        <div className="form-group">
                            <label>Participants</label>

                            <input
                                type="text"
                                name="participants"
                                placeholder="Enter names or emails separated by commas"
                                value={formData.participants}
                                onChange={handleChange}
                            />

                            <small>
                                Example: John, Priya, alex@example.com
                            </small>
                        </div>

                        <div className="form-group">
                            <label>Meeting Agenda</label>

                            <textarea
                                name="agenda"
                                rows="4"
                                placeholder={"1. Project updates\n2. Discussion topics\n3. Next steps"}
                                value={formData.agenda}
                                onChange={handleChange}
                            />
                        </div>

                    </div>

                    {/* Error and Success Messages */}
                    {error && (
                        <div className="meeting-form-error">
                            {error}
                        </div>
                    )}

                    {success && (
                        <div className="meeting-form-success">
                            {success}
                        </div>
                    )}

                    {/* Form Buttons */}
                    <div className="meeting-form-actions">

                        <button
                            type="button"
                            className="cancel-meeting-btn"
                            onClick={() =>
                                navigate("/organizer/meetings")
                            }
                            disabled={loading}
                        >
                            Cancel
                        </button>

                        <button
                            type="submit"
                            className="save-meeting-btn"
                            disabled={loading}
                        >
                            <Save size={18} />
                            {loading ? "Saving..." : "Save Meeting"}
                        </button>

                    </div>

                </form>
            </div>
        </Layout>
    );
}

export default CreateMeeting;
