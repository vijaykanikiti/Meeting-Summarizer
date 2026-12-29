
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
    AlertCircle,
    Loader
} from "lucide-react";

import Layout from "../components/Layout";
import { getAllMeetings } from "../api/meetingApi";
import { getAllRecordings } from "../api/recordingApi";
import {
    getAllTranscripts,
    createTranscript,
    updateTranscript,
    transcribeRecording
} from "../api/transcriptApi";

import "../css/Transcript.css";

const getArray = (response) => {
    if (Array.isArray(response)) return response;
    if (Array.isArray(response?.data)) return response.data;
    if (Array.isArray(response?.content)) return response.content;
    if (Array.isArray(response?.data?.content)) return response.data.content;
    return [];
};

const parseSegments = (segments, content) => {
    let parsed = segments;

    if (typeof parsed === "string") {
        try {
            parsed = JSON.parse(parsed);
        } catch {
            parsed = [];
        }
    }

    if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed.map((item, index) => ({
            id: item.id ?? index + 1,
            speaker:
                item.speaker ??
                item.speakerName ??
                item.speaker_name ??
                "Unknown",
            time:
                item.time ??
                item.timestamp ??
                item.startTime ??
                "00:00",
            text: item.text ?? item.content ?? ""
        }));
    }

    if (content) {
        return [{
            id: 1,
            speaker: "Unknown",
            time: "00:00",
            text: content
        }];
    }

    return [];
};

const normalizeTranscript = (data) => {
    const transcript = data?.data ?? data?.transcript ?? data ?? {};

    return {
        id: transcript.id,
        meetingId: transcript.meetingId ?? transcript.meeting?.id,
        recordingId: transcript.recordingId ?? transcript.recording?.id,
        language: transcript.language || "en",
        status: transcript.status || "COMPLETED",
        content: transcript.content || "",
        segments: parseSegments(
            transcript.segments,
            transcript.content || ""
        )
    };
};

