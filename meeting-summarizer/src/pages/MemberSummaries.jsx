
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
    Target
} from "lucide-react";

import Layout from "../components/Layout";
import { getAllMeetings } from "../api/meetingApi";
import { getAllSummaries } from "../api/summaryApi";
import { getAllActionItems } from "../api/actionItemApi";
import "../css/MemberSummaries.css";

function MemberSummaries() {
    const [meetings, setMeetings] = useState([]);
    const [summaries, setSummaries] = useState([]);
    const [actionItems, setActionItems] = useState([]);

    const [search, setSearch] = useState("");
    const [sentimentFilter, setSentimentFilter] = useState("All");
    const [selectedSummary, setSelectedSummary] = useState(null);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    // Handle different API response formats.
    const getArray = (response) => {
        if (Array.isArray(response)) return response;
        if (Array.isArray(response?.data)) return response.data;
        if (Array.isArray(response?.content)) return response.content;
        if (Array.isArray(response?.data?.content)) {
            return response.data.content;
        }
        return [];
    };

    // Convert backend JSON/string fields into arrays.
    const parseList = (value) => {
        if (Array.isArray(value)) return value;

        if (!value) return [];

        if (typeof value === "string") {
            const trimmed = value.trim();

            if (!trimmed) return [];

            try {
                const parsed = JSON.parse(trimmed);
                if (Array.isArray(parsed)) return parsed;
            } catch {
                // Treat normal text as a list separated by new lines.
            }

            return trimmed
                .split(/\n/)
                .map(item => item.replace(/^[-•*]\s*/, "").trim())
                .filter(Boolean);
        }

        return [];
    };

    const getItemText = (item) => {
        if (typeof item === "string") return item;

        return (
            item?.text ||
            item?.title ||
            item?.name ||
            item?.task ||
            item?.description ||
            JSON.stringify(item)
        );
    };

    const normalizeSummary = (summary, meetingList, taskList) => {
        const meeting = meetingList.find(
            item => String(item.id) === String(summary.meetingId)
        );

        const relatedTasks = taskList.filter(
            task => String(task.meetingId) === String(summary.meetingId)
        );

        return {
            ...summary,
            id: summary.id,
            meetingId: summary.meetingId,
            meetingTitle: meeting?.title || "Untitled Meeting",
            meetingDate: meeting?.meetingDate || summary.createdAt || "",
            meetingTime: meeting?.meetingTime || "",
            overview: summary.overview || "",
            detailedSummary: summary.detailedSummary || "",
            keyPoints: parseList(summary.keyPoints),
            decisions: parseList(summary.decisions),
            topics: parseList(summary.topics),
            actionItems: relatedTasks,
            sentiment: summary.sentiment || "Not Available"
        };
    };

    // Load data from backend.
    const fetchData = async () => {
        try {
            setLoading(true);
            setError("");

            const [meetingResponse, summaryResponse, taskResponse] =
                await Promise.all([
                    getAllMeetings(),
                    getAllSummaries(),
                    getAllActionItems()
                ]);

            const meetingList = getArray(meetingResponse);
            const summaryList = getArray(summaryResponse);
            const taskList = getArray(taskResponse);

            setMeetings(meetingList);
            setActionItems(taskList);

            const normalizedSummaries = summaryList.map(summary =>
                normalizeSummary(summary, meetingList, taskList)
            );

            setSummaries(normalizedSummaries);
        } catch (err) {
            console.error("Error loading member summaries:", err);

            setError(
                err.response?.data?.message ||
                err.response?.data?.error ||
                "Unable to load summaries. Please check your backend connection."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    // Search and sentiment filtering.
    const filteredSummaries = useMemo(() => {
        return summaries.filter(summary => {
            const searchText = search.toLowerCase();

            const matchesSearch =
                (summary.meetingTitle || "").toLowerCase().includes(searchText) ||
                (summary.overview || "").toLowerCase().includes(searchText) ||
                (summary.detailedSummary || "").toLowerCase().includes(searchText);

            const sentiment = String(
                summary.sentiment || "Not Available"
            ).toLowerCase();

            const matchesSentiment =
                sentimentFilter === "All" ||
                sentiment.includes(sentimentFilter.toLowerCase());

            return matchesSearch && matchesSentiment;
        });
    }, [summaries, search, sentimentFilter]);

    const totalKeyPoints = summaries.reduce(
        (total, item) => total + item.keyPoints.length,
        0
    );

    const totalDecisions = summaries.reduce(
        (total, item) => total + item.decisions.length,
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
                        <p>{filteredSummaries.length} summaries found</p>
                    </div>
                </div>

                {loading ? (

                    <div className="member-summary-empty">
                        <h3>Loading summaries...</h3>
                        <p>Please wait while meeting summaries are loaded.</p>
                    </div>

                ) : error ? (

                    <div className="member-summary-empty">
                        <h3>Unable to load summaries</h3>
                        <p>{error}</p>

                        <button
                            className="member-view-summary-btn"
                            onClick={fetchData}
                        >
                            Try Again
                        </button>
                    </div>

                ) : filteredSummaries.length === 0 ? (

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
                                key={summary.id || `${summary.meetingId}-${index}`}
                            >

                                <div className="member-summary-card-top">
                                    <div className="member-card-file-icon">
                                        <FileText size={21} />
                                    </div>

                                    <span
                                        className={`member-sentiment ${getSentimentClass(summary.sentiment)}`}
                                    >
                                        {summary.sentiment}
                                    </span>
                                </div>

                                <h3>{summary.meetingTitle}</h3>

                                <div className="member-summary-date">
                                    <CalendarDays size={15} />
                                    {formatDate(summary.meetingDate)}
                                </div>

                                <p className="member-summary-overview">
                                    {summary.overview ||
                                        "No overview available for this meeting."}
                                </p>

                                <div className="member-summary-card-info">
                                    <span>
                                        <MessageSquare size={15} />
                                        {summary.keyPoints.length} Key Points
                                    </span>

                                    <span>
                                        <CheckCircle size={15} />
                                        {summary.decisions.length} Decisions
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
                                        {selectedSummary.overview ||
                                            "No overview available."}
                                    </p>

                                    {selectedSummary.detailedSummary && (
                                        <>
                                            <h3>Detailed Summary</h3>
                                            <p>{selectedSummary.detailedSummary}</p>
                                        </>
                                    )}
                                </section>

                                <section className="member-detail-section">
                                    <h3>
                                        <MessageSquare size={19} /> Key Discussion Points
                                    </h3>

                                    {selectedSummary.keyPoints.length > 0 ? (
                                        <ul>
                                            {selectedSummary.keyPoints.map((point, index) => (
                                                <li key={index}>
                                                    {getItemText(point)}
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

                                    {selectedSummary.decisions.length > 0 ? (
                                        <ul>
                                            {selectedSummary.decisions.map((decision, index) => (
                                                <li key={index}>
                                                    {getItemText(decision)}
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

                                    {selectedSummary.actionItems.length > 0 ? (
                                        <ul>
                                            {selectedSummary.actionItems.map((item, index) => (
                                                <li key={index}>
                                                    {item.title || item.task || item.description}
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

                                    {selectedSummary.topics.length > 0 ? (
                                        <div className="member-topic-list">
                                            {selectedSummary.topics.map((topic, index) => (
                                                <span key={index}>
                                                    {getItemText(topic)}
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

                                    <span
                                        className={`member-sentiment ${getSentimentClass(selectedSummary.sentiment)}`}
                                    >
                                        {selectedSummary.sentiment}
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
