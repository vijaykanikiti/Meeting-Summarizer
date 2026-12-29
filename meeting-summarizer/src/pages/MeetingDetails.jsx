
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
import { getMeetingById } from "../api/meetingApi";
import "../css/MeetingDetails.css";

function MeetingDetails() {
    const { id } = useParams();
    const navigate = useNavigate();

    const [meeting, setMeeting] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    // Load meeting details from backend
    useEffect(() => {
        let isMounted = true;

        const loadMeeting = async () => {
            try {
                setLoading(true);
                setError("");

                const response = await getMeetingById(id);

                // Support both direct response and wrapped response
                const meetingData = response?.data || response;

                if (isMounted) {
                    setMeeting(meetingData || null);
                }
            } catch (err) {
                console.error("Error loading meeting:", err);

                if (isMounted) {
                    setMeeting(null);
                    setError(
                        err.response?.data?.message ||
                        "Unable to load meeting details. Please try again."
                    );
                }
            } finally {
                if (isMounted) {
                    setLoading(false);
                }
            }
        };

        loadMeeting();

        return () => {
            isMounted = false;
        };
    }, [id]);

    // Loading screen
    if (loading) {
        return (
            <Layout userRole="organizer">
                <div className="meeting-not-found">
                    <p>Loading meeting details...</p>
                </div>
            </Layout>
        );
    }

    // Meeting not found or API error
    if (!meeting) {
        return (
            <Layout userRole="organizer">
                <div className="meeting-not-found">
                    <FileText size={48} />
                    <h2>Meeting Not Found</h2>
                    <p>
                        {error ||
                            "This meeting does not exist or may have been removed."}
                    </p>

                    <button onClick={() => navigate("/organizer/meetings")}>
                        <ArrowLeft size={17} />
                        Back to Meetings
                    </button>
                </div>
            </Layout>
        );
    }

    // Backend may return participants as strings or objects
    const participants = Array.isArray(meeting.participants)
        ? meeting.participants
        : Array.isArray(meeting.participantNames)
        ? meeting.participantNames
        : [];

    const participantNames = participants.map((person) => {
        if (typeof person === "string") {
            return person;
        }

        return (
            person?.name ||
            person?.fullName ||
            person?.email ||
            "Unknown Participant"
        );
    });

    // Read meeting date
    const meetingDate = meeting.meetingDate || meeting.date || "";

    const dateOnly = meetingDate
        ? String(meetingDate).split("T")[0]
        : "";

    const formattedDate = dateOnly
        ? new Date(`${dateOnly}T00:00:00`).toLocaleDateString("en-IN", {
              day: "numeric",
              month: "long",
              year: "numeric"
          })
        : "Not specified";

    // Read meeting time
    const meetingTime =
        meeting.meetingTime ||
        meeting.time ||
        (String(meetingDate).includes("T")
            ? String(meetingDate).split("T")[1]
            : "");

    const formattedTime = meetingTime
        ? new Date(`2000-01-01T${meetingTime}`).toLocaleTimeString("en-IN", {
              hour: "2-digit",
              minute: "2-digit"
          })
        : "Not specified";

    // Meeting type
    const meetingType = meeting.meetingType || meeting.type || "Video";

    // Extract agenda from description if it was saved there
    const fullDescription = meeting.description || "";
    const agendaMatch = fullDescription.match(
        /(?:^|\n)Agenda:\s*([\s\S]*)$/i
    );

    const agenda = meeting.agenda || (agendaMatch ? agendaMatch[1].trim() : "");

    const description = agendaMatch
        ? fullDescription.substring(0, agendaMatch.index).trim()
        : fullDescription;

    const status = meeting.status || "SCHEDULED";
    const statusClass = String(status).toLowerCase().replace(/\s+/g, "-");
    const displayStatus = String(status)
        .toLowerCase()
        .replace(/_/g, " ")
        .replace(/\b\w/g, (letter) => letter.toUpperCase());

    const participantCount =
        meeting.participantCount ??
        (participants.length || meeting.participantsCount || 0);

    const handleEdit = () => {
        navigate("/organizer/meetings", {
            state: { editMeetingId: meeting.id || id }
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

                    <button
                        className="details-edit-btn"
                        onClick={handleEdit}
                    >
                        <Edit size={17} />
                        Edit Meeting
                    </button>
                </div>

                <div className="meeting-details-heading">
                    <div>
                        <span className="details-label">MEETING DETAILS</span>

                        <h1>{meeting.title || "Untitled Meeting"}</h1>

                        <p>
                            {description ||
                                "No meeting description provided."}
                        </p>
                    </div>

                    <span className={`details-status ${statusClass}`}>
                        {displayStatus}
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
                            {meetingType.toLowerCase() === "audio" ? (
                                <Mic size={21} />
                            ) : (
                                <Video size={21} />
                            )}
                        </div>

                        <div>
                            <span>Meeting Type</span>
                            <strong>{meetingType}</strong>
                        </div>
                    </div>

                    <div className="meeting-info-card">
                        <div className="info-card-icon orange">
                            <Users size={21} />
                        </div>

                        <div>
                            <span>Participants</span>
                            <strong>{participantCount} Members</strong>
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

                        {agenda ? (
                            <div className="agenda-content">
                                {agenda.split("\n").map((line, index) => (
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
