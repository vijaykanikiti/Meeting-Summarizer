
import React from "react";
import { NavLink } from "react-router-dom";

import {
    LayoutDashboard,
    CalendarDays,
    Upload,
    FileText,
    ListChecks,
    Users,
    BarChart3,
    History,
    Settings,
    ShieldCheck,
    MessageSquare,
    FolderKanban,
    GitCompareArrows,
    UserCog,
    X
} from "lucide-react";

import "../css/Sidebar.css";

const menuItems = {

    // ADMIN MENU
    admin: [
        {
            name: "Dashboard",
            path: "/admin",
            icon: LayoutDashboard
        },
        {
            name: "User Management",
            path: "/admin/users",
            icon: Users
        },
        {
            name: "Meeting Management",
            path: "/admin/meetings",
            icon: CalendarDays
        },
        {
            name: "Analytics",
            path: "/admin/analytics",
            icon: BarChart3
        },
        {
            name: "Storage Management",
            path: "/admin/storage",
            icon: FolderKanban
        },
        {
            name: "Activity Logs",
            path: "/admin/activity",
            icon: History
        },
        {
            name: "Role Management",
            path: "/admin/roles",
            icon: ShieldCheck
        }
    ],

    // MEETING ORGANIZER MENU
    organizer: [
        {
            name: "Dashboard",
            path: "/organizer",
            icon: LayoutDashboard
        },
        {
            name: "My Meetings",
            path: "/organizer/meetings",
            icon: CalendarDays
        },
        {
            name: "Create Meeting",
            path: "/organizer/create-meeting",
            icon: CalendarDays
        },
        {
            name: "Upload Recording",
            path: "/organizer/upload",
            icon: Upload
        },
        {
            name: "Recording History",
            path: "/organizer/recordings",
            icon: History
        },

        {
    name: "Transcripts",
    path: "/organizer/transcript",
    icon: FileText
},

        {
            name: "Meeting Summaries",
            path: "/organizer/summaries",
            icon: FileText
        },
        {
            name: "Action Items",
            path: "/organizer/actions",
            icon: ListChecks
        },
        {
            name: "Team Management",
            path: "/organizer/team",
            icon: Users
        },
        {
            name: "Meeting Comparison",
            path: "/organizer/comparison",
            icon: GitCompareArrows
        },
        {
            name: "Analytics",
            path: "/organizer/analytics",
            icon: BarChart3
        }
    ],

    // TEAM MEMBER MENU
    member: [
        {
            name: "Dashboard",
            path: "/member",
            icon: LayoutDashboard
        },
        {
            name: "My Meetings",
            path: "/member/meetings",
            icon: CalendarDays
        },
        {
            name: "Meeting Summaries",
            path: "/member/summaries",
            icon: FileText
        },
        {
            name: "My Tasks",
            path: "/member/tasks",
            icon: ListChecks
        },
        {
            name: "Meeting History",
            path: "/member/history",
            icon: History
        },
        {
            name: "Discussions",
            path: "/member/discussions",
            icon: MessageSquare
        }
    ]
};

function Sidebar({ userRole, closeSidebar }) {

    const role = (userRole || "member").toLowerCase();

    const items = menuItems[role] || menuItems.member;

    return (
        <aside className="main-sidebar">

            {/* SIDEBAR HEADING */}
            <div className="sidebar-heading">
                <span>WORKSPACE</span>

                <button
                    className="sidebar-close"
                    onClick={closeSidebar}
                    aria-label="Close sidebar"
                >
                    <X size={19} />
                </button>
            </div>

            {/* NAVIGATION MENU */}
            <nav className="sidebar-menu">

                {items.map((item) => {

                    const Icon = item.icon;

                    return (
                        <NavLink
                            key={item.path}
                            to={item.path}
                            end={item.path === `/${role}`}
                            className={({ isActive }) =>
                                isActive
                                    ? "sidebar-link active"
                                    : "sidebar-link"
                            }
                            onClick={closeSidebar}
                        >
                            <Icon size={19} />
                            <span>{item.name}</span>
                        </NavLink>
                    );

                })}

            </nav>

            {/* ACCOUNT SECTION */}
            <div className="sidebar-bottom">

                <div className="sidebar-heading">
                    <span>ACCOUNT</span>
                </div>

                <NavLink
                    to={`/${role}/profile`}
                    className={({ isActive }) =>
                        isActive
                            ? "sidebar-link active"
                            : "sidebar-link"
                    }
                    onClick={closeSidebar}
                >
                    <UserCog size={19} />
                    <span>My Profile</span>
                </NavLink>

                <NavLink
                    to={`/${role}/settings`}
                    className={({ isActive }) =>
                        isActive
                            ? "sidebar-link active"
                            : "sidebar-link"
                    }
                    onClick={closeSidebar}
                >
                    <Settings size={19} />
                    <span>Settings</span>
                </NavLink>

            </div>

            {/* SIDEBAR FOOTER */}
            <div className="sidebar-footer">

                <div className="footer-logo">
                    M
                </div>

                <div>
                    <h4>MeetMind AI</h4>
                    <p>Smart Meeting Workspace</p>
                </div>

            </div>

        </aside>
    );
}

export default Sidebar;
