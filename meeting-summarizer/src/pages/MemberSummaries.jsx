
import React, { useEffect, useMemo, useState } from "react";
import {
    FileText,
    Search,
    Eye,
    X,
    CheckCircle,
    ListChecks,
    MessageSquare,
    CalendarDays,
    Sparkles,
    Target,
    Clock
} from "lucide-react";
import Layout from "../components/Layout";
import "../css/MemberSummaries.css";

function MemberSummaries() {
    const [meetings, setMeetings] = useState([]);
    const [summaries, setSummaries] = useState([]);
    const [search, setSearch] = useState("");
    const [sentimentFilter, setSentimentFilter] = useState("All");
    const [selectedSummary, setSelectedSummary] = useState(null);

    useEffect(() => {
        const savedMeetings = JSON.parse(
            localStorage.getItem("meetmind-meetings") || "[]"
        );

        const savedSummaries = JSON.parse(
            localStorage.getItem("meetmind-summaries") || "{}"
        );

        setMeetings(savedMeetings);

        const summaryList = Object.entries(savedSummaries).map(
            ([meetingId, summary]) => {
                const meeting = savedMeetings.find(
                    item => String(item.id) === String(meetingId)
                );

                return {
                    ...summary,
                    meetingId,
                    meetingTitle: meeting?.title || "Untitled Meeting",
                    meetingDate: meeting?.date || "",
                    meetingTime: meeting?.time || ""
                };
            }
        );

        setSummaries(summaryList);
    }, []);

    const filteredSummaries = useMemo(() => {
        return summaries.filter(summary => {
            const searchText = search.toLowerCase();

            const matchesSearch =
                (summary.meetingTitle || "").toLowerCase().includes(searchText) ||
                (summary.overview || "").toLowerCase().includes(searchText);

            const sentiment = String(summary.sentiment || "Not Available").toLowerCase();

            const matchesSentiment =
                sentimentFilter === "All" ||
                sentiment === sentimentFilter.toLowerCase();

            return matchesSearch && matchesSentiment;
        });
    }, [summaries, search, sentimentFilter]);

    const totalKeyPoints = summaries.reduce(
        (total, item) => total + (Array.isArray(item.keyPoints) ? item.keyPoints.length : 0),
        0
    );

    const totalDecisions = summaries.reduce(
        (total, item) => total + (Array.isArray(item.decisions) ? item.decisions.length : 0),
        0
    );

    const getSentimentClass = sentiment => {
        const value = String(sentiment || "unknown").toLowerCase();

        if (value.includes("positive")) return "positive";
        if (value.includes("negative")) return "negative";
        if (value.includes("neutral")) return "neutral";

        return "unknown";
    };

    const formatDate = date => {
        if (!date) return "Date not available";

        const parsedDate = new Date(date);

        if (Number.isNaN(parsedDate.getTime())) return date;

        return parsedDate.toLocaleDateString("en-IN", {
            day: "numeric",
            month: "short",
            year: "numeric"
        });
    };

    return (
        <Layout userRole="member">
            <div className="member-summaries-page">

                <div className="member-summary-header">
                    <div>
                        <span className="member-summary-label">
                            <Sparkles size={15} /> AI INSIGHTS
                        </span>
                        <h1>Meeting Summaries</h1>
                        <p>
                            Review AI-generated summaries and important meeting outcomes.
                        </p>
                    </div>
                </div>

                {/* Statistics */}

                <div className="member-summary-stats">

                    <div className="member-summary-stat-card">
                        <div className="member-stat-icon purple">
                            <FileText size={22} />
                        </div>
                        <div>
                            <h3>{summaries.length}</h3>
                            <p>Total Summaries</p>
                        </div>
                    </div>

                    <div className="member-summary-stat-card">
                        <div className="member-stat-icon blue">
                            <MessageSquare size={22} />
                        </div>
                        <div>
                            <h3>{totalKeyPoints}</h3>
                            <p>Key Discussion Points</p>
                        </div>
                    </div>

                    <div className="member-summary-stat-card">
                        <div className="member-stat-icon green">
                            <CheckCircle size={22} />
                        </div>
                        <div>
                            <h3>{totalDecisions}</h3>
                            <p>Decisions Made</p>
                        </div>
                    </div>

                </div>

                {/* Search and Filter */}

                <div className="member-summary-toolbar">

                    <div className="member-summary-search">
                        <Search size={19} />
                        <input
                            type="text"
                            placeholder="Search meeting or summary..."
                            value={search}
                            onChange={e => setSearch(e.target.value)}
                        />
                    </div>

                    <select
                        value={sentimentFilter}
                        onChange={e => setSentimentFilter(e.target.value)}
                    >
                        <option value="All">All Sentiments</option>
                        <option value="Positive">Positive</option>
                        <option value="Neutral">Neutral</option>
                        <option value="Negative">Negative</option>
                    </select>

                </div>

                {/* Summary Cards */}

                <div className="member-summary-section-heading">
                    <div>
                        <h2>Available Summaries</h2>
                        <p>
                            {filteredSummaries.length} summaries found
                        </p>
                    </div>
                </div>

                {filteredSummaries.length === 0 ? (

                    <div className="member-summary-empty">
                        <div className="member-empty-icon">
                            <FileText size={32} />
                        </div>
                        <h3>No summaries found</h3>
                        <p>
                            Meeting summaries will appear here when they are available.
                        </p>
                    </div>

                ) : (

                    <div className="member-summary-grid">

                        {filteredSummaries.map((summary, index) => (

                            <div
                                className="member-summary-card"
                                key={summary.meetingId || index}
                            >

                                <div className="member-summary-card-top">
                                    <div className="member-card-file-icon">
                                        <FileText size={21} />
                                    </div>

                                    <span className={`member-sentiment ${getSentimentClass(summary.sentiment)}`}>
                                        {summary.sentiment || "Not Available"}
                                    </span>
                                </div>

                                <h3>{summary.meetingTitle}</h3>

                                <div className="member-summary-date">
                                    <CalendarDays size={15} />
                                    {formatDate(summary.meetingDate)}
                                </div>

                                <p className="member-summary-overview">
                                    {summary.overview || "No overview available for this meeting."}
                                </p>

                                <div className="member-summary-card-info">
                                    <span>
                                        <MessageSquare size={15} />
                                        {summary.keyPoints?.length || 0} Key Points
                                    </span>

                                    <span>
                                        <CheckCircle size={15} />
                                        {summary.decisions?.length || 0} Decisions
                                    </span>
                                </div>

                                <button
                                    className="member-view-summary-btn"
                                    onClick={() => setSelectedSummary(summary)}
                                >
                                    <Eye size={17} />
                                    View Full Summary
                                </button>

                            </div>

                        ))}

                    </div>

                )}

                {/* Summary Details Modal */}

                {selectedSummary && (

                    <div
                        className="member-summary-modal-overlay"
                        onClick={() => setSelectedSummary(null)}
                    >
                        <div
                            className="member-summary-modal"
                            onClick={e => e.stopPropagation()}
                        >

                            <div className="member-summary-modal-header">
                                <div>
                                    <span className="member-summary-label">
                                        <Sparkles size={14} /> AI MEETING REPORT
                                    </span>
                                    <h2>{selectedSummary.meetingTitle}</h2>
                                    <p>
                                        {formatDate(selectedSummary.meetingDate)}
                                        {selectedSummary.meetingTime
                                            ? ` • ${selectedSummary.meetingTime}`
                                            : ""}
                                    </p>
                                </div>

                                <button
                                    className="member-modal-close"
                                    onClick={() => setSelectedSummary(null)}
                                >
                                    <X size={21} />
                                </button>
                            </div>

                            <div className="member-summary-modal-content">

                                <section className="member-detail-section">
                                    <h3>
                                        <FileText size={19} /> Meeting Overview
                                    </h3>
                                    <p>
                                        {selectedSummary.overview || "No overview available."}
                                    </p>
                                </section>

                                <section className="member-detail-section">
                                    <h3>
                                        <MessageSquare size={19} /> Key Discussion Points
                                    </h3>

                                    {selectedSummary.keyPoints?.length ? (
                                        <ul>
                                            {selectedSummary.keyPoints.map((point, index) => (
                                                <li key={index}>
                                                    {typeof point === "string"
                                                        ? point
                                                        : point.text || point.title || JSON.stringify(point)}
                                                </li>
                                            ))}
                                        </ul>
                                    ) : (
                                        <p>No key points available.</p>
                                    )}
                                </section>

                                <section className="member-detail-section">
                                    <h3>
                                        <CheckCircle size={19} /> Decisions
                                    </h3>

                                    {selectedSummary.decisions?.length ? (
                                        <ul>
                                            {selectedSummary.decisions.map((decision, index) => (
                                                <li key={index}>
                                                    {typeof decision === "string"
                                                        ? decision
                                                        : decision.text || decision.title || JSON.stringify(decision)}
                                                </li>
                                            ))}
                                        </ul>
                                    ) : (
                                        <p>No decisions recorded.</p>
                                    )}
                                </section>

                                <section className="member-detail-section">
                                    <h3>
                                        <ListChecks size={19} /> Action Items
                                    </h3>

                                    {selectedSummary.actionItems?.length ? (
                                        <ul>
                                            {selectedSummary.actionItems.map((item, index) => (
                                                <li key={index}>
                                                    {typeof item === "string"
                                                        ? item
                                                        : item.title || item.task || item.description || JSON.stringify(item)}
                                                </li>
                                            ))}
                                        </ul>
                                    ) : (
                                        <p>No action items available.</p>
                                    )}
                                </section>

                                <section className="member-detail-section">
                                    <h3>
                                        <Target size={19} /> Topics Discussed
                                    </h3>

                                    {selectedSummary.topics?.length ? (
                                        <div className="member-topic-list">
                                            {selectedSummary.topics.map((topic, index) => (
                                                <span key={index}>
                                                    {typeof topic === "string"
                                                        ? topic
                                                        : topic.name || topic.title || JSON.stringify(topic)}
                                                </span>
                                            ))}
                                        </div>
                                    ) : (
                                        <p>No topics available.</p>
                                    )}
                                </section>

                                <section className="member-detail-section">
                                    <h3>
                                        <Sparkles size={19} /> Meeting Sentiment
                                    </h3>

                                    <span className={`member-sentiment ${getSentimentClass(selectedSummary.sentiment)}`}>
                                        {selectedSummary.sentiment || "Not Available"}
                                    </span>
                                </section>

                            </div>

                            <div className="member-summary-modal-footer">
                                <button
                                    onClick={() => setSelectedSummary(null)}
                                >
                                    Close Summary
                                </button>
                            </div>

                        </div>
                    </div>

                )}

            </div>
        </Layout>
    );
}

export default MemberSummaries;
