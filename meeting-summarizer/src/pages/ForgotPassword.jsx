
import React, { useState } from "react";
import { Link } from "react-router-dom";

import {
    Mail,
    ArrowLeft,
    ArrowRight,
    Moon,
    Sun,
    Sparkles,
    CheckCircle,
    ShieldCheck,
    Loader2
} from "lucide-react";

import { useTheme } from "../context/ThemeContext";
import "../css/ForgotPassword.css";
import API_BASE_URL from "../api/config";

function ForgotPassword() {

    const { theme, toggleTheme } = useTheme();

    const [email, setEmail] = useState("");
    const [otp, setOtp] = useState("");

    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const [otpSent, setOtpSent] = useState(false);
    const [verified, setVerified] = useState(false);

    // STEP 1: Send OTP
    const handleSendOtp = async (e) => {

        e.preventDefault();

        if (!email.trim()) {
            setError("Please enter your email address.");
            return;
        }

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            setError("Please enter a valid email address.");
            return;
        }

        setLoading(true);
        setError("");

        try {

            const response = await fetch(
                `${API_BASE_URL}/api/users/forgot-password`,
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({
                        email: email.trim()
                    })
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.message || data.error ||
                    "Unable to send OTP."
                );
            }

            setOtpSent(true);

        } catch (err) {

            setError(err.message || "Something went wrong.");

        } finally {

            setLoading(false);

        }
    };

    // STEP 2: Verify OTP
    const handleVerifyOtp = async (e) => {

        e.preventDefault();

        if (!/^\d{6}$/.test(otp)) {
            setError("Please enter a valid 6-digit OTP.");
            return;
        }

        setLoading(true);
        setError("");

        try {

            const response = await fetch(
                `${API_BASE_URL}/api/users/verify-otp`,
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({
                        email: email.trim(),
                        otp: otp
                    })
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.message || data.error ||
                    "Invalid OTP."
                );
            }

            setVerified(true);

        } catch (err) {

            setError(err.message || "OTP verification failed.");

        } finally {

            setLoading(false);

        }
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

                    {!otpSent ? (

                        <>
                            <div className="forgot-icon">
                                <Mail size={30} />
                            </div>

                            <h2>Forgot Password?</h2>

                            <p className="forgot-description">
                                Enter your registered email address.
                                We'll send you a 6-digit OTP to reset
                                your password.
                            </p>

                            <form onSubmit={handleSendOtp}>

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
                                            disabled={loading}
                                            required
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
                                    disabled={loading}
                                >
                                    {loading ? (
                                        <>
                                            <Loader2 size={18} />
                                            Sending OTP...
                                        </>
                                    ) : (
                                        <>
                                            Send OTP
                                            <ArrowRight size={18} />
                                        </>
                                    )}
                                </button>

                            </form>
                        </>

                    ) : !verified ? (

                        <>
                            <div className="forgot-icon">
                                <ShieldCheck size={30} />
                            </div>

                            <h2>Verify OTP</h2>

                            <p className="forgot-description">
                                Enter the 6-digit OTP sent to
                                <strong> {email}</strong>.
                                The OTP expires in 5 minutes.
                            </p>

                            <form onSubmit={handleVerifyOtp}>

                                <div className="forgot-field">

                                    <label>Enter OTP</label>

                                    <div className="forgot-input-wrapper">

                                        <ShieldCheck size={19} />

                                        <input
                                            type="text"
                                            inputMode="numeric"
                                            maxLength={6}
                                            placeholder="Enter 6-digit OTP"
                                            value={otp}
                                            onChange={(e) => {
                                                setOtp(
                                                    e.target.value.replace(/\D/g, "")
                                                );
                                                setError("");
                                            }}
                                            disabled={loading}
                                            required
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
                                    disabled={loading}
                                >
                                    {loading ? (
                                        <>
                                            <Loader2 size={18} />
                                            Verifying...
                                        </>
                                    ) : (
                                        <>
                                            Verify OTP
                                            <ArrowRight size={18} />
                                        </>
                                    )}
                                </button>

                            </form>

                            <button
                                type="button"
                                className="forgot-back-link"
                                onClick={() => {
                                    setOtpSent(false);
                                    setOtp("");
                                    setError("");
                                }}
                            >
                                <ArrowLeft size={17} />
                                Change Email
                            </button>

                        </>

                    ) : (

                        <div className="forgot-success">

                            <div className="forgot-success-icon">
                                <CheckCircle size={35} />
                            </div>

                            <h2>OTP Verified!</h2>

                            <p>
                                Your email has been verified successfully.
                                You can now create your new password.
                            </p>

                            <button
                                type="button"
                                className="forgot-submit-btn"
                                onClick={() =>
                                    window.location.assign(
                                        `/reset-password?email=${encodeURIComponent(email)}&otp=${encodeURIComponent(otp)}`
                                    )
                                }
                            >
                                Continue to Reset Password
                                <ArrowRight size={18} />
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
