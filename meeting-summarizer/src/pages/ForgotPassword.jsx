
import React, { useState } from "react";
import { Link } from "react-router-dom";
import {
    Mail,
    ArrowLeft,
    ArrowRight,
    Moon,
    Sun,
    Sparkles,
    CheckCircle
} from "lucide-react";

import { useTheme } from "../context/ThemeContext";
import "../css/ForgotPassword.css";

function ForgotPassword() {
    const { theme, toggleTheme } = useTheme();

    const [email, setEmail] = useState("");
    const [error, setError] = useState("");
    const [submitted, setSubmitted] = useState(false);

    const handleSubmit = (e) => {
        e.preventDefault();

        if (!email.trim()) {
            setError("Please enter your email address.");
            return;
        }

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            setError("Please enter a valid email address.");
            return;
        }

        setError("");

        // Temporary frontend demonstration.
        // Real reset emails will be implemented in the backend.
        setSubmitted(true);
    };

    return (
        <div className="forgot-page">

            <div className="forgot-left">

                <Link to="/" className="forgot-logo">
                    <span className="forgot-logo-icon">
                        <Sparkles size={23} />
                    </span>
                    MeetMind<span>AI</span>
                </Link>

                <div className="forgot-left-content">

                    <div className="forgot-badge">
                        <Sparkles size={15} />
                        Smart Meeting Management
                    </div>

                    <h1>
                        Your Meetings.
                        <span> Your Ideas. Your Progress.</span>
                    </h1>

                    <p>
                        MeetMind AI helps you turn conversations into
                        clear summaries, important decisions, and
                        organized action items.
                    </p>

                    <div className="forgot-feature">
                        <CheckCircle size={20} />
                        Never lose track of important meeting outcomes.
                    </div>

                </div>

                <div className="forgot-left-footer">
                    © 2026 MeetMind AI. All rights reserved.
                </div>

            </div>

            <div className="forgot-right">

                <button
                    className="forgot-theme-btn"
                    type="button"
                    onClick={toggleTheme}
                    aria-label="Toggle theme"
                >
                    {theme === "light"
                        ? <Moon size={20} />
                        : <Sun size={20} />
                    }
                </button>

                <div className="forgot-card">

                    {!submitted ? (
                        <>
                            <div className="forgot-icon">
                                <Mail size={30} />
                            </div>

                            <h2>Forgot Password?</h2>

                            <p className="forgot-description">
                                Don't worry! Enter your registered email
                                address and we'll help you reset your password.
                            </p>

                            <form onSubmit={handleSubmit}>

                                <div className="forgot-field">
                                    <label>Email Address</label>

                                    <div className="forgot-input-wrapper">
                                        <Mail size={19} />

                                        <input
                                            type="email"
                                            placeholder="Enter your registered email"
                                            value={email}
                                            onChange={(e) => {
                                                setEmail(e.target.value);
                                                setError("");
                                            }}
                                        />
                                    </div>
                                </div>

                                {error && (
                                    <div className="forgot-error">
                                        {error}
                                    </div>
                                )}

                                <button
                                    type="submit"
                                    className="forgot-submit-btn"
                                >
                                    Send Reset Instructions
                                    <ArrowRight size={18} />
                                </button>

                            </form>
                        </>
                    ) : (
                        <div className="forgot-success">

                            <div className="forgot-success-icon">
                                <CheckCircle size={35} />
                            </div>

                            <h2>Request Submitted!</h2>

                            <p>
                                Your password reset request has been
                                submitted for:
                            </p>

                            <strong>{email}</strong>

                            <p className="forgot-success-note">
                                This is a frontend demonstration.
                                No actual reset email has been sent yet.
                            </p>

                            <button
                                className="forgot-submit-btn"
                                type="button"
                                onClick={() => {
                                    setSubmitted(false);
                                    setEmail("");
                                }}
                            >
                                Try Another Email
                            </button>

                        </div>
                    )}

                    <Link to="/login" className="forgot-back-link">
                        <ArrowLeft size={17} />
                        Back to Login
                    </Link>

                </div>

            </div>

        </div>
    );
}

export default ForgotPassword;
