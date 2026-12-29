
import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
    User,
    Mail,
    Lock,
    Eye,
    EyeOff,
    Moon,
    Sun,
    Sparkles,
    ArrowRight,
    CheckCircle
} from "lucide-react";

import { useTheme } from "../context/ThemeContext";
import { useAuth } from "../context/AuthContext";
import { registerUser } from "../api/userApi";
import "../css/Register.css";

function Register() {
    const navigate = useNavigate();
    const { theme, toggleTheme } = useTheme();
    const { login } = useAuth();

    const [formData, setFormData] = useState({
        name: "",
        email: "",
        password: "",
        confirmPassword: "",
        role: "member"
    });

    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const handleChange = (e) => {
        const { name, value } = e.target;

        setFormData(prev => ({
            ...prev,
            [name]: value
        }));

        setError("");
    };

    const handleRegister = async (e) => {
        e.preventDefault();
        setError("");

        if (
            !formData.name.trim() ||
            !formData.email.trim() ||
            !formData.password ||
            !formData.confirmPassword
        ) {
            setError("Please fill in all fields.");
            return;
        }

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
            setError("Please enter a valid email address.");
            return;
        }

        if (formData.password.length < 8) {
            setError("Password must contain at least 8 characters.");
            return;
        }

        if (formData.password !== formData.confirmPassword) {
            setError("Passwords do not match.");
            return;
        }

        if (!["member", "organizer"].includes(formData.role)) {
            setError("Please select a valid role.");
            return;
        }

        try {
            setLoading(true);

            // Create account using Spring Boot
            const response = await registerUser({
                name: formData.name.trim(),
                email: formData.email.trim(),
                password: formData.password,
                role: formData.role.toUpperCase()
            });

            // Support common backend response formats
            const registeredUser =
                response?.user ||
                response?.data?.user ||
                response?.data ||
                response;

            // Automatically log in using the backend login API
            const loggedInUser = await login(
                formData.email,
                formData.password,
                true
            );

            const role = String(
                loggedInUser.role || registeredUser.role || formData.role
            ).toLowerCase();

            if (role === "admin") {
                navigate("/admin");
            } else if (role === "organizer") {
                navigate("/organizer");
            } else {
                navigate("/member");
            }

        } catch (err) {
            console.error("Registration failed:", err);

            setError(
                err.response?.data?.message ||
                err.response?.data?.error ||
                err.message ||
                "Registration failed. Please try again."
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="register-page">

            <div className="register-left">

                <Link to="/" className="register-logo">
                    <span className="register-logo-icon">
                        <Sparkles size={23} />
                    </span>
                    MeetMind<span>AI</span>
                </Link>

                <div className="register-left-content">

                    <div className="register-badge">
                        <Sparkles size={15} />
                        Your Intelligent Meeting Workspace
                    </div>

                    <h1>
                        Work Smarter.
                        <span> Meet Better.</span>
                    </h1>

                    <p>
                        Join MeetMind AI and transform your meetings
                        into organized summaries, clear decisions,
                        and meaningful team actions.
                    </p>

                    <div className="register-benefits">

                        <div>
                            <CheckCircle size={20} />
                            <span>Save time with AI meeting summaries</span>
                        </div>

                        <div>
                            <CheckCircle size={20} />
                            <span>Track decisions and assigned tasks</span>
                        </div>

                        <div>
                            <CheckCircle size={20} />
                            <span>Collaborate with your team</span>
                        </div>

                    </div>

                    <div className="register-stat">
                        <div className="register-stat-icon">
                            <Sparkles size={28} />
                        </div>

                        <div>
                            <h3>One Workspace. Smarter Meetings.</h3>
                            <p>Everything important, in one place.</p>
                        </div>
                    </div>

                </div>

                <div className="register-left-footer">
                    © 2026 MeetMind AI. All rights reserved.
                </div>

            </div>

            <div className="register-right">

                <button
                    className="register-theme-btn"
                    type="button"
                    onClick={toggleTheme}
                    aria-label="Toggle theme"
                >
                    {theme === "light"
                        ? <Moon size={20} />
                        : <Sun size={20} />
                    }
                </button>

                <div className="register-form-container">

                    <div className="register-heading">
                        <h2>Create Account</h2>
                        <p>Get started with your MeetMind AI workspace.</p>
                    </div>

                    <form onSubmit={handleRegister}>

                        <div className="register-field">
                            <label>Full Name</label>

                            <div className="register-input-wrapper">
                                <User size={19} />

                                <input
                                    type="text"
                                    name="name"
                                    placeholder="Enter your full name"
                                    value={formData.name}
                                    onChange={handleChange}
                                    autoComplete="name"
                                    required
                                />
                            </div>
                        </div>

                        <div className="register-field">
                            <label>Email Address</label>

                            <div className="register-input-wrapper">
                                <Mail size={19} />

                                <input
                                    type="email"
                                    name="email"
                                    placeholder="Enter your email"
                                    value={formData.email}
                                    onChange={handleChange}
                                    autoComplete="email"
                                    required
                                />
                            </div>
                        </div>

                        <div className="register-field">
                            <label>Password</label>

                            <div className="register-input-wrapper">
                                <Lock size={19} />

                                <input
                                    type={showPassword ? "text" : "password"}
                                    name="password"
                                    placeholder="Create a password"
                                    value={formData.password}
                                    onChange={handleChange}
                                    autoComplete="new-password"
                                    required
                                />

                                <button
                                    type="button"
                                    className="register-password-toggle"
                                    onClick={() => setShowPassword(!showPassword)}
                                >
                                    {showPassword
                                        ? <EyeOff size={19} />
                                        : <Eye size={19} />
                                    }
                                </button>
                            </div>
                        </div>

                        <div className="register-field">
                            <label>Confirm Password</label>

                            <div className="register-input-wrapper">
                                <Lock size={19} />

                                <input
                                    type={
                                        showConfirmPassword
                                            ? "text"
                                            : "password"
                                    }
                                    name="confirmPassword"
                                    placeholder="Confirm your password"
                                    value={formData.confirmPassword}
                                    onChange={handleChange}
                                    autoComplete="new-password"
                                    required
                                />

                                <button
                                    type="button"
                                    className="register-password-toggle"
                                    onClick={() =>
                                        setShowConfirmPassword(!showConfirmPassword)
                                    }
                                >
                                    {showConfirmPassword
                                        ? <EyeOff size={19} />
                                        : <Eye size={19} />
                                    }
                                </button>
                            </div>
                        </div>

                        <div className="register-field">
                            <label>Select Your Role</label>

                            <select
                                name="role"
                                value={formData.role}
                                onChange={handleChange}
                            >
                                <option value="organizer">
                                    Meeting Organizer
                                </option>

                                <option value="member">
                                    Team Member
                                </option>
                            </select>
                        </div>

                        {error && (
                            <div className="register-error">
                                {error}
                            </div>
                        )}

                        <button
                            type="submit"
                            className="register-submit-btn"
                            disabled={loading}
                        >
                            {loading ? "Creating Account..." : "Create Account"}

                            {!loading && <ArrowRight size={19} />}
                        </button>

                    </form>

                    <div className="register-login">
                        Already have an account?
                        <Link to="/login"> Sign In</Link>
                    </div>

                    <div className="register-security">
                        <Lock size={15} />
                        Your workspace starts here
                    </div>

                </div>

            </div>

        </div>
    );
}

export default Register;
