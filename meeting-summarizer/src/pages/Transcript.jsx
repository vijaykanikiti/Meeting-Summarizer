
import React, { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
    FileText,
    Search,
    Save,
    Copy,
    Download,
    Mic,
    User,
    Clock,
    Sparkles,
    ArrowLeft,
    CheckCircle,
    AlertCircle
} from "lucide-react";

import Layout from "../components/Layout";
import "../css/Transcript.css";

const sampleTranscript = [
    {
        id: 1,
        speaker: "John Smith",
        time: "00:00",
        text: "Good morning everyone. Welcome to today's project planning meeting."
    },
    {
        id: 2,
        speaker: "Sarah Johnson",
        time: "00:25",
        text: "Good morning. I have prepared the project progress report for today's discussion."
    },
    {
        id: 3,
        speaker: "John Smith",
        time: "00:48",
        text: "Great. Let's begin by reviewing the development progress and the remaining tasks."
    },
    {
        id: 4,
        speaker: "David Wilson",
        time: "01:15",
        text: "The frontend development is almost complete. We need another two days to finish the remaining components."
    },
    {
        id: 5,
        speaker: "Sarah Johnson",
        time: "01:52",
        text: "The backend API integration is currently in progress. We expect to complete the integration by Friday."
    },
    {
        id: 6,
        speaker: "John Smith",
        time: "02:20",
        text: "Okay. David will complete the frontend, and Sarah will coordinate the backend integration."
    },
    {
        id: 7,
        speaker: "David Wilson",
        time: "02:45",
        text: "Understood. I will share the updated frontend build with the team."
    },
    {
        id: 8,
        speaker: "John Smith",
        time: "03:10",
        text: "Thank you everyone. Let's review the progress again in our next meeting."
    }
];