function Transcript() {
    const navigate = useNavigate();
    const { id } = useParams();

    const [meetings, setMeetings] = useState([]);
    const [recordings, setRecordings] = useState([]);
    const [transcripts, setTranscripts] = useState([]);

    const [selectedMeetingId, setSelectedMeetingId] = useState(id || "");
    const [selectedRecordingId, setSelectedRecordingId] = useState("");

    const [transcript, setTranscript] = useState([]);
    const [currentTranscriptId, setCurrentTranscriptId] = useState(null);
    const [language, setLanguage] = useState("en");

    const [searchTerm, setSearchTerm] = useState("");
    const [saved, setSaved] = useState(false);
    const [notice, setNotice] = useState("");

    const [loading, setLoading] = useState(true);
    const [generating, setGenerating] = useState(false);
    const [saving, setSaving] = useState(false);

    // Load meetings, recordings and transcripts from backend.
    useEffect(() => {
        const loadData = async () => {
            setLoading(true);

            try {
                const [meetingResponse, recordingResponse, transcriptResponse] =
                    await Promise.all([
                        getAllMeetings(),
                        getAllRecordings(),
                        getAllTranscripts()
                    ]);

                const meetingList = getArray(meetingResponse);
                const recordingList = getArray(recordingResponse);
                const transcriptList = getArray(transcriptResponse);

                setMeetings(meetingList);
                setRecordings(recordingList);
                setTranscripts(transcriptList);

                const initialMeetingId = id || selectedMeetingId;

                if (initialMeetingId) {
                    setSelectedMeetingId(String(initialMeetingId));

                    const existing = transcriptList.find(
                        item =>
                            String(item.meetingId ?? item.meeting?.id) ===
                            String(initialMeetingId)
                    );

                    if (existing) {
                        const normalized = normalizeTranscript(existing);
                        setTranscript(normalized.segments);
                        setCurrentTranscriptId(normalized.id);
                        setSelectedRecordingId(
                            normalized.recordingId
                                ? String(normalized.recordingId)
                                : ""
                        );
                        setLanguage(normalized.language);
                    } else {
                        setTranscript([]);
                        setCurrentTranscriptId(null);
                    }
                }
            } catch (error) {
                console.error("Failed to load transcript page:", error);
                setNotice(
                    error.response?.data?.message ||
                    "Unable to load meeting data. Please check that the backend is running."
                );
            } finally {
                setLoading(false);
            }
        };

        loadData();
    }, [id]);

    const selectedMeeting = meetings.find(
        meeting => String(meeting.id) === String(selectedMeetingId)
    );

    const meetingRecordings = recordings.filter(
        recording =>
            String(recording.meetingId) === String(selectedMeetingId)
    );

    const filteredTranscript = useMemo(() => {
        if (!searchTerm.trim()) return transcript;

        const keyword = searchTerm.toLowerCase();

        return transcript.filter(item =>
            `${item.speaker} ${item.text}`
                .toLowerCase()
                .includes(keyword)
        );
    }, [transcript, searchTerm]);

    const updateTranscript = (itemId, field, value) => {
        setTranscript(previous =>
            previous.map(item =>
                String(item.id) === String(itemId)
                    ? { ...item, [field]: value }
                    : item
            )
        );

        setSaved(false);
        setNotice("");
    };

    const handleMeetingChange = (nextMeetingId) => {
        setSelectedMeetingId(nextMeetingId);
        setSelectedRecordingId("");
        setSearchTerm("");
        setSaved(false);
        setNotice("");

        const existing = transcripts.find(
            item =>
                String(item.meetingId ?? item.meeting?.id) ===
                String(nextMeetingId)
        );

        if (existing) {
            const normalized = normalizeTranscript(existing);
            setTranscript(normalized.segments);
            setCurrentTranscriptId(normalized.id);
            setSelectedRecordingId(
                normalized.recordingId
                    ? String(normalized.recordingId)
                    : ""
            );
            setLanguage(normalized.language);
        } else {
            setTranscript([]);
            setCurrentTranscriptId(null);
            setLanguage("en");
        }
    };

    // Generate transcript using the Groq AI transcription endpoint.
    const handleGenerateTranscript = async () => {
        if (!selectedMeetingId) {
            setNotice("Please select a meeting first.");
            return;
        }

        if (!selectedRecordingId) {
            setNotice("Please select a recording to transcribe.");
            return;
        }

        setGenerating(true);
        setNotice("");

        try {
            const response = await transcribeRecording(
                selectedRecordingId,
                language
            );

            const normalized = normalizeTranscript(response);

            if (!normalized.segments.length) {
                throw new Error(
                    "The AI response did not contain transcript text."
                );
            }

            setTranscript(normalized.segments);
            setCurrentTranscriptId(normalized.id || null);

            // Refresh the transcript list so future meeting selections
            // can find the newly generated transcript.
            const refreshedResponse = await getAllTranscripts();
            const refreshedList = getArray(refreshedResponse);
            setTranscripts(refreshedList);

            setSaved(true);
            setNotice("AI transcript generated successfully.");
        } catch (error) {
            console.error("AI transcription failed:", error);
            setNotice(
                error.response?.data?.message ||
                error.message ||
                "Unable to generate transcript. Please try again."
            );
        } finally {
            setGenerating(false);
        }
    };

    // Save edited transcript to the database.
    const saveTranscript = async () => {
        if (!selectedMeetingId) {
            setNotice("Please select a meeting before saving.");
            return;
        }

        if (transcript.length === 0) {
            setNotice("There is no transcript content to save.");
            return;
        }

        const content = transcript
            .map(item => `${item.time} ${item.speaker}: ${item.text}`)
            .join("\n");

        const transcriptData = {
            meetingId: Number(selectedMeetingId),
            recordingId: selectedRecordingId
                ? Number(selectedRecordingId)
                : null,
            language,
            content,
            segments: transcript.map(item => ({
                speaker: item.speaker,
                time: item.time,
                text: item.text
            })),
            status: "COMPLETED"
        };

        setSaving(true);
        setNotice("");

        try {
            let response;

            if (currentTranscriptId) {
                response = await updateTranscript(
                    currentTranscriptId,
                    transcriptData
                );
            } else {
                response = await createTranscript(transcriptData);
            }

            const savedTranscript = response?.data ?? response;
            const newId = savedTranscript?.id;

            if (newId) {
                setCurrentTranscriptId(newId);
            }

            const refreshedResponse = await getAllTranscripts();
            setTranscripts(getArray(refreshedResponse));

            setSaved(true);
            setNotice("Transcript saved successfully.");
        } catch (error) {
            console.error("Saving transcript failed:", error);
            setNotice(
                error.response?.data?.message ||
                "Unable to save transcript. Please check the backend API."
            );
        } finally {
            setSaving(false);
        }
    };

    const copyTranscript = async () => {
        const text = transcript
            .map(item => `${item.time} ${item.speaker}: ${item.text}`)
            .join("\n");

        if (!text.trim()) {
            setNotice("There is no transcript content to copy.");
            return;
        }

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

        if (!text.trim()) {
            setNotice("There is no transcript content to export.");
            return;
        }

        const blob = new Blob([text], { type: "text/plain;charset=utf-8" });
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");

        link.href = url;
        link.download = "meeting-transcript.txt";
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
    };

    const getMeetingDate = () => {
        if (!selectedMeeting) return "";

        const date = selectedMeeting.meetingDate || selectedMeeting.date || "";
        const time = selectedMeeting.meetingTime || selectedMeeting.time || "";

        return [date, time].filter(Boolean).join(" • ");
    };

    const speakerCount = new Set(
        transcript.map(item => item.speaker).filter(Boolean)
    ).size;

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
                        <p>Generate, review, search, and edit your meeting conversation.</p>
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
                            disabled={saving || loading}
                        >
                            {saving
                                ? <Loader size={17} />
                                : <Save size={17} />}
                            {saving ? "Saving..." : "Save Transcript"}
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

                {loading ? (
                    <div className="transcript-editor-card">
                        <p>Loading meetings, recordings, and transcripts...</p>
                    </div>
                ) : (
                    <>
                        <div className="transcript-meeting-card">
                            <div className="transcript-meeting-icon">
                                <FileText size={25} />
                            </div>

                            <div className="transcript-meeting-info">
                                <span>SELECT MEETING</span>

                                <select
                                    value={selectedMeetingId}
                                    onChange={e =>
                                        handleMeetingChange(e.target.value)
                                    }
                                >
                                    <option value="">Choose a meeting</option>
                                    {meetings.map(meeting => (
                                        <option
                                            key={meeting.id}
                                            value={meeting.id}
                                        >
                                            {meeting.title}
                                        </option>
                                    ))}
                                </select>

                                <p>
                                    {selectedMeeting
                                        ? getMeetingDate()
                                        : "Select a meeting to associate this transcript"}
                                </p>
                            </div>

                            <div className="transcript-ai-label">
                                <Sparkles size={16} />
                                AI Transcript Workspace
                            </div>
                        </div>

                        <div className="transcript-meeting-card">
                            <div className="transcript-meeting-info">
                                <span>SELECT RECORDING</span>

                                <select
                                    value={selectedRecordingId}
                                    onChange={e =>
                                        setSelectedRecordingId(e.target.value)
                                    }
                                    disabled={!selectedMeetingId}
                                >
                                    <option value="">
                                        Choose a recording
                                    </option>

                                    {meetingRecordings.map(recording => (
                                        <option
                                            key={recording.id}
                                            value={recording.id}
                                        >
                                            {recording.fileName ||
                                                `Recording ${recording.id}`}
                                        </option>
                                    ))}
                                </select>

                                <p>
                                    {meetingRecordings.length === 0 &&
                                    selectedMeetingId
                                        ? "No recordings are available for this meeting."
                                        : "Choose an uploaded recording to generate its transcript."}
                                </p>
                            </div>

                            <div className="transcript-header-actions">
                                <button
                                    className="transcript-save-btn"
                                    onClick={handleGenerateTranscript}
                                    disabled={
                                        generating ||
                                        !selectedMeetingId ||
                                        !selectedRecordingId
                                    }
                                >
                                    {generating
                                        ? <Loader size={17} />
                                        : <Sparkles size={17} />}
                                    {generating
                                        ? "Generating..."
                                        : "Generate with AI"}
                                </button>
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
                                    <strong>{speakerCount}</strong>
                                    Speakers
                                </span>
                            </div>

                            <div>
                                <Clock size={20} />
                                <span>
                                    <strong>
                                        {transcript.at(-1)?.time || "00:00"}
                                    </strong>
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
                                        onChange={e =>
                                            setSearchTerm(e.target.value)
                                        }
                                    />
                                </div>
                            </div>

                            <div className="transcript-segments">
                                {filteredTranscript.length > 0 ? (
                                    filteredTranscript.map(item => (
                                        <div
                                            className="transcript-segment"
                                            key={item.id}
                                        >
                                            <div className="transcript-segment-time">
                                                {item.time}
                                            </div>

                                            <div className="transcript-segment-content">
                                                <input
                                                    className="transcript-speaker-input"
                                                    value={item.speaker}
                                                    onChange={e =>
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
                                                    onChange={e =>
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
                                        {transcript.length === 0
                                            ? "No transcript available. Select a recording and click Generate with AI."
                                            : "No matching transcript segments found."}
                                    </div>
                                )}
                            </div>

                            <div className="transcript-editor-footer">
                                <span>
                                    {saved
                                        ? "All changes saved"
                                        : "You have editable transcript content"}
                                </span>

                                <button
                                    onClick={saveTranscript}
                                    disabled={saving || transcript.length === 0}
                                >
                                    <Save size={16} />
                                    {saving ? "Saving..." : "Save Changes"}
                                </button>
                            </div>
                        </div>

                        <div className="transcript-info-box">
                            <Sparkles size={21} />
                            <div>
                                <strong>AI transcription connected</strong>
                                <p>
                                    Select a meeting and its uploaded recording,
                                    then choose Generate with AI. The generated
                                    transcript is saved by the backend and can
                                    be edited and saved from this page.
                                </p>
                            </div>
                        </div>
                    </>
                )}

            </div>
        </Layout>
    );
}

export default Transcript;
