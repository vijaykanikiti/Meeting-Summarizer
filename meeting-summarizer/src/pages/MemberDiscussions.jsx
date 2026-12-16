
import React, { useEffect, useMemo, useState } from "react";
import {
    MessageSquare,
    Search,
    Plus,
    Send,
    CalendarDays,
    User,
    Trash2,
    X,
    MessageCircle,
    Clock,
    Users
} from "lucide-react";
import Layout from "../components/Layout";
import "../css/MemberDiscussions.css";

function MemberDiscussions() {
    const currentUser = JSON.parse(
        localStorage.getItem("meeting-user") ||
        sessionStorage.getItem("meeting-user") ||
        "{}"
    );

    const userName = currentUser.name || currentUser.fullName || "Team Member";

    const [meetings, setMeetings] = useState([]);
    const [discussions, setDiscussions] = useState([]);
    const [search, setSearch] = useState("");
    const [meetingFilter, setMeetingFilter] = useState("All");
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [selectedDiscussion, setSelectedDiscussion] = useState(null);

    const [newDiscussion, setNewDiscussion] = useState({
        title: "",
        meetingId: "",
        content: ""
    });

    const [commentText, setCommentText] = useState("");

    useEffect(() => {
        const savedMeetings = JSON.parse(
            localStorage.getItem("meetmind-meetings") || "[]"
        );

        const savedDiscussions = JSON.parse(
            localStorage.getItem("meetmind-discussions") || "[]"
        );

        setMeetings(savedMeetings);
        setDiscussions(savedDiscussions);
    }, []);

    const saveDiscussions = updated => {
        setDiscussions(updated);
        localStorage.setItem(
            "meetmind-discussions",
            JSON.stringify(updated)
        );

        if (selectedDiscussion) {
            const updatedSelected = updated.find(
                item => item.id === selectedDiscussion.id
            );

            if (updatedSelected) {
                setSelectedDiscussion(updatedSelected);
            }
        }
    };

    const getMeetingName = meetingId => {
        const meeting = meetings.find(
            item => String(item.id) === String(meetingId)
        );

        return meeting?.title || "General Discussion";
    };

    const filteredDiscussions = useMemo(() => {
        return discussions.filter(item => {
            const text = search.toLowerCase();

            const matchesSearch =
                (item.title || "").toLowerCase().includes(text) ||
                (item.content || "").toLowerCase().includes(text) ||
                (item.author || "").toLowerCase().includes(text);

            const matchesMeeting =
                meetingFilter === "All" ||
                String(item.meetingId) === String(meetingFilter);

            return matchesSearch && matchesMeeting;
        });
    }, [discussions, search, meetingFilter]);

    const totalComments = discussions.reduce(
        (total, item) => total + (item.comments?.length || 0),
        0
    );

    const createDiscussion = e => {
        e.preventDefault();

        if (!newDiscussion.title.trim() || !newDiscussion.content.trim()) {
            alert("Please enter a discussion title and message.");
            return;
        }

        const discussion = {
            id: Date.now(),
            title: newDiscussion.title.trim(),
            meetingId: newDiscussion.meetingId || "",
            content: newDiscussion.content.trim(),
            author: userName,
            createdAt: new Date().toISOString(),
            comments: []
        };

        saveDiscussions([discussion, ...discussions]);

        setNewDiscussion({
            title: "",
            meetingId: "",
            content: ""
        });

        setShowCreateModal(false);
    };

    const addComment = e => {
        e.preventDefault();

        if (!commentText.trim() || !selectedDiscussion) return;

        const comment = {
            id: Date.now(),
            author: userName,
            content: commentText.trim(),
            createdAt: new Date().toISOString()
        };

        const updated = discussions.map(item =>
            item.id === selectedDiscussion.id
                ? {
                    ...item,
                    comments: [...(item.comments || []), comment]
                }
                : item
        );

        saveDiscussions(updated);
        setCommentText("");
    };

    const deleteDiscussion = id => {
        const discussion = discussions.find(item => item.id === id);

        if (discussion?.author !== userName) {
            alert("You can only delete your own discussion posts.");
            return;
        }

        if (!window.confirm("Are you sure you want to delete this discussion?")) {
            return;
        }

        saveDiscussions(discussions.filter(item => item.id !== id));
        setSelectedDiscussion(null);
    };

    const formatDate = date => {
        if (!date) return "Recently";

        const parsed = new Date(date);

        if (Number.isNaN(parsed.getTime())) return "Recently";

        return parsed.toLocaleString("en-IN", {
            day: "numeric",
            month: "short",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit"
        });
    };

    return (
        <Layout userRole="member">
            <div className="member-discussions-page">

                {/* Header */}

                <div className="member-discussions-header">
                    <div>
                        <span className="member-discussion-eyebrow">
                            <MessageSquare size={15} /> TEAM COLLABORATION
                        </span>

                        <h1>Discussions</h1>

                        <p>
                            Share ideas, ask questions, and collaborate with your team.
                        </p>
                    </div>

                    <button
                        className="member-create-discussion-btn"
                        onClick={() => setShowCreateModal(true)}
                    >
                        <Plus size={18} />
                        New Discussion
                    </button>
                </div>

                {/* Statistics */}

                <div className="member-discussion-stats">

                    <div className="member-discussion-stat-card">
                        <div className="member-discussion-stat-icon purple">
                            <MessageSquare size={22} />
                        </div>
                        <div>
                            <h3>{discussions.length}</h3>
                            <p>Total Discussions</p>
                        </div>
                    </div>

                    <div className="member-discussion-stat-card">
                        <div className="member-discussion-stat-icon blue">
                            <MessageCircle size={22} />
                        </div>
                        <div>
                            <h3>{totalComments}</h3>
                            <p>Total Comments</p>
                        </div>
                    </div>

                    <div className="member-discussion-stat-card">
                        <div className="member-discussion-stat-icon green">
                            <Users size={22} />
                        </div>
                        <div>
                            <h3>{new Set(discussions.map(item => item.author)).size}</h3>
                            <p>Contributors</p>
                        </div>
                    </div>

                </div>

                {/* Search and Filter */}

                <div className="member-discussion-toolbar">

                    <div className="member-discussion-search">
                        <Search size={19} />
                        <input
                            type="text"
                            placeholder="Search discussions..."
                            value={search}
                            onChange={e => setSearch(e.target.value)}
                        />
                    </div>

                    <select
                        value={meetingFilter}
                        onChange={e => setMeetingFilter(e.target.value)}
                    >
                        <option value="All">All Meetings</option>

                        {meetings.map(meeting => (
                            <option key={meeting.id} value={meeting.id}>
                                {meeting.title}
                            </option>
                        ))}
                    </select>

                </div>

                {/* Discussion List */}

                <div className="member-discussion-list-heading">
                    <div>
                        <h2>Recent Discussions</h2>
                        <p>{filteredDiscussions.length} conversations</p>
                    </div>
                </div>

                {filteredDiscussions.length === 0 ? (

                    <div className="member-discussion-empty">
                        <div className="member-discussion-empty-icon">
                            <MessageSquare size={32} />
                        </div>

                        <h3>No discussions found</h3>

                        <p>
                            Start a conversation with your team by creating a new discussion.
                        </p>

                        <button
                            onClick={() => setShowCreateModal(true)}
                        >
                            <Plus size={17} /> Create Discussion
                        </button>
                    </div>

                ) : (

                    <div className="member-discussion-list">

                        {filteredDiscussions.map(item => (

                            <div className="member-discussion-card" key={item.id}>

                                <div className="member-discussion-avatar">
                                    {item.author?.charAt(0).toUpperCase() || "U"}
                                </div>

                                <div className="member-discussion-content">

                                    <div className="member-discussion-card-header">
                                        <div>
                                            <h3>{item.title}</h3>

                                            <div className="member-discussion-author">
                                                <User size={13} />
                                                {item.author}
                                                <span>•</span>
                                                <Clock size={13} />
                                                {formatDate(item.createdAt)}
                                            </div>
                                        </div>

                                        {item.author === userName && (
                                            <button
                                                className="member-discussion-delete-btn"
                                                onClick={() => deleteDiscussion(item.id)}
                                                title="Delete your discussion"
                                            >
                                                <Trash2 size={17} />
                                            </button>
                                        )}
                                    </div>

                                    <p className="member-discussion-description">
                                        {item.content}
                                    </p>

                                    <div className="member-discussion-card-footer">

                                        <span className="member-discussion-meeting">
                                            <CalendarDays size={14} />
                                            {getMeetingName(item.meetingId)}
                                        </span>

                                        <button
                                            onClick={() => setSelectedDiscussion(item)}
                                        >
                                            <MessageCircle size={16} />
                                            {item.comments?.length || 0} Comments
                                        </button>

                                    </div>

                                </div>

                            </div>

                        ))}

                    </div>

                )}

                {/* Create Discussion Modal */}

                {showCreateModal && (

                    <div
                        className="member-discussion-modal-overlay"
                        onClick={() => setShowCreateModal(false)}
                    >
                        <div
                            className="member-discussion-modal"
                            onClick={e => e.stopPropagation()}
                        >

                            <div className="member-discussion-modal-header">
                                <div>
                                    <h2>Create Discussion</h2>
                                    <p>Start a conversation with your team.</p>
                                </div>

                                <button
                                    onClick={() => setShowCreateModal(false)}
                                >
                                    <X size={21} />
                                </button>
                            </div>

                            <form onSubmit={createDiscussion}>

                                <label>Discussion Title *</label>
                                <input
                                    type="text"
                                    placeholder="Enter discussion title"
                                    value={newDiscussion.title}
                                    onChange={e =>
                                        setNewDiscussion({
                                            ...newDiscussion,
                                            title: e.target.value
                                        })
                                    }
                                    required
                                />

                                <label>Related Meeting</label>
                                <select
                                    value={newDiscussion.meetingId}
                                    onChange={e =>
                                        setNewDiscussion({
                                            ...newDiscussion,
                                            meetingId: e.target.value
                                        })
                                    }
                                >
                                    <option value="">General Discussion</option>

                                    {meetings.map(meeting => (
                                        <option key={meeting.id} value={meeting.id}>
                                            {meeting.title}
                                        </option>
                                    ))}
                                </select>

                                <label>Your Message *</label>
                                <textarea
                                    rows="5"
                                    placeholder="Write your discussion message..."
                                    value={newDiscussion.content}
                                    onChange={e =>
                                        setNewDiscussion({
                                            ...newDiscussion,
                                            content: e.target.value
                                        })
                                    }
                                    required
                                />

                                <div className="member-discussion-modal-actions">
                                    <button
                                        type="button"
                                        className="member-discussion-cancel-btn"
                                        onClick={() => setShowCreateModal(false)}
                                    >
                                        Cancel
                                    </button>

                                    <button
                                        type="submit"
                                        className="member-discussion-submit-btn"
                                    >
                                        <Send size={16} /> Publish Discussion
                                    </button>
                                </div>

                            </form>

                        </div>
                    </div>

                )}

                {/* Discussion Details and Comments */}

                {selectedDiscussion && (

                    <div
                        className="member-discussion-modal-overlay"
                        onClick={() => setSelectedDiscussion(null)}
                    >
                        <div
                            className="member-discussion-modal discussion-details-modal"
                            onClick={e => e.stopPropagation()}
                        >

                            <div className="member-discussion-modal-header">
                                <div>
                                    <h2>{selectedDiscussion.title}</h2>
                                    <p>
                                        Posted by {selectedDiscussion.author} • {formatDate(selectedDiscussion.createdAt)}
                                    </p>
                                </div>

                                <button
                                    onClick={() => setSelectedDiscussion(null)}
                                >
                                    <X size={21} />
                                </button>
                            </div>

                            <div className="member-discussion-details-content">

                                <div className="member-discussion-original-post">
                                    <p>{selectedDiscussion.content}</p>
                                    <span>
                                        <CalendarDays size={14} />
                                        {getMeetingName(selectedDiscussion.meetingId)}
                                    </span>
                                </div>

                                <h3>
                                    Comments ({selectedDiscussion.comments?.length || 0})
                                </h3>

                                <div className="member-discussion-comments">

                                    {selectedDiscussion.comments?.length ? (

                                        selectedDiscussion.comments.map(comment => (

                                            <div className="member-discussion-comment" key={comment.id}>

                                                <div className="member-discussion-comment-avatar">
                                                    {comment.author?.charAt(0).toUpperCase() || "U"}
                                                </div>

                                                <div>
                                                    <div className="member-comment-author">
                                                        <strong>{comment.author}</strong>
                                                        <span>{formatDate(comment.createdAt)}</span>
                                                    </div>

                                                    <p>{comment.content}</p>
                                                </div>

                                            </div>

                                        ))

                                    ) : (

                                        <p className="member-no-comments">
                                            No comments yet. Start the conversation!
                                        </p>

                                    )}

                                </div>

                                <form
                                    className="member-discussion-comment-form"
                                    onSubmit={addComment}
                                >
                                    <textarea
                                        rows="2"
                                        placeholder="Write a comment..."
                                        value={commentText}
                                        onChange={e => setCommentText(e.target.value)}
                                    />

                                    <button type="submit" disabled={!commentText.trim()}>
                                        <Send size={17} />
                                        Send
                                    </button>
                                </form>

                            </div>

                        </div>
                    </div>

                )}

            </div>
        </Layout>
    );
}

export default MemberDiscussions;
