
import React, { useEffect, useState } from "react";
import {
    GitCompareArrows,
    CalendarDays,
    FileText,
    CheckCircle,
    ListChecks,
    MessageSquare,
    TrendingUp,
    ArrowRight,
    RefreshCw
} from "lucide-react";
import Layout from "../components/Layout";
import "../css/MeetingComparison.css";

function MeetingComparison() {
    const [meetings, setMeetings] = useState([]);
    const [summaries, setSummaries] = useState({});
    const [selectedFirst, setSelectedFirst] = useState("");
    const [selectedSecond, setSelectedSecond] = useState("");
    const [compared, setCompared] = useState(false);

    useEffect(() => {
        const savedMeetings = JSON.parse(
            localStorage.getItem("meetmind-meetings") || "[]"
        );

        const savedSummaries = JSON.parse(
            localStorage.getItem("meetmind-summaries") || "{}"
        );

        setMeetings(savedMeetings);
        setSummaries(savedSummaries);

        if (savedMeetings.length >= 2) {
            setSelectedFirst(String(savedMeetings[0].id));
            setSelectedSecond(String(savedMeetings[1].id));
        }
    }, []);

    const firstMeeting = meetings.find(
        (meeting) => String(meeting.id) === selectedFirst
    );

    const secondMeeting = meetings.find(
        (meeting) => String(meeting.id) === selectedSecond
    );

    const getSummary = (meeting) => {
        if (!meeting) return null;

        const summary = summaries[meeting.id];

        if (!summary) return null;

        return summary;
    };

    const firstSummary = getSummary(firstMeeting);
    const secondSummary = getSummary(secondMeeting);

    const getPoints = (summary) => {
        if (!summary) return [];
        return Array.isArray(summary.keyPoints)
            ? summary.keyPoints
            : [];
    };

    const getDecisions = (summary) => {
        if (!summary) return [];
        return Array.isArray(summary.decisions)
            ? summary.decisions
            : [];
    };

    const getActions = (meetingId) => {
        const tasks = JSON.parse(
            localStorage.getItem("meetmind-action-items") || "[]"
        );

        return tasks.filter(
            (task) => String(task.meetingId) === String(meetingId)
        );
    };

    const firstActions = firstMeeting ? getActions(firstMeeting.id) : [];
    const secondActions = secondMeeting ? getActions(secondMeeting.id) : [];

    const handleCompare = () => {
        if (!selectedFirst || !selectedSecond) {
            alert("Please select two meetings.");
            return;
        }

        if (selectedFirst === selectedSecond) {
            alert("Please select two different meetings.");
            return;
        }

        setCompared(true);
    };

    const resetComparison = () => {
        setCompared(false);
        setSelectedFirst("");
        setSelectedSecond("");
    };

    const renderList = (items, emptyMessage) => (
        items.length > 0 ? (
            <ul className="comparison-list">
                {items.map((item, index) => (
                    <li key={index}>
                        <CheckCircle size={16} />
                        <span>
                            {typeof item === "string"
                                ? item
                                : item.title || item.text || "Untitled item"}
                        </span>
                    </li>
                ))}
            </ul>
        ) : (
            <p className="comparison-empty">{emptyMessage}</p>
        )
    );

    const renderActionList = (actions) => (
        actions.length > 0 ? (
            <div className="comparison-action-list">
                {actions.map((action) => (
                    <div className="comparison-action" key={action.id}>
                        <div>
                            <strong>{action.title}</strong>
                            <span>{action.assignee || "Unassigned"}</span>
                        </div>
                        <span className={`comparison-task-status ${action.status?.toLowerCase().replace(" ", "-")}`}>
                            {action.status}
                        </span>
                    </div>
                ))}
            </div>
        ) : (
            <p className="comparison-empty">No action items available.</p>
        )
    );

    const renderMeetingColumn = (meeting, summary, actions) => (
        <div className="comparison-column">
            {meeting ? (
                <>
                    <div className="comparison-meeting-header">
                        <div className="comparison-meeting-icon">
                            <CalendarDays size={22} />
                        </div>
                        <div>
                            <h3>{meeting.title}</h3>
                            <p>{meeting.date} • {meeting.time}</p>
                        </div>
                    </div>

                    <div className="comparison-section">
                        <h4><FileText size={17} /> Meeting Overview</h4>
                        <p>{summary?.overview || meeting.description || "No summary available."}</p>
                    </div>

                    <div className="comparison-section">
                        <h4><MessageSquare size={17} /> Key Discussion Points</h4>
                        {renderList(
                            getPoints(summary),
                            "No discussion points available."
                        )}
                    </div>

                    <div className="comparison-section">
                        <h4><CheckCircle size={17} /> Decisions</h4>
                        {renderList(
                            getDecisions(summary),
                            "No decisions recorded."
                        )}
                    </div>

                    <div className="comparison-section">
                        <h4><ListChecks size={17} /> Action Items ({actions.length})</h4>
                        {renderActionList(actions)}
                    </div>

                    <div className="comparison-section">
                        <h4><TrendingUp size={17} /> Sentiment</h4>
                        <span className="comparison-sentiment">
                            {summary?.sentiment || "Not available"}
                        </span>
                    </div>
                </>
            ) : (
                <div className="comparison-empty-column">
                    Select a meeting to compare.
                </div>
            )}
        </div>
    );

    return (
        <Layout userRole="organizer">
            <div className="comparison-page">

                <div className="comparison-heading">
                    <div>
                        <h1>Meeting Comparison</h1>
                        <p>Compare meeting outcomes, discussions and progress.</p>
                    </div>
                    <div className="comparison-heading-icon">
                        <GitCompareArrows size={25} />
                    </div>
                </div>

                <div className="comparison-selector-card">
                    <div className="comparison-selector-title">
                        <GitCompareArrows size={20} />
                        <h2>Select Meetings to Compare</h2>
                    </div>

                    <div className="comparison-selectors">
                        <div className="comparison-select-group">
                            <label>First Meeting</label>
                            <select
                                value={selectedFirst}
                                onChange={(e) => {
                                    setSelectedFirst(e.target.value);
                                    setCompared(false);
                                }}
                            >
                                <option value="">Choose first meeting</option>
                                {meetings.map((meeting) => (
                                    <option key={meeting.id} value={meeting.id}>
                                        {meeting.title}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div className="comparison-between">
                            <ArrowRight size={22} />
                        </div>

                        <div className="comparison-select-group">
                            <label>Second Meeting</label>
                            <select
                                value={selectedSecond}
                                onChange={(e) => {
                                    setSelectedSecond(e.target.value);
                                    setCompared(false);
                                }}
                            >
                                <option value="">Choose second meeting</option>
                                {meetings.map((meeting) => (
                                    <option key={meeting.id} value={meeting.id}>
                                        {meeting.title}
                                    </option>
                                ))}
                            </select>
                        </div>
                    </div>

                    <div className="comparison-buttons">
                        <button
                            className="comparison-run-btn"
                            onClick={handleCompare}
                            disabled={!selectedFirst || !selectedSecond || meetings.length < 2}
                        >
                            <GitCompareArrows size={18} />
                            Compare Meetings
                        </button>

                        <button
                            className="comparison-reset-btn"
                            onClick={resetComparison}
                        >
                            <RefreshCw size={17} />
                            Reset
                        </button>
                    </div>
                </div>

                {meetings.length < 2 && (
                    <div className="comparison-notice">
                        <CalendarDays size={20} />
                        <p>Create at least two meetings to use the comparison feature.</p>
                    </div>
                )}

                {compared && firstMeeting && secondMeeting && (
                    <>
                        <div className="comparison-result-heading">
                            <div>
                                <h2>Comparison Results</h2>
                                <p>Review the outcomes of both selected meetings.</p>
                            </div>
                            <span>2 Meetings Selected</span>
                        </div>

                        <div className="comparison-results">
                            {renderMeetingColumn(
                                firstMeeting,
                                firstSummary,
                                firstActions
                            )}

                            <div className="comparison-divider">
                                <span>VS</span>
                            </div>

                            {renderMeetingColumn(
                                secondMeeting,
                                secondSummary,
                                secondActions
                            )}
                        </div>
                    </>
                )}

                {!compared && meetings.length >= 2 && (
                    <div className="comparison-placeholder">
                        <div className="comparison-placeholder-icon">
                            <GitCompareArrows size={35} />
                        </div>
                        <h3>Ready to Compare?</h3>
                        <p>
                            Select two different meetings above and click
                            Compare Meetings to see their results side by side.
                        </p>
                    </div>
                )}

            </div>
        </Layout>
    );
}

export default MeetingComparison;
