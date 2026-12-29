
import React, { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
    FileText,
    Sparkles,
    Target,
    CheckCircle,
    ListChecks,
    Users,
    Search,
    Save,
    Download,
    ArrowLeft,
    MessageSquare,
    TrendingUp,
    Loader,
    AlertCircle
} from "lucide-react";

import Layout from "../components/Layout";
import { getAllMeetings } from "../api/meetingApi";
import {
    getAllTranscripts
} from "../api/transcriptApi";
import {
    getAllSummaries,
    createSummary,
    updateSummary,
    generateAISummary
} from "../api/summaryApi";
import { getAllActionItems } from "../api/actionItemApi";

import "../css/MeetingSummary.css";

const emptySummary = {
    overview: "",
    detailedSummary: "",
    keyPoints: [],
    decisions: [],
    topics: [],
    sentiment: "Not available",
    sentimentDescription: ""
};

const getArray = (response) => {
    if (Array.isArray(response)) return response;
    if (Array.isArray(response?.data)) return response.data;
    if (Array.isArray(response?.content)) return response.content;
    if (Array.isArray(response?.data?.content)) return response.data.content;
    return [];
};

const parseList = (value) => {
    if (Array.isArray(value)) return value;

    if (typeof value === "string") {
        try {
            const parsed = JSON.parse(value);
            return Array.isArray(parsed) ? parsed : [value];
        } catch {
            return value
                .split("\n")
                .map(item => item.replace(/^[-•\d.)\s]+/, "").trim())
                .filter(Boolean);
        }
    }

    return [];
};

const normalizeSummary = (data) => {
    const item = data?.data ?? data?.summary ?? data ?? {};

    const overview =
        item.overview ||
        item.detailedSummary ||
        item.summary ||
        "";

    return {
        id: item.id,
        meetingId: item.meetingId ?? item.meeting?.id,
        transcriptId: item.transcriptId ?? item.transcript?.id,
        overview,
        detailedSummary: item.detailedSummary || overview,
        keyPoints: parseList(item.keyPoints),
        decisions: parseList(item.decisions),
        topics: parseList(item.topics),
        sentiment: item.sentiment || "Not available",
        sentimentDescription: item.sentimentDescription || ""
    };
};

const normalizeActionItem = (item, index) => ({
    id: item.id ?? index,
    task: item.title || item.task || "Untitled task",
    assignee:
        item.assignedTo?.name ||
        item.assignee ||
        item.assignedToName ||
        (item.assignedToUserId
            ? `User ${item.assignedToUserId}`
            : "Unassigned"),
    deadline: item.dueDate || "Not specified",
    status: item.status || "PENDING"
});

