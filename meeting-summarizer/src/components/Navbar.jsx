
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
    Search,
    Sun,
    Moon,
    Bell,
    LogOut,
    UserCircle
} from "lucide-react";

import { useTheme } from "../context/ThemeContext";
import "../css/Navbar.css";

function Navbar({ userRole }) {
    const { theme, toggleTheme } = useTheme();
    const navigate = useNavigate();

    const [currentUser, setCurrentUser] = useState({
        name: "User",
        role: userRole || "Team Member"
    });

    useEffect(() => {
        try {
            const storedUser = localStorage.getItem("meeting-user");

            if (storedUser) {
                const parsedUser = JSON.parse(storedUser);

                // Support common login response structures
                const user = parsedUser.user || parsedUser.data || parsedUser;

                setCurrentUser({
                    name: user.name || user.fullName || user.username || "User",
                    role: user.role || userRole || "Team Member"
                });
            }
        } catch (error) {
            console.error("Unable to load logged-in user:", error);
        }
    }, [userRole]);

    const handleLogout = () => {
        localStorage.removeItem("meeting-user");
        navigate("/login");
    };

    const formatRole = (role) => {
        if (!role) return "Team Member";

        return role
            .toString()
            .replaceAll("_", " ")
            .toLowerCase()
            .replace(/\b\w/g, (char) => char.toUpperCase());
    };

    return (
        <header className="main-navbar">

            <div className="navbar-logo">
                <div className="logo-icon">M</div>
                <h2>Meet<span>Mind</span></h2>
            </div>

            <div className="navbar-search">
                <Search size={19} />
                <input
                    type="text"
                    placeholder="Search meetings, summaries..."
                />
                <span>⌘ K</span>
            </div>

            <div className="navbar-actions">

                <button
                    className="navbar-icon-btn"
                    onClick={toggleTheme}
                    title="Toggle theme"
                >
                    {theme === "light" ? (
                        <Moon size={20} />
                    ) : (
                        <Sun size={20} />
                    )}
                </button>

                <button
                    className="navbar-icon-btn notification-btn"
                    title="Notifications"
                >
                    <Bell size={20} />
                    <span className="notification-dot"></span>
                </button>

                <div className="navbar-user">
                    <div className="user-avatar">
                        <UserCircle size={23} />
                    </div>

                    <div className="user-info">
                        <h4>{currentUser.name}</h4>
                        <span>{formatRole(currentUser.role)}</span>
                    </div>
                </div>

                <button
                    className="navbar-icon-btn logout-btn"
                    title="Logout"
                    onClick={handleLogout}
                >
                    <LogOut size={19} />
                </button>

            </div>

        </header>
    );
}

export default Navbar;