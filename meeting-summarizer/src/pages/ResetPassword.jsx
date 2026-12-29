
import React, { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";

import {
    Lock,
    Eye,
    EyeOff,
    ArrowLeft,
    ArrowRight,
    Moon,
    Sun,
    Sparkles,
    CheckCircle,
    Loader2
} from "lucide-react";

import { useTheme } from "../context/ThemeContext";
import "../css/ResetPassword.css";
import API_BASE_URL from "../api/config";

function ResetPassword() {

    const { theme, toggleTheme } = useTheme();

    const [searchParams] = useSearchParams();
    const navigate = useNavigate();

    const email = searchParams.get("email");
    const otp = searchParams.get("otp");

    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");

    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);

    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState(false);

    const handleSubmit = async (e) => {

        e.preventDefault();

        if (!email || !otp) {
            setError("Email or OTP is missing. Please verify your OTP again.");
            return;
        }

        if (password.length < 8) {
            setError("Password must contain at least 8 characters.");
            return;
        }

        if (password !== confirmPassword) {
            setError("Passwords do not match.");
            return;
        }

        setLoading(true);
        setError("");

        try {

            const response = await fetch(
                `${API_BASE_URL}/api/users/reset-password`,
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({
                        email: email,
                        otp: otp,
                        newPassword: password
                    })
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.message ||
                    data.error ||
                    "Unable to reset password."
                );
            }

            setSuccess(true);

        } catch (err) {

            setError(
                err.message || "Something went wrong. Please try again."
            );

        } finally {

            setLoading(false);

        }
    };

    return (
        <div className="reset-page">

            <div className="reset-left">

                <Link to="/" className="reset-logo">
                    <span className="reset-logo-icon">
                        <Sparkles size={23} />
                    </span>
                    MeetMind<span>AI</span>
                </Link>

                <div className="reset-left-content">

                    <div className="reset-badge">
                        <Sparkles size={15} />
                        Secure Account Recovery
                    </div>

                    <h1>
                        A Fresh Start.
                        <span> A Secure Password.</span>
                    </h1>

                    <p>
                        Create a new password to securely access
                        your MeetMind AI account and continue
                        managing your meetings.
                    </p>

                    <div className="reset-feature">
                        <CheckCircle size={20} />
                        Keep your account safe and protected.
                    </div>

                </div>

                <div className="reset-left-footer">
                    © 2026 MeetMind AI. All rights reserved.
                </div>

            </div>

            <div className="reset-right">

                <button
                    className="reset-theme-btn"
                    type="button"
                    onClick={toggleTheme}
                    aria-label="Toggle theme"
                >
                    {theme === "light"
                        ? <Moon size={20} />
                        : <Sun size={20} />
                    }
                </button>

                <div className="reset-card">

                    {!success ? (

                        <>
                            <div className="reset-icon">
                                <Lock size={30} />
                            </div>

                            <h2>Reset Password</h2>

                            <p className="reset-description">
                                Create a new password for your account.
                            </p>

                            {!email || !otp ? (
                                <div className="reset-error">
                                    Your verification details are missing.
                                    Please request a new OTP.
                                    <Link to="/forgot-password">
                                        Go to Forgot Password
                                    </Link>
                                </div>
                            ) : (

                                <form onSubmit={handleSubmit}>

                                    <div className="reset-field">

                                        <label>New Password</label>

                                        <div className="reset-input-wrapper">

                                            <Lock size={19} />

                                            <input
                                                type={showPassword ? "text" : "password"}
                                                placeholder="Enter new password"
                                                value={password}
                                                onChange={(e) => {
                                                    setPassword(e.target.value);
                                                    setError("");
                                                }}
                                                required
                                            />

                                            <button
                                                type="button"
                                                className="reset-eye-btn"
                                                onClick={() =>
                                                    setShowPassword(!showPassword)
                                                }
                                            >
                                                {showPassword
                                                    ? <EyeOff size={19} />
                                                    : <Eye size={19} />
                                                }
                                            </button>

                                        </div>

                                    </div>

                                    <div className="reset-field">

                                        <label>Confirm Password</label>

                                        <div className="reset-input-wrapper">

                                            <Lock size={19} />

                                            <input
                                                type={
                                                    showConfirmPassword
                                                        ? "text"
                                                        : "password"
                                                }
                                                placeholder="Confirm new password"
                                                value={confirmPassword}
                                                onChange={(e) => {
                                                    setConfirmPassword(e.target.value);
                                                    setError("");
                                                }}
                                                required
                                            />

                                            <button
                                                type="button"
                                                className="reset-eye-btn"
                                                onClick={() =>
                                                    setShowConfirmPassword(
                                                        !showConfirmPassword
                                                    )
                                                }
                                            >
                                                {showConfirmPassword
                                                    ? <EyeOff size={19} />
                                                    : <Eye size={19} />
                                                }
                                            </button>

                                        </div>

                                    </div>

                                    {error && (
                                        <div className="reset-error">
                                            {error}
                                        </div>
                                    )}

                                    <button
                                        type="submit"
                                        className="reset-submit-btn"
                                        disabled={loading}
                                    >
                                        {loading ? (
                                            <>
                                                <Loader2 size={18} />
                                                Updating Password...
                                            </>
                                        ) : (
                                            <>
                                                Reset Password
                                                <ArrowRight size={18} />
                                            </>
                                        )}
                                    </button>

                                </form>

                            )}

                        </>

                    ) : (

                        <div className="reset-success">

                            <div className="reset-success-icon">
                                <CheckCircle size={35} />
                            </div>

                            <h2>Password Reset Successful!</h2>

                            <p>
                                Your password has been updated successfully.
                                You can now log in using your new password.
                            </p>

                            <button
                                type="button"
                                className="reset-submit-btn"
                                onClick={() => navigate("/login")}
                            >
                                Go to Login
                                <ArrowRight size={18} />
                            </button>

                        </div>

                    )}

                    {!success && (
                        <Link to="/login" className="reset-back-link">
                            <ArrowLeft size={17} />
                            Back to Login
                        </Link>
                    )}

                </div>

            </div>

        </div>
    );
}

export default ResetPassword;