function Transcript() {
    const navigate = useNavigate();
    const { id } = useParams();

    const [meetings, setMeetings] = useState([]);
    const [selectedMeetingId, setSelectedMeetingId] = useState(id || "");
    const [transcript, setTranscript] = useState(sampleTranscript);
    const [searchTerm, setSearchTerm] = useState("");
    const [saved, setSaved] = useState(false);
    const [notice, setNotice] = useState("");

    useEffect(() => {
        const savedMeetings = JSON.parse(
            localStorage.getItem("meetmind-meetings") || "[]"
        );

        setMeetings(savedMeetings);

        const storedTranscripts = JSON.parse(
            localStorage.getItem("meetmind-transcripts") || "{}"
        );

        const existing = storedTranscripts[id || selectedMeetingId];

        if (existing) {
            setTranscript(existing);
        }
    }, [id]);

    const selectedMeeting = meetings.find(
        meeting => String(meeting.id) === String(selectedMeetingId)
    );

    const filteredTranscript = useMemo(() => {
        if (!searchTerm.trim()) return transcript;

        return transcript.filter(item =>
            `${item.speaker} ${item.text}`
                .toLowerCase()
                .includes(searchTerm.toLowerCase())
        );
    }, [transcript, searchTerm]);

    const updateTranscript = (itemId, field, value) => {
        setTranscript(previous =>
            previous.map(item =>
                item.id === itemId
                    ? { ...item, [field]: value }
                    : item
            )
        );

        setSaved(false);
    };

    const saveTranscript = () => {
        if (!selectedMeetingId) {
            setNotice("Please select a meeting before saving.");
            return;
        }

        const storedTranscripts = JSON.parse(
            localStorage.getItem("meetmind-transcripts") || "{}"
        );

        storedTranscripts[selectedMeetingId] = transcript;

        localStorage.setItem(
            "meetmind-transcripts",
            JSON.stringify(storedTranscripts)
        );

        setSaved(true);
        setNotice("Transcript saved successfully.");
    };

    const copyTranscript = async () => {
        const text = transcript
            .map(item => `${item.time} ${item.speaker}: ${item.text}`)
            .join("\n");

        try {
            await navigator.clipboard.writeText(text);
            setNotice("Transcript copied to clipboard.");
        } catch {
            setNotice("Unable to copy. Please check browser permissions.");
        }
    };

    const downloadTranscript = () => {
        const text = transcript
            .map(item => `${item.time} ${item.speaker}: ${item.text}`)
            .join("\n");

        const blob = new Blob([text], { type: "text/plain" });
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");

        link.href = url;
        link.download = "meeting-transcript.txt";
        link.click();

        URL.revokeObjectURL(url);
    };

    return (
        <Layout userRole="organizer">
            <div className="transcript-page">

                <div className="transcript-header">
                    <div>
                        <button
                            className="transcript-back-btn"
                            onClick={() => navigate("/organizer/meetings")}
                        >
                            <ArrowLeft size={17} /> Back to Meetings
                        </button>

                        <h1>Meeting Transcript</h1>
                        <p>Review, search, and edit your meeting conversation.</p>
                    </div>

                    <div className="transcript-header-actions">
                        <button
                            className="transcript-secondary-btn"
                            onClick={copyTranscript}
                        >
                            <Copy size={17} /> Copy
                        </button>

                        <button
                            className="transcript-secondary-btn"
                            onClick={downloadTranscript}
                        >
                            <Download size={17} /> Export
                        </button>

                        <button
                            className="transcript-save-btn"
                            onClick={saveTranscript}
                        >
                            <Save size={17} /> Save Transcript
                        </button>
                    </div>
                </div>

                {notice && (
                    <div className="transcript-notice">
                        {saved
                            ? <CheckCircle size={17} />
                            : <AlertCircle size={17} />}
                        {notice}
                        <button onClick={() => setNotice("")}>×</button>
                    </div>
                )}

                <div className="transcript-meeting-card">
                    <div className="transcript-meeting-icon">
                        <FileText size={25} />
                    </div>

                    <div className="transcript-meeting-info">
                        <span>SELECT MEETING</span>
                        <select
                            value={selectedMeetingId}
                            onChange={(e) => {
                                const nextId = e.target.value;
                                setSelectedMeetingId(nextId);

                                const stored = JSON.parse(
                                    localStorage.getItem("meetmind-transcripts") || "{}"
                                );

                                setTranscript(stored[nextId] || sampleTranscript);
                                setSaved(false);
                                setNotice("");
                            }}
                        >
                            <option value="">Choose a meeting</option>
                            {meetings.map(meeting => (
                                <option key={meeting.id} value={meeting.id}>
                                    {meeting.title}
                                </option>
                            ))}
                        </select>
                        <p>
                            {selectedMeeting
                                ? `${selectedMeeting.date} • ${selectedMeeting.time}`
                                : "Select a meeting to associate this transcript"}
                        </p>
                    </div>

                    <div className="transcript-ai-label">
                        <Sparkles size={16} />
                        AI Transcript Workspace
                    </div>
                </div>

                <div className="transcript-summary-stats">
                    <div>
                        <FileText size={20} />
                        <span>
                            <strong>{transcript.length}</strong>
                            Transcript Segments
                        </span>
                    </div>

                    <div>
                        <User size={20} />
                        <span>
                            <strong>
                                {new Set(transcript.map(item => item.speaker)).size}
                            </strong>
                            Speakers
                        </span>
                    </div>

                    <div>
                        <Clock size={20} />
                        <span>
                            <strong>{transcript.at(-1)?.time || "00:00"}</strong>
                            Last Timestamp
                        </span>
                    </div>
                </div>

                <div className="transcript-editor-card">
                    <div className="transcript-editor-heading">
                        <div>
                            <h3>
                                <Mic size={19} /> Conversation Transcript
                            </h3>
                            <p>Edit speaker names and conversation text below.</p>
                        </div>

                        <div className="transcript-search">
                            <Search size={17} />
                            <input
                                type="text"
                                placeholder="Search transcript..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                            />
                        </div>
                    </div>

                    <div className="transcript-segments">
                        {filteredTranscript.length > 0 ? (
                            filteredTranscript.map(item => (
                                <div className="transcript-segment" key={item.id}>
                                    <div className="transcript-segment-time">
                                        {item.time}
                                    </div>

                                    <div className="transcript-segment-content">
                                        <input
                                            className="transcript-speaker-input"
                                            value={item.speaker}
                                            onChange={(e) =>
                                                updateTranscript(
                                                    item.id,
                                                    "speaker",
                                                    e.target.value
                                                )
                                            }
                                            aria-label="Speaker name"
                                        />

                                        <textarea
                                            value={item.text}
                                            onChange={(e) =>
                                                updateTranscript(
                                                    item.id,
                                                    "text",
                                                    e.target.value
                                                )
                                            }
                                            rows={2}
                                            aria-label="Transcript text"
                                        />
                                    </div>
                                </div>
                            ))
                        ) : (
                            <div className="transcript-no-results">
                                No matching transcript segments found.
                            </div>
                        )}
                    </div>

                    <div className="transcript-editor-footer">
                        <span>
                            {saved ? "All changes saved" : "You have editable transcript content"}
                        </span>

                        <button onClick={saveTranscript}>
                            <Save size={16} /> Save Changes
                        </button>
                    </div>
                </div>

                <div className="transcript-info-box">
                    <Sparkles size={21} />
                    <div>
                        <strong>AI transcription integration coming soon</strong>
                        <p>
                            This page currently uses sample transcript content.
                            Automatic speech-to-text generation from uploaded recordings
                            will be connected when we implement the backend and AI service.
                        </p>
                    </div>
                </div>

            </div>
        </Layout>
    );
}

export default Transcript;
