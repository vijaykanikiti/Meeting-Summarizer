
import React, { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import {
  Bell,
  Palette,
  Globe,
  ShieldCheck,
  Save,
  RotateCcw,
  Moon,
  Sun,
  CheckCircle,
} from "lucide-react";

import Layout from "../components/Layout";
import { useTheme } from "../context/ThemeContext";
import "../css/Settings.css";

const defaultSettings = {
  meetingReminders: true,
  summaryReady: true,
  taskUpdates: true,
  emailNotifications: false,
  language: "English",
  timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC",
};

function readSettings() {
  try {
    const saved = JSON.parse(
      localStorage.getItem("meetmind-settings") || "{}"
    );

    return { ...defaultSettings, ...saved };
  } catch {
    return defaultSettings;
  }
}

function Settings() {
  const location = useLocation();
  const { theme, toggleTheme } = useTheme();
  const currentRole = location.pathname.split("/")[1] || "member";

  const [settings, setSettings] = useState(readSettings);
  const [savedMessage, setSavedMessage] = useState("");

  useEffect(() => {
    setSavedMessage("");
  }, [settings]);

  const handleChange = (name, value) => {
    setSettings((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleSave = () => {
    localStorage.setItem("meetmind-settings", JSON.stringify(settings));
    setSavedMessage("Your preferences have been saved successfully.");
  };

  const handleReset = () => {
    setSettings(defaultSettings);
    localStorage.setItem(
      "meetmind-settings",
      JSON.stringify(defaultSettings)
    );
    setSavedMessage("Settings have been restored to their defaults.");
  };

  return (
    <Layout userRole={currentRole}>
      <div className="settings-page">
        <div className="settings-heading">
          <div>
            <h1>Settings</h1>
            <p>Manage your preferences and customize your MeetMind experience.</p>
          </div>

          <div className="settings-heading-icon">
            <Palette size={27} />
          </div>
        </div>

        {savedMessage && (
          <div className="settings-success">
            <CheckCircle size={18} />
            <span>{savedMessage}</span>
          </div>
        )}

        {/* Appearance */}
        <section className="settings-card">
          <div className="settings-section-heading">
            <div className="settings-icon purple">
              <Palette size={21} />
            </div>
            <div>
              <h2>Appearance</h2>
              <p>Choose how MeetMind looks on your device.</p>
            </div>
          </div>

          <div className="theme-options">
            <button
              type="button"
              className={`theme-option ${theme === "light" ? "selected" : ""}`}
              onClick={() => {
                if (theme !== "light") toggleTheme();
              }}
            >
              <Sun size={24} />
              <span>Light Mode</span>
              {theme === "light" && <CheckCircle size={18} />}
            </button>

            <button
              type="button"
              className={`theme-option ${theme === "dark" ? "selected" : ""}`}
              onClick={() => {
                if (theme !== "dark") toggleTheme();
              }}
            >
              <Moon size={24} />
              <span>Dark Mode</span>
              {theme === "dark" && <CheckCircle size={18} />}
            </button>
          </div>
        </section>

        {/* Notifications */}
        <section className="settings-card">
          <div className="settings-section-heading">
            <div className="settings-icon orange">
              <Bell size={21} />
            </div>
            <div>
              <h2>Notification Preferences</h2>
              <p>Choose which updates you want to receive.</p>
            </div>
          </div>

          <div className="settings-list">
            <label className="settings-toggle-row">
              <div>
                <strong>Meeting Reminders</strong>
                <span>Receive reminders before scheduled meetings.</span>
              </div>
              <input
                type="checkbox"
                checked={settings.meetingReminders}
                onChange={(e) =>
                  handleChange("meetingReminders", e.target.checked)
                }
              />
            </label>

            <label className="settings-toggle-row">
              <div>
                <strong>AI Summary Notifications</strong>
                <span>Get notified when a meeting summary is ready.</span>
              </div>
              <input
                type="checkbox"
                checked={settings.summaryReady}
                onChange={(e) =>
                  handleChange("summaryReady", e.target.checked)
                }
              />
            </label>

            <label className="settings-toggle-row">
              <div>
                <strong>Task Updates</strong>
                <span>Receive updates about assigned action items.</span>
              </div>
              <input
                type="checkbox"
                checked={settings.taskUpdates}
                onChange={(e) =>
                  handleChange("taskUpdates", e.target.checked)
                }
              />
            </label>

            <label className="settings-toggle-row">
              <div>
                <strong>Email Notifications</strong>
                <span>Enable email alerts for important updates.</span>
              </div>
              <input
                type="checkbox"
                checked={settings.emailNotifications}
                onChange={(e) =>
                  handleChange("emailNotifications", e.target.checked)
                }
              />
            </label>
          </div>
        </section>

        {/* General */}
        <section className="settings-card">
          <div className="settings-section-heading">
            <div className="settings-icon blue">
              <Globe size={21} />
            </div>
            <div>
              <h2>General Preferences</h2>
              <p>Set your preferred language and time zone.</p>
            </div>
          </div>

          <div className="settings-fields">
            <div className="settings-field">
              <label htmlFor="settings-language">Language</label>
              <select
                id="settings-language"
                value={settings.language}
                onChange={(e) => handleChange("language", e.target.value)}
              >
                <option value="English">English</option>
                <option value="Hindi">Hindi</option>
                <option value="Telugu">Telugu</option>
              </select>
            </div>

            <div className="settings-field">
              <label htmlFor="settings-timezone">Time Zone</label>
              <select
                id="settings-timezone"
                value={settings.timezone}
                onChange={(e) => handleChange("timezone", e.target.value)}
              >
                <option value="Asia/Kolkata">Asia/Kolkata</option>
                <option value="UTC">UTC</option>
                <option value="America/New_York">America/New_York</option>
                <option value="Europe/London">Europe/London</option>
                <option value="Asia/Dubai">Asia/Dubai</option>
              </select>
            </div>
          </div>
        </section>

        {/* Security information */}
        <section className="settings-card">
          <div className="settings-section-heading">
            <div className="settings-icon green">
              <ShieldCheck size={21} />
            </div>
            <div>
              <h2>Security & Privacy</h2>
              <p>Information about your account security.</p>
            </div>
          </div>

          <div className="security-info">
            <div>
              <strong>Account Security</strong>
              <span>
                Your account authentication and password management will be
                handled by the backend security system.
              </span>
            </div>
            <span className="security-status">Backend integration pending</span>
          </div>
        </section>

        {/* Actions */}
        <div className="settings-actions">
          <button
            type="button"
            className="settings-reset-btn"
            onClick={handleReset}
          >
            <RotateCcw size={17} />
            Reset Defaults
          </button>

          <button
            type="button"
            className="settings-save-btn"
            onClick={handleSave}
          >
            <Save size={18} />
            Save Changes
          </button>
        </div>
      </div>
    </Layout>
  );
}

export default Settings;