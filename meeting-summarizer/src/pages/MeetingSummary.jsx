
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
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
    Clock
} from "lucide-react";

import Layout from "../components/Layout";
import "../css/MeetingSummary.css";

const sampleSummary = {
    overview:
        "The team discussed the current project development progress, reviewed completed tasks, and identified remaining work. The frontend is nearly complete, while backend API integration is still in progress. The team agreed on responsibilities and the next delivery timeline.",

    keyPoints: [
        "Frontend development is almost complete.",
        "Backend API integration is currently in progress.",
        "The updated frontend build will be shared with the team.",
        "The team reviewed the remaining development tasks.",
        "A follow-up meeting will be scheduled to review progress."
    ],

    decisions: [
        "Frontend development will be completed before the next review.",
        "Backend API integration should be completed by Friday.",
        "The team will review project progress in the next meeting."
    ],

    actionItems: [
        {
            id: 1,
            task: "Complete remaining frontend components",
            assignee: "David Wilson",
            deadline: "Within 2 days",
            status: "Pending"
        },
        {
            id: 2,
            task: "Complete backend API integration",
            assignee: "Sarah Johnson",
            deadline: "Friday",
            status: "In Progress"
        },
        {
            id: 3,
            task: "Share updated frontend build",
            assignee: "David Wilson",
            deadline: "Before next meeting",
            status: "Pending"
        }
    ],

    topics: ["Project Progress", "Frontend", "Backend API", "Team Tasks"],
    sentiment: "Positive",
    sentimentDescription:
        "The discussion was constructive, with clear responsibilities and a positive approach toward completing the project."
};

function MeetingSummary() {
    const navigate = useNavigate();

    const [meetings, setMeetings] = useState([]);
    const [selectedMeetingId, setSelectedMeetingId] = useState("");
    const [summary, setSummary] = useState(sampleSummary);
    const [searchTerm, setSearchTerm] = useState("");
    const [notice, setNotice] = useState("");

    useEffect(() => {
        const savedMeetings = JSON.parse(
            localStorage.getItem("meetmind-meetings") || "[]"
        );

        setMeetings(savedMeetings);

        if (savedMeetings.length > 0) {
            setSelectedMeetingId(String(savedMeetings[0].id));
        }
    }, []);

    useEffect(() => {
        if (!selectedMeetingId) return;

        const savedSummaries = JSON.parse(
            localStorage.getItem("meetmind-summaries") || "{}"
        );

        setSummary(savedSummaries[selectedMeetingId] || sampleSummary);
    }, [selectedMeetingId]);

    const selectedMeeting = meetings.find(
        meeting => String(meeting.id) === selectedMeetingId
    );

    const saveSummary = () => {
        if (!selectedMeetingId) {
            setNotice("Please select a meeting first.");
            return;
        }

        const savedSummaries = JSON.parse(
            localStorage.getItem("meetmind-summaries") || "{}"
        );

        savedSummaries[selectedMeetingId] = summary;

        localStorage.setItem(
            "meetmind-summaries",
            JSON.stringify(savedSummaries)
        );

        setNotice("Meeting summary saved successfully.");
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

    const filteredPoints = summary.keyPoints.filter(point =>
        point.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const exportSummary = () => {
        const content = `
MEETING SUMMARY
${selectedMeeting?.title || "Meeting"}

OVERVIEW
${summary.overview}

KEY DISCUSSION POINTS
${summary.keyPoints.map((point, index) => `${index + 1}. ${point}`).join("\n")}

DECISIONS
${summary.decisions.map((item, index) => `${index + 1}. ${item}`).join("\n")}

ACTION ITEMS
${summary.actionItems.map(item =>
    `- ${item.task} | Assigned to: ${item.assignee} | Deadline: ${item.deadline} | Status: ${item.status}`
).join("\n")}

TOPICS
${summary.topics.join(", ")}

SENTIMENT
${summary.sentiment}

${summary.sentimentDescription}
`;

        const blob = new Blob([content], { type: "text/plain" });
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");

        link.href = url;
        link.download = "meeting-summary.txt";
        link.click();

        URL.revokeObjectURL(url);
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
                        >
                            <Save size={17} /> Save Summary
                        </button>
                    </div>
                </div>

                {notice && (
                    <div className="summary-notice">
                        <CheckCircle size={17} />
                        {notice}
                        <button onClick={() => setNotice("")}>×</button>
                    </div>
                )}

                <div className="summary-meeting-selector">
                    <div className="summary-selector-icon">
                        <FileText size={24} />
                    </div>

                    <div className="summary-selector-content">
                        <label>Select Meeting</label>
                        <select
                            value={selectedMeetingId}
                            onChange={e => setSelectedMeetingId(e.target.value)}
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
                                : "Select a meeting to view its summary."}
                        </p>
                    </div>

                    <div className="summary-ai-label">
                        <Sparkles size={17} />
                        AI Insights
                    </div>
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
                        onChange={e => updateField("overview", e.target.value)}
                        rows={4}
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
                                onChange={e => setSearchTerm(e.target.value)}
                            />
                        </div>

                        <div className="summary-edit-list">
                            {filteredPoints.map(point => {
                                const originalIndex = summary.keyPoints.indexOf(point);

                                return (
                                    <div className="summary-list-item" key={originalIndex}>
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
                                    </div>
                                );
                            })}

                            {filteredPoints.length === 0 && (
                                <p className="summary-no-results">
                                    No matching discussion points found.
                                </p>
                            )}
                        </div>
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
                                <div className="summary-list-item" key={index}>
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
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                <div className="summary-action-card">
                    <div className="summary-section-heading">
                        <div className="summary-heading-icon orange">
                            <ListChecks size={20} />
                        </div>
                        <div>
                            <h3>Action Items</h3>
                            <p>Tasks and responsibilities identified in the meeting</p>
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
                                {summary.actionItems.map(item => (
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
                                            <span className={`summary-task-status ${item.status === "In Progress" ? "in-progress" : "pending"}`}>
                                                {item.status}
                                            </span>
                                        </td>
                                    </tr>
                                ))}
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

                        <span className="summary-sentiment">
                            {summary.sentiment}
                        </span>

                        <p className="summary-sentiment-description">
                            {summary.sentimentDescription}
                        </p>
                    </div>
                </div>

                <div className="summary-ai-info">
                    <Sparkles size={21} />
                    <div>
                        <strong>AI summary integration coming soon</strong>
                        <p>
                            This page currently displays sample summary information.
                            Actual summaries, decisions, topics, and action items will
                            be generated from meeting transcripts after backend and AI
                            integration.
                        </p>
                    </div>
                </div>

            </div>
        </Layout>
    );
}

export default MeetingSummary;
