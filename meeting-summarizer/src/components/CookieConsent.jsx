
import React, { useEffect, useState } from "react";
import "../css/CookieConsent.css";

const COOKIE_KEY = "meetmind-cookie-consent";

const CookieConsent = () => {

    const [showPopup, setShowPopup] = useState(false);
    const [showSettings, setShowSettings] = useState(false);

    const [preferences, setPreferences] = useState({
        necessary: true,
        functional: false,
        analytics: false,
        marketing: false
    });

    useEffect(() => {
        const savedConsent = localStorage.getItem(COOKIE_KEY);

        if (!savedConsent) {
            setShowPopup(true);
        } else {
            try {
                const savedPreferences = JSON.parse(savedConsent);
                setPreferences(savedPreferences.preferences);
            } catch (error) {
                localStorage.removeItem(COOKIE_KEY);
                setShowPopup(true);
            }
        }
    }, []);

    const savePreferences = (selectedPreferences) => {

        const consentData = {
            preferences: {
                necessary: true,
                functional: selectedPreferences.functional,
                analytics: selectedPreferences.analytics,
                marketing: selectedPreferences.marketing
            },
            updatedAt: new Date().toISOString()
        };

        localStorage.setItem(
            COOKIE_KEY,
            JSON.stringify(consentData)
        );

        setPreferences(consentData.preferences);
        setShowPopup(false);
        setShowSettings(false);
    };

    const acceptAllCookies = () => {
        savePreferences({
            necessary: true,
            functional: true,
            analytics: true,
            marketing: true
        });
    };

    const rejectOptionalCookies = () => {
        savePreferences({
            necessary: true,
            functional: false,
            analytics: false,
            marketing: false
        });
    };

    const togglePreference = (category) => {
        setPreferences((previous) => ({
            ...previous,
            [category]: !previous[category]
        }));
    };

    const openCookieSettings = () => {
        setShowPopup(true);
        setShowSettings(true);
    };

    return (
        <>
            {/* Cookie Settings Trigger */}
            <button
                className="cookie-settings-trigger"
                onClick={openCookieSettings}
                type="button"
            >
                Cookie Settings
            </button>

            {/* Cookie Consent Popup */}
            {showPopup && (
                <div className="cookie-overlay">

                    <div className="cookie-consent-box">

                        <div className="cookie-icon">
                            🍪
                        </div>

                        <h2>
                            We Value Your Privacy
                        </h2>

                        <p>
                            MeetMind AI uses cookies to provide
                            essential website functionality and
                            improve your experience. You can
                            choose which optional cookies to allow.
                        </p>

                        {!showSettings ? (
                            <div className="cookie-buttons">

                                <button
                                    className="cookie-btn accept-btn"
                                    onClick={acceptAllCookies}
                                >
                                    Accept All
                                </button>

                                <button
                                    className="cookie-btn reject-btn"
                                    onClick={rejectOptionalCookies}
                                >
                                    Reject Optional
                                </button>

                                <button
                                    className="cookie-btn customize-btn"
                                    onClick={() => setShowSettings(true)}
                                >
                                    Customize Settings
                                </button>

                            </div>
                        ) : (

                            <div className="cookie-preferences">

                                <h3>Cookie Preferences</h3>

                                <div className="cookie-option">
                                    <div>
                                        <strong>Necessary Cookies</strong>
                                        <p>
                                            Required for essential
                                            website functionality.
                                        </p>
                                    </div>

                                    <input
                                        type="checkbox"
                                        checked={true}
                                        disabled
                                    />
                                </div>

                                <div className="cookie-option">
                                    <div>
                                        <strong>Functional Cookies</strong>
                                        <p>
                                            Remember your preferences.
                                        </p>
                                    </div>

                                    <input
                                        type="checkbox"
                                        checked={preferences.functional}
                                        onChange={() =>
                                            togglePreference("functional")
                                        }
                                    />
                                </div>

                                <div className="cookie-option">
                                    <div>
                                        <strong>Analytics Cookies</strong>
                                        <p>
                                            Help us understand website usage.
                                        </p>
                                    </div>

                                    <input
                                        type="checkbox"
                                        checked={preferences.analytics}
                                        onChange={() =>
                                            togglePreference("analytics")
                                        }
                                    />
                                </div>

                                <div className="cookie-option">
                                    <div>
                                        <strong>Marketing Cookies</strong>
                                        <p>
                                            Used for marketing purposes
                                            when applicable.
                                        </p>
                                    </div>

                                    <input
                                        type="checkbox"
                                        checked={preferences.marketing}
                                        onChange={() =>
                                            togglePreference("marketing")
                                        }
                                    />
                                </div>

                                <button
                                    className="cookie-btn accept-btn"
                                    onClick={() =>
                                        savePreferences(preferences)
                                    }
                                >
                                    Save My Preferences
                                </button>

                                <button
                                    className="cookie-btn customize-btn"
                                    onClick={() => setShowSettings(false)}
                                >
                                    Back
                                </button>

                            </div>
                        )}

                        <small>
                            Read our{" "}
                            <a href="/cookie-policy">
                                Cookie Policy
                            </a>
                        </small>

                    </div>
                </div>
            )}
        </>
    );
};

export default CookieConsent;
