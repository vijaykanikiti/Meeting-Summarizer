
import React from "react";
import { Link } from "react-router-dom";
import {
    ArrowLeft,
    FileText,
    ShieldCheck,
    Users,
    Brain,
    CheckCircle
} from "lucide-react";

import "../css/LegalPages.css";

function TermsAndConditions() {

    return (
        <div className="legal-page">

            <div className="legal-navbar">
                <Link to="/" className="legal-logo">
                    <div className="home-logo-icon">M</div>
                    <span>Meet<span>Mind</span></span>
                </Link>

                <Link to="/" className="legal-back-btn">
                    <ArrowLeft size={17} />
                    Back to Home
                </Link>
            </div>

            <div className="legal-container">

                <div className="legal-header">
                    <div className="legal-icon">
                        <FileText size={30} />
                    </div>

                    <span className="legal-badge">
                        Legal Information
                    </span>

                    <h1>Terms & Conditions</h1>

                    <p>
                        Please read these terms carefully before
                        using MeetMind AI.
                    </p>

                    <span className="legal-updated">
                        Last Updated: December 17, 2026
                    </span>
                </div>

                <div className="legal-content">

                    <section>
                        <h2>1. Introduction</h2>
                        <p>
                            Welcome to MeetMind AI, an AI-powered
                            meeting summarization and analysis
                            platform. These Terms and Conditions
                            govern your access to and use of our
                            application and services.
                        </p>
                        <p>
                            By creating an account or using
                            MeetMind AI, you agree to follow
                            these terms.
                        </p>
                    </section>

                    <section>
                        <h2>2. User Accounts</h2>
                        <p>
                            Users must provide accurate information
                            when registering for an account.
                            You are responsible for maintaining
                            the confidentiality of your login
                            credentials.
                        </p>
                        <ul>
                            <li>Keep your account credentials secure.</li>
                            <li>Provide accurate registration details.</li>
                            <li>Do not share your account without authorization.</li>
                            <li>Notify the administrator of unauthorized access.</li>
                        </ul>
                    </section>

                    <section>
                        <h2>3. Application Services</h2>
                        <p>
                            MeetMind AI provides tools to help
                            users manage and understand meetings.
                            Available features may include:
                        </p>
                        <ul>
                            <li>Audio and video meeting uploads.</li>
                            <li>Automatic meeting transcription.</li>
                            <li>AI-generated meeting summaries.</li>
                            <li>Important decision identification.</li>
                            <li>Action item and task extraction.</li>
                            <li>Speaker identification and meeting analytics.</li>
                        </ul>
                    </section>

                    <section>
                        <h2>4. Acceptable Use</h2>
                        <p>
                            Users agree not to misuse the platform.
                            You must not:
                        </p>
                        <ul>
                            <li>Upload illegal or unauthorized content.</li>
                            <li>Attempt to access another user's account.</li>
                            <li>Disrupt or damage application services.</li>
                            <li>Use the platform for fraudulent activities.</li>
                            <li>Upload recordings without the necessary permissions.</li>
                        </ul>
                    </section>

                    <section>
                        <h2>5. Meeting Recordings and Content</h2>
                        <p>
                            Users are responsible for ensuring
                            they have the necessary rights and
                            permissions to upload meeting
                            recordings, audio, video, and transcripts.
                        </p>
                        <p>
                            Users should inform meeting participants
                            and obtain consent where required by
                            applicable laws before recording or
                            uploading conversations.
                        </p>
                    </section>

                    <section>
                        <h2>6. AI-Generated Results</h2>
                        <p>
                            MeetMind AI uses artificial intelligence
                            to generate summaries, identify decisions,
                            and extract action items.
                        </p>
                        <p>
                            AI-generated information may contain
                            inaccuracies. Users should review and
                            verify important information before
                            making business decisions.
                        </p>
                    </section>

                    <section>
                        <h2>7. User Responsibilities</h2>
                        <p>
                            Users are responsible for the content
                            they upload and how they use the
                            information generated by the platform.
                        </p>
                    </section>

                    <section>
                        <h2>8. Service Availability</h2>
                        <p>
                            We aim to provide reliable access to
                            MeetMind AI. However, uninterrupted
                            availability cannot be guaranteed.
                            Maintenance, technical issues, or
                            updates may temporarily affect services.
                        </p>
                    </section>

                    <section>
                        <h2>9. Changes to Terms</h2>
                        <p>
                            These Terms and Conditions may be
                            updated when necessary. Updated terms
                            will be published on this page with
                            a revised update date.
                        </p>
                    </section>

                    <section>
                        <h2>10. Contact Information</h2>
                        <p>
                            If you have questions regarding these
                            Terms and Conditions, contact us at:
                        </p>
                        <a href="mailto:support@meetmind.ai">
                            support@meetmind.ai
                        </a>
                    </section>

                </div>

                <div className="legal-footer">
                    <CheckCircle size={18} />
                    <span>Thank you for using MeetMind AI.</span>
                </div>

                <Link to="/privacy-policy" className="legal-next-link">
                    Read Privacy Policy →
                </Link>

            </div>

            <div className="legal-bottom">
                © 2026 MeetMind AI. All rights reserved.
            </div>

        </div>
    );
}

export default TermsAndConditions;
