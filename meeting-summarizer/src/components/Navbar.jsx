
import React from "react";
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
                    {theme === "light" ?
                        <Moon size={20} /> :
                        <Sun size={20} />
                    }
                </button>

                <button className="navbar-icon-btn notification-btn"
                    title="Notifications">
                    <Bell size={20} />
                    <span className="notification-dot"></span>
                </button>

                <div className="navbar-user">
                    <div className="user-avatar">
                        <UserCircle size={23} />
                    </div>

                    <div className="user-info">
                        <h4>John Smith</h4>
                        <span>{userRole || "Team Member"}</span>
                    </div>
                </div>

                <button
                    className="navbar-icon-btn logout-btn"
                    title="Logout"
                    onClick={() => {
                        localStorage.removeItem("meeting-user");
                        window.location.href = "/login";
                    }}
                >
                    <LogOut size={19} />
                </button>

            </div>

        </header>
    );
}

export default Navbar;
