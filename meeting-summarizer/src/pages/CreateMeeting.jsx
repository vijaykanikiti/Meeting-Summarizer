import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { CalendarDays, Clock, Users, Video, Mic, ArrowLeft, Save } from "lucide-react";
import Layout from "../components/Layout";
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
    };

    const handleSubmit = (e) => {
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

        const participantNames = formData.participants
            .split(",")
            .map((name) => name.trim())
            .filter(Boolean);

        const newMeeting = {
            id: Date.now(),
            title: formData.title.trim(),
            description: formData.description.trim(),
            date: formData.date,
            time: formData.time,
            type: formData.meetingType,
            participants: participantNames.length,
            participantNames,
            agenda: formData.agenda.trim(),
            status: "Scheduled"
        };

        try {
            const savedMeetings = JSON.parse(
                localStorage.getItem("meetmind-meetings") || "[]"
            );

            localStorage.setItem(
                "meetmind-meetings",
                JSON.stringify([newMeeting, ...savedMeetings])
            );

            navigate("/organizer/meetings");
        } catch {
            setError("Unable to save the meeting. Please try again.");
        }
    };

    return (
        <Layout userRole="organizer">
            <div className="create-meeting-page">
                <div className="create-meeting-header">
                    <div>
                        <button
                            className="back-button"
                            onClick={() => navigate("/organizer/meetings")}
                            type="button"
                        >
                            <ArrowLeft size={18} />
                            Back to Meetings
                        </button>

                        <h1>Create New Meeting</h1>
                        <p>Schedule a meeting and organize your team discussion.</p>
                    </div>
                </div>

                <form className="meeting-form" onSubmit={handleSubmit}>
                    <div className="form-section">
                        <div className="section-heading">
                            <div className="section-icon">
                                <CalendarDays size={21} />
                            </div>
                            <div>
                                <h2>Meeting Information</h2>
                                <p>Enter the basic details of your meeting.</p>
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
                                    <CalendarDays size={15} /> Meeting Date *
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
                                    <Clock size={15} /> Meeting Time *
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

                    <div className="form-section">
                        <div className="section-heading">
                            <div className="section-icon">
                                <Video size={21} />
                            </div>
                            <div>
                                <h2>Meeting Type</h2>
                                <p>Choose how the meeting will take place.</p>
                            </div>
                        </div>

                        <div className="meeting-type-options">
                            <button
                                type="button"
                                className={`meeting-type-card ${formData.meetingType === "Video" ? "selected" : ""}`}
                                onClick={() =>
                                    setFormData((prev) => ({
                                        ...prev,
                                        meetingType: "Video"
                                    }))
                                }
                            >
                                <Video size={24} />
                                <strong>Video Meeting</strong>
                                <span>Face-to-face online discussion</span>
                            </button>

                            <button
                                type="button"
                                className={`meeting-type-card ${formData.meetingType === "Audio" ? "selected" : ""}`}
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

                    <div className="form-section">
                        <div className="section-heading">
                            <div className="section-icon">
                                <Users size={21} />
                            </div>
                            <div>
                                <h2>Participants & Agenda</h2>
                                <p>Add team members and meeting topics.</p>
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
                            <small>Example: John, Priya, alex@example.com</small>
                        </div>

                        <div className="form-group">
                            <label>Meeting Agenda</label>
                            <textarea
                                name="agenda"
                                rows="4"
                                placeholder="1. Project updates&#10;2. Discussion topics&#10;3. Next steps"
                                value={formData.agenda}
                                onChange={handleChange}
                            />
                        </div>
                    </div>

                    {error && <div className="meeting-form-error">{error}</div>}

                    <div className="meeting-form-actions">
                        <button
                            type="button"
                            className="cancel-meeting-btn"
                            onClick={() => navigate("/organizer/meetings")}
                        >
                            Cancel
                        </button>

                        <button type="submit" className="save-meeting-btn">
                            <Save size={18} />
                            Save Meeting
                        </button>
                    </div>
                </form>
            </div>
        </Layout>
    );
}

export default CreateMeeting;