function MeetingSummary() {
    const navigate = useNavigate();
    const { id } = useParams();

    const [meetings, setMeetings] = useState([]);
    const [transcripts, setTranscripts] = useState([]);
    const [summaries, setSummaries] = useState([]);
    const [actionItems, setActionItems] = useState([]);

    const [selectedMeetingId, setSelectedMeetingId] = useState(id || "");
    const [summary, setSummary] = useState(emptySummary);
    const [currentSummaryId, setCurrentSummaryId] = useState(null);

    const [searchTerm, setSearchTerm] = useState("");
    const [notice, setNotice] = useState("");

    const [loading, setLoading] = useState(true);
    const [generating, setGenerating] = useState(false);
    const [saving, setSaving] = useState(false);

    // Load all required backend data.
    useEffect(() => {
        const loadData = async () => {
            setLoading(true);

            try {
                const [
                    meetingResponse,
                    transcriptResponse,
                    summaryResponse,
                    actionResponse
                ] = await Promise.all([
                    getAllMeetings(),
                    getAllTranscripts(),
                    getAllSummaries(),
                    getAllActionItems()
                ]);

                const meetingList = getArray(meetingResponse);
                const transcriptList = getArray(transcriptResponse);
                const summaryList = getArray(summaryResponse);
                const actionList = getArray(actionResponse);

                setMeetings(meetingList);
                setTranscripts(transcriptList);
                setSummaries(summaryList);
                setActionItems(actionList);

                const initialId = id || selectedMeetingId ||
                    (meetingList.length > 0 ? String(meetingList[0].id) : "");

                if (initialId) {
                    setSelectedMeetingId(String(initialId));

                    const existing = summaryList.find(
                        item =>
                            String(item.meetingId ?? item.meeting?.id) ===
                            String(initialId)
                    );

                    if (existing) {
                        const normalized = normalizeSummary(existing);
                        setSummary(normalized);
                        setCurrentSummaryId(normalized.id);
                    } else {
                        setSummary({ ...emptySummary });
                        setCurrentSummaryId(null);
                    }
                }
            } catch (error) {
                console.error("Failed to load summary data:", error);
                setNotice(
                    error.response?.data?.message ||
                    "Unable to load summary data. Check your backend."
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

    const selectedTranscript = transcripts.find(
        item =>
            String(item.meetingId ?? item.meeting?.id) ===
            String(selectedMeetingId)
    );

    const meetingActionItems = useMemo(() => {
        return actionItems
            .filter(item =>
                String(item.meetingId ?? item.meeting?.id) ===
                String(selectedMeetingId)
            )
            .map(normalizeActionItem);
    }, [actionItems, selectedMeetingId]);

    const filteredPoints = summary.keyPoints.filter(point =>
        String(point).toLowerCase().includes(searchTerm.toLowerCase())
    );

    const handleMeetingChange = (nextId) => {
        setSelectedMeetingId(nextId);
        setNotice("");

        const existing = summaries.find(
            item =>
                String(item.meetingId ?? item.meeting?.id) ===
                String(nextId)
        );

        if (existing) {
            const normalized = normalizeSummary(existing);
            setSummary(normalized);
            setCurrentSummaryId(normalized.id);
        } else {
            setSummary({ ...emptySummary });
            setCurrentSummaryId(null);
        }
    };

    const updateField = (field, value) => {
        setSummary(previous => ({
            ...previous,
            [field]: value
        }));
    };

    const updateListItem = (field, index, value) => {
        const updatedList = [...summary[field]];
        updatedList[index] = value;
        updateField(field, updatedList);
    };

    const addListItem = (field) => {
        updateField(field, [...summary[field], ""]);
    };

    const removeListItem = (field, index) => {
        updateField(
            field,
            summary[field].filter((_, i) => i !== index)
        );
    };

    // Generate AI summary from the selected meeting's transcript.
    const handleGenerateSummary = async () => {
        if (!selectedMeetingId) {
            setNotice("Please select a meeting first.");
            return;
        }

        if (!selectedTranscript?.id) {
            setNotice(
                "No transcript found for this meeting. Generate the transcript first."
            );
            return;
        }

        setGenerating(true);
        setNotice("");

        try {
            const response = await generateAISummary(selectedTranscript.id);
            const generated = normalizeSummary(response);

            if (
                !generated.overview &&
                !generated.keyPoints.length &&
                !generated.decisions.length
            ) {
                throw new Error(
                    "The AI response did not contain summary information."
                );
            }

            setSummary(generated);
            setCurrentSummaryId(generated.id || null);

            const refreshed = await getAllSummaries();
            setSummaries(getArray(refreshed));

            setNotice("AI meeting summary generated successfully.");
        } catch (error) {
            console.error("AI summary generation failed:", error);
            setNotice(
                error.response?.data?.message ||
                error.message ||
                "Unable to generate AI summary."
            );
        } finally {
            setGenerating(false);
        }
    };

    // Save edited summary to the database.
    const saveSummary = async () => {
        if (!selectedMeetingId) {
            setNotice("Please select a meeting first.");
            return;
        }

        if (!summary.overview.trim() && summary.keyPoints.length === 0) {
            setNotice("Generate or enter summary information before saving.");
            return;
        }

        const summaryData = {
            meetingId: Number(selectedMeetingId),
            transcriptId: selectedTranscript?.id || summary.transcriptId || null,
            overview: summary.overview,
            detailedSummary: summary.detailedSummary || summary.overview,
            keyPoints: summary.keyPoints,
            decisions: summary.decisions,
            topics: summary.topics,
            sentiment: summary.sentiment
        };

        setSaving(true);
        setNotice("");

        try {
            let response;

            if (currentSummaryId) {
                response = await updateSummary(
                    currentSummaryId,
                    summaryData
                );
            } else {
                response = await createSummary(summaryData);
            }

            const savedData = response?.data ?? response;

            if (savedData?.id) {
                setCurrentSummaryId(savedData.id);
            }

            const refreshed = await getAllSummaries();
            setSummaries(getArray(refreshed));

            setNotice("Meeting summary saved successfully.");
        } catch (error) {
            console.error("Saving summary failed:", error);
            setNotice(
                error.response?.data?.message ||
                "Unable to save summary. Check the summary API."
            );
        } finally {
            setSaving(false);
        }
    };

    const exportSummary = () => {
        if (!summary.overview && summary.keyPoints.length === 0) {
            setNotice("There is no summary information to export.");
            return;
        }

        const content = `
MEETING SUMMARY
${selectedMeeting?.title || "Meeting"}

OVERVIEW
${summary.overview}

KEY DISCUSSION POINTS
${summary.keyPoints.map((point, index) =>
    `${index + 1}. ${point}`
).join("\n")}

DECISIONS
${summary.decisions.map((item, index) =>
    `${index + 1}. ${item}`
).join("\n")}

ACTION ITEMS
${meetingActionItems.map(item =>
    `- ${item.task} | Assigned to: ${item.assignee} | Deadline: ${item.deadline} | Status: ${item.status}`
).join("\n")}

TOPICS
${summary.topics.join(", ")}

SENTIMENT
${summary.sentiment}

${summary.sentimentDescription}
`;

        const blob = new Blob([content], {
            type: "text/plain;charset=utf-8"
        });

        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");

        link.href = url;
        link.download = "meeting-summary.txt";
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
    };

    const getMeetingDate = () => {
        if (!selectedMeeting) return "";

        return [
            selectedMeeting.meetingDate || selectedMeeting.date,
            selectedMeeting.meetingTime || selectedMeeting.time
        ].filter(Boolean).join(" • ");
    };

    return (
        <Layout userRole="organizer">
            <div className="meeting-summary-page">

                <div className="summary-page-header">
                    <div>
                        <button
                            className="summary-back-btn"
                            onClick={() => navigate("/organizer/meetings")}
                        >
                            <ArrowLeft size={17} /> Back to Meetings
                        </button>

                        <h1>AI Meeting Summary</h1>
                        <p>
                            Review important discussions, decisions, and meeting outcomes.
                        </p>
                    </div>

                    <div className="summary-header-actions">
                        <button
                            className="summary-export-btn"
                            onClick={exportSummary}
                        >
                            <Download size={17} /> Export
                        </button>

                        <button
                            className="summary-save-btn"
                            onClick={saveSummary}
                            disabled={saving || loading}
                        >
                            <Save size={17} />
                            {saving ? "Saving..." : "Save Summary"}
                        </button>
                    </div>
                </div>

                {notice && (
                    <div className="summary-notice">
                        <AlertCircle size={17} />
                        {notice}
                        <button onClick={() => setNotice("")}>×</button>
                    </div>
                )}

                {loading ? (
                    <div className="summary-overview-card">
                        <p>Loading meeting summary data...</p>
                    </div>
                ) : (
                    <>
                        <div className="summary-meeting-selector">
                            <div className="summary-selector-icon">
                                <FileText size={24} />
                            </div>

                            <div className="summary-selector-content">
                                <label>Select Meeting</label>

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
                                        : "Select a meeting to view its summary."}
                                </p>
                            </div>

                            <div className="summary-ai-label">
                                <Sparkles size={17} />
                                AI Insights
                            </div>
                        </div>

                        <div className="summary-meeting-selector">
                            <div className="summary-selector-content">
                                <label>AI Summary Generation</label>
                                <p>
                                    {selectedTranscript
                                        ? "Transcript available. You can generate an AI summary."
                                        : "Generate a transcript before creating an AI summary."}
                                </p>
                            </div>

                            <button
                                className="summary-save-btn"
                                onClick={handleGenerateSummary}
                                disabled={generating || !selectedTranscript}
                            >
                                {generating
                                    ? <Loader size={17} />
                                    : <Sparkles size={17} />}
                                {generating ? "Generating..." : "Generate AI Summary"}
                            </button>
                        </div>

                        <div className="summary-overview-card">
                            <div className="summary-section-heading">
                                <div className="summary-heading-icon purple">
                                    <Sparkles size={20} />
                                </div>
                                <div>
                                    <h3>Meeting Overview</h3>
                                    <p>A brief overview of the meeting discussion</p>
                                </div>
                            </div>

                            <textarea
                                value={summary.overview}
                                onChange={e =>
                                    updateField("overview", e.target.value)
                                }
                                rows={4}
                                placeholder="Meeting overview will appear here after AI generation..."
                            />
                        </div>

                        <div className="summary-content-grid">
                            <div className="summary-content-card">
                                <div className="summary-section-heading">
                                    <div className="summary-heading-icon blue">
                                        <Target size={20} />
                                    </div>
                                    <div>
                                        <h3>Key Discussion Points</h3>
                                        <p>Important topics discussed</p>
                                    </div>
                                </div>

                                <div className="summary-search">
                                    <Search size={16} />
                                    <input
                                        placeholder="Search discussion points..."
                                        value={searchTerm}
                                        onChange={e =>
                                            setSearchTerm(e.target.value)
                                        }
                                    />
                                </div>

                                <div className="summary-edit-list">
                                    {filteredPoints.map(point => {
                                        const originalIndex =
                                            summary.keyPoints.indexOf(point);

                                        return (
                                            <div
                                                className="summary-list-item"
                                                key={originalIndex}
                                            >
                                                <CheckCircle size={17} />
                                                <textarea
                                                    rows={2}
                                                    value={point}
                                                    onChange={e =>
                                                        updateListItem(
                                                            "keyPoints",
                                                            originalIndex,
                                                            e.target.value
                                                        )
                                                    }
                                                />
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        removeListItem(
                                                            "keyPoints",
                                                            originalIndex
                                                        )
                                                    }
                                                >
                                                    ×
                                                </button>
                                            </div>
                                        );
                                    })}

                                    {filteredPoints.length === 0 && (
                                        <p className="summary-no-results">
                                            No matching discussion points found.
                                        </p>
                                    )}
                                </div>

                                <button
                                    type="button"
                                    onClick={() => addListItem("keyPoints")}
                                >
                                    + Add Key Point
                                </button>
                            </div>

                            <div className="summary-content-card">
                                <div className="summary-section-heading">
                                    <div className="summary-heading-icon green">
                                        <CheckCircle size={20} />
                                    </div>
                                    <div>
                                        <h3>Important Decisions</h3>
                                        <p>Decisions agreed upon during the meeting</p>
                                    </div>
                                </div>

                                <div className="summary-edit-list">
                                    {summary.decisions.map((decision, index) => (
                                        <div
                                            className="summary-list-item"
                                            key={index}
                                        >
                                            <CheckCircle size={17} />
                                            <textarea
                                                rows={2}
                                                value={decision}
                                                onChange={e =>
                                                    updateListItem(
                                                        "decisions",
                                                        index,
                                                        e.target.value
                                                    )
                                                }
                                            />
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    removeListItem(
                                                        "decisions",
                                                        index
                                                    )
                                                }
                                            >
                                                ×
                                            </button>
                                        </div>
                                    ))}
                                </div>

                                <button
                                    type="button"
                                    onClick={() => addListItem("decisions")}
                                >
                                    + Add Decision
                                </button>
                            </div>
                        </div>

                        <div className="summary-action-card">
                            <div className="summary-section-heading">
                                <div className="summary-heading-icon orange">
                                    <ListChecks size={20} />
                                </div>
                                <div>
                                    <h3>Action Items</h3>
                                    <p>
                                        Tasks and responsibilities identified in the meeting
                                    </p>
                                </div>
                            </div>

                            <div className="summary-action-table-wrapper">
                                <table className="summary-action-table">
                                    <thead>
                                        <tr>
                                            <th>Task</th>
                                            <th>Assigned To</th>
                                            <th>Deadline</th>
                                            <th>Status</th>
                                        </tr>
                                    </thead>

                                    <tbody>
                                        {meetingActionItems.length > 0 ? (
                                            meetingActionItems.map(item => (
                                                <tr key={item.id}>
                                                    <td>{item.task}</td>
                                                    <td>
                                                        <span className="summary-assignee">
                                                            <Users size={15} />
                                                            {item.assignee}
                                                        </span>
                                                    </td>
                                                    <td>{item.deadline}</td>
                                                    <td>
                                                        <span
                                                            className={`summary-task-status ${
                                                                String(item.status).toLowerCase().includes("progress")
                                                                    ? "in-progress"
                                                                    : "pending"
                                                            }`}
                                                        >
                                                            {item.status}
                                                        </span>
                                                    </td>
                                                </tr>
                                            ))
                                        ) : (
                                            <tr>
                                                <td colSpan="4">
                                                    No action items found for this meeting.
                                                </td>
                                            </tr>
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </div>

                        <div className="summary-bottom-grid">
                            <div className="summary-content-card">
                                <div className="summary-section-heading">
                                    <div className="summary-heading-icon purple">
                                        <MessageSquare size={20} />
                                    </div>
                                    <div>
                                        <h3>Meeting Topics</h3>
                                        <p>Main subjects identified</p>
                                    </div>
                                </div>

                                <div className="summary-topic-list">
                                    {summary.topics.map((topic, index) => (
                                        <span key={index}>{topic}</span>
                                    ))}
                                </div>

                                <button
                                    type="button"
                                    onClick={() => addListItem("topics")}
                                >
                                    + Add Topic
                                </button>
                            </div>

                            <div className="summary-content-card">
                                <div className="summary-section-heading">
                                    <div className="summary-heading-icon green">
                                        <TrendingUp size={20} />
                                    </div>
                                    <div>
                                        <h3>Meeting Sentiment</h3>
                                        <p>Overall discussion tone</p>
                                    </div>
                                </div>

                                <input
                                    value={summary.sentiment}
                                    onChange={e =>
                                        updateField("sentiment", e.target.value)
                                    }
                                />

                                <p className="summary-sentiment-description">
                                    {summary.sentimentDescription ||
                                        "Sentiment description is not available."}
                                </p>
                            </div>
                        </div>

                        <div className="summary-ai-info">
                            <Sparkles size={21} />
                            <div>
                                <strong>AI summary integration connected</strong>
                                <p>
                                    Select a meeting with a generated transcript
                                    and click Generate AI Summary. Review the
                                    generated information, make edits, and save
                                    your changes to the database.
                                </p>
                            </div>
                        </div>
                    </>
                )}
            </div>
        </Layout>
    );
}

export default MeetingSummary;
