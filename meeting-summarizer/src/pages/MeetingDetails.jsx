import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
    ArrowLeft,
    CalendarDays,
    Clock,
    Users,
    Video,
    Mic,
    FileText,
    Edit,
    UserCircle
} from "lucide-react";

import Layout from "../components/Layout";
import "../css/MeetingDetails.css";

function MeetingDetails() {
    const { id } = useParams();
    const navigate = useNavigate();

    const [meeting, setMeeting] = useState(null);

    useEffect(() => {
        try {
            const savedMeetings = JSON.parse(
                localStorage.getItem("meetmind-meetings") || "[]"
            );

            const selectedMeeting = savedMeetings.find(
                (item) => String(item.id) === String(id)
            );

            setMeeting(selectedMeeting || null);
        } catch {
            setMeeting(null);
        }
    }, [id]);

    if (!meeting) {
        return (
            <Layout userRole="organizer">
                <div className="meeting-not-found">
                    <FileText size={48} />
                    <h2>Meeting Not Found</h2>
                    <p>This meeting does not exist or may have been removed.</p>
                    <button onClick={() => navigate("/organizer/meetings")}>
                        <ArrowLeft size={17} />
                        Back to Meetings
                    </button>
                </div>
            </Layout>
        );
    }

    const participantNames = Array.isArray(meeting.participantNames)
        ? meeting.participantNames
        : [];

    const formattedDate = meeting.date
        ? new Date(`${meeting.date}T00:00:00`).toLocaleDateString("en-IN", {
              day: "numeric",
              month: "long",
              year: "numeric"
          })
        : "Not specified";

    const formattedTime = meeting.time
        ? new Date(`2000-01-01T${meeting.time}`).toLocaleTimeString("en-IN", {
              hour: "2-digit",
              minute: "2-digit"
          })
        : "Not specified";

    const handleEdit = () => {
        navigate("/organizer/meetings", {
            state: { editMeetingId: meeting.id }
        });
    };

    return (
        <Layout userRole="organizer">
            <div className="meeting-details-page">
                <div className="details-topbar">
                    <button
                        className="details-back-btn"
                        onClick={() => navigate("/organizer/meetings")}
                    >
                        <ArrowLeft size={18} />
                        Back to Meetings
                    </button>

                    <button className="details-edit-btn" onClick={handleEdit}>
                        <Edit size={17} />
                        Edit Meeting
                    </button>
                </div>

                <div className="meeting-details-heading">
                    <div>
                        <span className="details-label">MEETING DETAILS</span>
                        <h1>{meeting.title}</h1>
                        <p>
                            {meeting.description ||
                                "No meeting description provided."}
                        </p>
                    </div>

                    <span
                        className={`details-status ${
                            meeting.status?.toLowerCase() || "scheduled"
                        }`}
                    >
                        {meeting.status || "Scheduled"}
                    </span>
                </div>

                <div className="meeting-info-grid">
                    <div className="meeting-info-card">
                        <div className="info-card-icon purple">
                            <CalendarDays size={21} />
                        </div>
                        <div>
                            <span>Meeting Date</span>
                            <strong>{formattedDate}</strong>
                        </div>
                    </div>

                    <div className="meeting-info-card">
                        <div className="info-card-icon blue">
                            <Clock size={21} />
                        </div>
                        <div>
                            <span>Meeting Time</span>
                            <strong>{formattedTime}</strong>
                        </div>
                    </div>

                    <div className="meeting-info-card">
                        <div className="info-card-icon green">
                            {meeting.type === "Audio" ? (
                                <Mic size={21} />
                            ) : (
                                <Video size={21} />
                            )}
                        </div>
                        <div>
                            <span>Meeting Type</span>
                            <strong>{meeting.type || "Video"}</strong>
                        </div>
                    </div>

                    <div className="meeting-info-card">
                        <div className="info-card-icon orange">
                            <Users size={21} />
                        </div>
                        <div>
                            <span>Participants</span>
                            <strong>{meeting.participants || 0} Members</strong>
                        </div>
                    </div>
                </div>

                <div className="meeting-details-content">
                    <section className="details-section">
                        <div className="details-section-heading">
                            <Users size={20} />
                            <h2>Participants</h2>
                        </div>

                        {participantNames.length > 0 ? (
                            <div className="participant-list">
                                {participantNames.map((person, index) => (
                                    <div
                                        className="participant-item"
                                        key={`${person}-${index}`}
                                    >
                                        <div className="participant-avatar">
                                            <UserCircle size={22} />
                                        </div>
                                        <span>{person}</span>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <p className="empty-details">
                                No participant names have been added.
                            </p>
                        )}
                    </section>

                    <section className="details-section">
                        <div className="details-section-heading">
                            <FileText size={20} />
                            <h2>Meeting Agenda</h2>
                        </div>

                        {meeting.agenda ? (
                            <div className="agenda-content">
                                {meeting.agenda.split("\n").map((line, index) => (
                                    <p key={index}>{line || " "}</p>
                                ))}
                            </div>
                        ) : (
                            <p className="empty-details">
                                No agenda has been added for this meeting.
                            </p>
                        )}
                    </section>
                </div>
            </div>
        </Layout>
    );
}

export default MeetingDetails;