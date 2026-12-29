
import React, { useState, useEffect, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";

import {
    Mail,
    Lock,
    Eye,
    EyeOff,
    Moon,
    Sun,
    Sparkles,
    Brain,
    FileText,
    CheckCircle,
    ArrowRight
} from "lucide-react";

import { useTheme } from "../context/ThemeContext";
import { useAuth } from "../context/AuthContext";
import "../css/Login.css";
import API_BASE_URL from "../api/config";

function Login() {

    const navigate = useNavigate();
    const { theme, toggleTheme } = useTheme();

    const { login, loginWithGoogle } = useAuth();

    const googleProcessing = useRef(false);

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [rememberMe, setRememberMe] = useState(true);
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    // Navigate according to user role
    const redirectUser = (loggedInUser) => {

        const role = String(loggedInUser.role).toLowerCase();

        if (role === "admin") {
            navigate("/admin", { replace: true });
        } else if (role === "organizer") {
            navigate("/organizer", { replace: true });
        } else if (role === "member") {
            navigate("/member", { replace: true });
        } else {
            setError("Invalid account role.");
        }
    };

    // Handle Google authentication callback
    useEffect(() => {

        const params = new URLSearchParams(window.location.search);

        if (params.get("google") !== "success") {
            return;
        }

        if (googleProcessing.current) {
            return;
        }

        googleProcessing.current = true;

        const completeGoogleLogin = async () => {

            try {
                setLoading(true);
                setError("");

                const loggedInUser = await loginWithGoogle(true);

                // Remove Google callback query parameter
                window.history.replaceState(
                    {},
                    document.title,
                    window.location.pathname
                );

                redirectUser(loggedInUser);

            } catch (err) {

                console.error("Google login failed:", err);

                setError(
                    err.message ||
                    "Google login failed. Please try again."
                );

                window.history.replaceState(
                    {},
                    document.title,
                    window.location.pathname
                );

            } finally {
                setLoading(false);
                googleProcessing.current = false;
            }
        };

        completeGoogleLogin();

    }, []);

    // Start Google authentication
    const handleGoogleLogin = () => {

        setError("");
        setLoading(true);

        window.location.href =
    `${API_BASE_URL}/oauth2/authorization/google`;
    };

    // Normal email/password login
    const handleLogin = async (e) => {

        e.preventDefault();

        setError("");

        if (!email.trim() || !password) {
            setError("Please enter your email and password.");
            return;
        }

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            setError("Please enter a valid email address.");
            return;
        }

        try {

            setLoading(true);

            const loggedInUser = await login(
                email,
                password,
                rememberMe
            );

            redirectUser(loggedInUser);

        } catch (err) {

            console.error("Login failed:", err);

            setError(
                err.response?.data?.message ||
                err.response?.data?.error ||
                err.message ||
                "Login failed. Please check your email and password."
            );

        } finally {
            setLoading(false);
        }
    };

    return (

        <div className="login-page">

            <div className="login-left">

                <Link to="/" className="login-logo">
                    <span className="logo-icon">
                        <Sparkles size={23} />
                    </span>
                    MeetMind<span>AI</span>
                </Link>

                <div className="login-left-content">

                    <div className="login-badge">
                        <Sparkles size={15} />
                        AI-Powered Meeting Intelligence
                    </div>

                    <h1>
                        Turn Every Meeting Into
                        <span> Meaningful Progress.</span>
                    </h1>

                    <p>
                        Understand conversations, capture important
                        decisions, and keep your entire team aligned
                        with intelligent meeting summaries.
                    </p>

                    <div className="login-benefits">

                        <div>
                            <CheckCircle size={19} />
                            Automatic meeting transcription
                        </div>

                        <div>
                            <CheckCircle size={19} />
                            AI-powered summaries and decisions
                        </div>

                        <div>
                            <CheckCircle size={19} />
                            Smart action item tracking
                        </div>

                    </div>

                    <div className="login-illustration">

                        <div className="illustration-icon">
                            <Brain size={38} />
                        </div>

                        <div className="illustration-content">
                            <h3>Meeting Intelligence</h3>
                            <p>Ideas become actions with AI.</p>
                        </div>

                        <div className="illustration-file">
                            <FileText size={24} />
                        </div>

                    </div>

                </div>

                <div className="login-left-footer">
                    © 2026 MeetMind AI. All rights reserved.
                </div>

            </div>

            <div className="login-right">

                <button
                    className="login-theme-btn"
                    onClick={toggleTheme}
                    type="button"
                    aria-label="Toggle theme"
                >
                    {theme === "light"
                        ? <Moon size={20} />
                        : <Sun size={20} />
                    }
                </button>

                <div className="login-form-container">

                    <div className="login-heading">
                        <h2>Welcome Back!</h2>
                        <p>Sign in to continue to your workspace.</p>
                    </div>

                    <form onSubmit={handleLogin}>

                        <div className="login-field">

                            <label>Email Address</label>

                            <div className="login-input-wrapper">

                                <Mail size={19} />

                                <input
                                    type="email"
                                    placeholder="Enter your email"
                                    value={email}
                                    onChange={(e) =>
                                        setEmail(e.target.value)
                                    }
                                    autoComplete="email"
                                    required
                                />

                            </div>

                        </div>

                        <div className="login-field">

                            <label>Password</label>

                            <div className="login-input-wrapper">

                                <Lock size={19} />

                                <input
                                    type={showPassword ? "text" : "password"}
                                    placeholder="Enter your password"
                                    value={password}
                                    onChange={(e) =>
                                        setPassword(e.target.value)
                                    }
                                    autoComplete="current-password"
                                    required
                                />

                                <button
                                    type="button"
                                    className="password-toggle"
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

                        <div className="login-options">

                            <label className="remember-label">

                                <input
                                    type="checkbox"
                                    checked={rememberMe}
                                    onChange={(e) =>
                                        setRememberMe(e.target.checked)
                                    }
                                />

                                Remember me

                            </label>

                            <Link to="/forgot-password">
                                Forgot password?
                            </Link>

                        </div>

                        {error && (
                            <div className="login-error">
                                {error}
                            </div>
                        )}

                        <button
                            type="submit"
                            className="login-submit-btn"
                            disabled={loading}
                        >
                            {loading ? "Signing In..." : "Sign In"}

                            {!loading && <ArrowRight size={19} />}

                        </button>

                    </form>

                    <div className="google-divider">
                        <span>OR CONTINUE WITH</span>
                    </div>

                    <button
                        type="button"
                        className="google-login-btn"
                        onClick={handleGoogleLogin}
                        disabled={loading}
                    >

                        <svg
                            width="20"
                            height="20"
                            viewBox="0 0 48 48"
                            aria-hidden="true"
                        >
                            <path
                                fill="#EA4335"
                                d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
                            />
                            <path
                                fill="#4285F4"
                                d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.73 7.18l7.2 5.59c4.2-3.88 7.57-9.62 7.57-17.24z"
                            />
                            <path
                                fill="#FBBC05"
                                d="M10.54 28.59a14.4 14.4 0 0 1 0-9.18l-7.98-6.19a23.9 23.9 0 0 0 0 21.56l7.98-6.19z"
                            />
                            <path
                                fill="#34A853"
                                d="M24 48c6.48 0 11.93-2.13 15.41-5.79l-7.2-5.59c-2 1.35-4.55 2.13-8.21 2.13-6.26 0-11.57-4.22-13.46-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
                            />
                        </svg>

                        Continue with Google

                    </button>

                    <div className="login-register">

                        Don't have an account?

                        <Link to="/register">
                            {" "}Create Account
                        </Link>

                    </div>

                    <div className="login-security">
                        <Lock size={15} />
                        Secure workspace access
                    </div>

                </div>

            </div>

        </div>
    );
}

export default Login;
