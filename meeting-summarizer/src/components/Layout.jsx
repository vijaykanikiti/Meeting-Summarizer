
import React, { useState } from "react";
import { Menu } from "lucide-react";

import Navbar from "./Navbar";
import Sidebar from "./Sidebar";

import "../css/Layout.css";

function Layout({ userRole, children }) {

    const [sidebarOpen, setSidebarOpen] = useState(false);

    return (

        <div className="app-layout">

            <Navbar userRole={userRole} />

            <div className="layout-body">

                {sidebarOpen && (
                    <div
                        className="sidebar-overlay"
                        onClick={() => setSidebarOpen(false)}
                    />
                )}

                <div className={sidebarOpen ? "sidebar-wrapper mobile-open" : "sidebar-wrapper"}>
                    <Sidebar
                        userRole={userRole}
                        closeSidebar={() => setSidebarOpen(false)}
                    />
                </div>

                <main className="main-content">

                    <button
                        className="mobile-menu-btn"
                        onClick={() => setSidebarOpen(true)}
                    >
                        <Menu size={21} />
                    </button>

                    {children}

                </main>

            </div>

        </div>

    );
}

export default Layout;
