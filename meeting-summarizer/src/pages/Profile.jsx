
import React, { useEffect, useState } from "react";
import {
    UserCircle,
    Mail,
    Briefcase,
    ShieldCheck,
    Save,
    User,
    CheckCircle,
    LoaderCircle
} from "lucide-react";

import { useAuth } from "../context/AuthContext";
import Layout from "../components/Layout";
import { getUserById, updateUser } from "../api/userApi";
import "../css/Profile.css";
import { useLocation } from "react-router-dom";

function Profile() {
    const { user } = useAuth();
    const location = useLocation();

    const currentRole = location.pathname.split("/")[1] || "member";

    const [profile, setProfile] = useState({
        name: "",
        email: "",
        role: "member",
        department: "",
        phone: "",
        bio: "",
        status: "ACTIVE"
    });

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [message, setMessage] = useState("");

    const userId = user?.id || user?.userId;

    useEffect(() => {
        const fetchProfile = async () => {
            if (!userId) {
                setMessage("User ID not found. Please log in again.");
                setLoading(false);
                return;
            }

            try {
                const response = await getUserById(userId);
                const userData = response?.data || response;

                setProfile({
                    name: userData.name || userData.fullName || "",
                    email: userData.email || "",
                    role: userData.role || user?.role || "MEMBER",
                    department: userData.department || "",
                    phone: userData.phone || "",
                    bio: userData.bio || "",
                    status: userData.status || "ACTIVE"
                });
            } catch (error) {
                console.error("Profile loading error:", error);
                setMessage(
                    error.response?.data?.message ||
                    "Unable to load profile information."
                );
            } finally {
                setLoading(false);
            }
        };

        fetchProfile();
    }, [userId]);

    const handleChange = (e) => {
        const { name, value } = e.target;

        setProfile((previous) => ({
            ...previous,
            [name]: value
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setMessage("");

        if (!profile.name.trim() || !profile.email.trim()) {
            setMessage("Please enter your name and email address.");
            return;
        }

        if (!userId) {
            setMessage("User ID not found. Please log in again.");
            return;
        }

        setSaving(true);

        try {
            const updatedData = {
                name: profile.name.trim(),
                email: profile.email.trim(),
                department: profile.department.trim(),
                bio: profile.bio.trim()
            };

            const response = await updateUser(userId, updatedData);
            const updatedUser = response?.data || response;

            const finalProfile = {
                ...profile,
                name: updatedUser.name || updatedData.name,
                email: updatedUser.email || updatedData.email,
                department: updatedUser.department ?? updatedData.department,
                bio: updatedUser.bio ?? updatedData.bio
            };

            setProfile(finalProfile);

            // Update the logged-in user in browser storage.
            const storage = sessionStorage.getItem("meeting-user")
                ? sessionStorage
                : localStorage;

            const storedUser = JSON.parse(
                storage.getItem("meeting-user") || "{}"
            );

            const updatedStoredUser = {
                ...storedUser,
                name: finalProfile.name,
                email: finalProfile.email,
                department: finalProfile.department,
                bio: finalProfile.bio
            };

            storage.setItem(
                "meeting-user",
                JSON.stringify(updatedStoredUser)
            );

            // Keep the existing user key synchronized if present.
            if (localStorage.getItem("user")) {
                const localUser = JSON.parse(
                    localStorage.getItem("user") || "{}"
                );

                localStorage.setItem(
                    "user",
                    JSON.stringify({
                        ...localUser,
                        ...updatedStoredUser
                    })
                );
            }

            setMessage("Profile updated successfully!");
        } catch (error) {
            console.error("Profile update error:", error);

            setMessage(
                error.response?.data?.message ||
                error.response?.data?.error ||
                "Unable to update profile. Please try again."
            );
        } finally {
            setSaving(false);
        }
    };

    const getInitials = () => {
        return profile.name
            .split(" ")
            .filter(Boolean)
            .map((part) => part[0])
            .join("")
            .substring(0, 2)
            .toUpperCase() || "U";
    };

    const roleName = String(profile.role || currentRole).toUpperCase() === "ADMIN"
        ? "Administrator"
        : String(profile.role || currentRole).toUpperCase() === "ORGANIZER"
            ? "Meeting Organizer"
            : "Team Member";

    if (loading) {
        return (
            <Layout userRole={currentRole}>
                <div className="profile-page">
                    <p>Loading profile...</p>
                </div>
            </Layout>
        );
    }

    return (
        <Layout userRole={currentRole}>
            <div className="profile-page">

                <div className="profile-heading">
                    <div>
                        <h1>My Profile</h1>
                        <p>Manage your personal information and account details.</p>
                    </div>
                </div>

                <div className="profile-content">

                    <div className="profile-sidebar-card">
                        <div className="profile-avatar">
                            {getInitials()}
                            <span className="profile-online-dot"></span>
                        </div>

                        <h2>{profile.name || "Your Name"}</h2>
                        <p>{profile.email || "Your email address"}</p>

                        <span className="profile-role-badge">
                            <ShieldCheck size={15} />
                            {roleName}
                        </span>

                        <div className="profile-sidebar-divider"></div>

                        <div className="profile-sidebar-info">
                            <User size={17} />
                            <span>Account Profile</span>
                        </div>

                        <div className="profile-sidebar-info">
                            <Mail size={17} />
                            <span>{profile.email || "No email"}</span>
                        </div>

                        <div className="profile-sidebar-info">
                            <Briefcase size={17} />
                            <span>{profile.department || "Department not set"}</span>
                        </div>
                    </div>

                    <div className="profile-form-card">
                        <div className="profile-form-heading">
                            <div>
                                <h3>Personal Information</h3>
                                <p>Update your profile information below.</p>
                            </div>

                            <UserCircle size={25} />
                        </div>

                        {message && (
                            <div className={`profile-message ${
                                message.includes("successfully")
                                    ? "success"
                                    : "error"
                            }`}>
                                {message.includes("successfully")
                                    ? <CheckCircle size={17} />
                                    : <ShieldCheck size={17} />
                                }
                                {message}
                            </div>
                        )}

                        <form onSubmit={handleSubmit}>
                            <div className="profile-form-grid">

                                <div className="profile-field">
                                    <label>Full Name *</label>
                                    <div className="profile-input-wrapper">
                                        <User size={18} />
                                        <input
                                            type="text"
                                            name="name"
                                            value={profile.name}
                                            onChange={handleChange}
                                            placeholder="Enter your full name"
                                            required
                                        />
                                    </div>
                                </div>

                                <div className="profile-field">
                                    <label>Email Address *</label>
                                    <div className="profile-input-wrapper">
                                        <Mail size={18} />
                                        <input
                                            type="email"
                                            name="email"
                                            value={profile.email}
                                            onChange={handleChange}
                                            placeholder="Enter your email"
                                            required
                                        />
                                    </div>
                                </div>

                                <div className="profile-field">
                                    <label>Department</label>
                                    <div className="profile-input-wrapper">
                                        <Briefcase size={18} />
                                        <input
                                            type="text"
                                            name="department"
                                            value={profile.department}
                                            onChange={handleChange}
                                            placeholder="e.g. Development"
                                        />
                                    </div>
                                </div>

                                <div className="profile-field">
                                    <label>Phone Number</label>
                                    <div className="profile-input-wrapper">
                                        <Mail size={18} />
                                        <input
                                            type="tel"
                                            name="phone"
                                            value={profile.phone}
                                            onChange={handleChange}
                                            placeholder="Enter phone number"
                                        />
                                    </div>
                                </div>

                                <div className="profile-field full-width">
                                    <label>About Me</label>
                                    <textarea
                                        name="bio"
                                        value={profile.bio}
                                        onChange={handleChange}
                                        placeholder="Write something about yourself..."
                                        rows="4"
                                    />
                                </div>

                            </div>

                            <div className="profile-readonly-section">
                                <div>
                                    <label>Account Role</label>
                                    <p>{roleName}</p>
                                </div>

                                <div>
                                    <label>Account Status</label>
                                    <p className="profile-active-status">
                                        <span></span>
                                        {profile.status}
                                    </p>
                                </div>
                            </div>

                            <div className="profile-form-actions">
                                <button
                                    type="submit"
                                    className="profile-save-btn"
                                    disabled={saving}
                                >
                                    {saving
                                        ? <LoaderCircle size={17} className="spin" />
                                        : <Save size={17} />
                                    }
                                    {saving ? "Saving..." : "Save Changes"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            </div>
        </Layout>
    );
}

export default Profile;
