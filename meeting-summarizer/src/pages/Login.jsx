
import React, { useState } from "react";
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

function Login() {
    const navigate = useNavigate();
    const { theme, toggleTheme } = useTheme();
    const { login } = useAuth();

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [role, setRole] = useState("organizer");
    const [showPassword, setShowPassword] = useState(false);
    const [rememberMe, setRememberMe] = useState(true);
    const [error, setError] = useState("");

    const handleLogin = (e) => {
        e.preventDefault();

        if (!email || !password) {
            setError("Please enter your email and password.");
            return;
        }

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            setError("Please enter a valid email address.");
            return;
        }

        const name = email.split("@")[0];

        login(
            {
                email,
                name,
                role
            },
            rememberMe
        );

        navigate(`/${role}`);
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
                    {theme === "light" ? <Moon size={20} /> : <Sun size={20} />}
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
                                    onChange={(e) => setEmail(e.target.value)}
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
                                    onChange={(e) => setPassword(e.target.value)}
                                />

                                <button
                                    type="button"
                                    className="password-toggle"
                                    onClick={() => setShowPassword(!showPassword)}
                                >
                                    {showPassword
                                        ? <EyeOff size={19} />
                                        : <Eye size={19} />
                                    }
                                </button>
                            </div>
                        </div>

                        <div className="login-field">
                            <label>Select Your Role</label>

                            <select
                                value={role}
                                onChange={(e) => setRole(e.target.value)}
                            >
                                <option value="admin">Admin</option>
                                <option value="organizer">Meeting Organizer</option>
                                <option value="member">Team Member</option>
                            </select>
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

                        <button type="submit" className="login-submit-btn">
                            Sign In
                            <ArrowRight size={19} />
                        </button>

                    </form>

                    <div className="login-register">
                        Don't have an account?
                        <Link to="/register"> Create Account</Link>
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
