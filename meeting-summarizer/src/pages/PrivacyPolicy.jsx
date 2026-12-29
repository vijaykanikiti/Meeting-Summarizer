
import React from "react";
import { Link } from "react-router-dom";
import {
    ArrowLeft,
    ShieldCheck,
    Lock,
    Database,
    UserCheck,
    Eye,
    Mail
} from "lucide-react";

import "../css/LegalPages.css";

function PrivacyPolicy() {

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
                        <ShieldCheck size={30} />
                    </div>

                    <span className="legal-badge">
                        Your Privacy Matters
                    </span>

                    <h1>Privacy Policy</h1>

                    <p>
                        Learn how MeetMind AI handles your
                        information and protects your privacy.
                    </p>

                    <span className="legal-updated">
                        Last Updated: December 17, 2026
                    </span>

                </div>

                <div className="legal-content">

                    <section>
                        <h2>1. Introduction</h2>
                        <p>
                            MeetMind AI respects your privacy.
                            This Privacy Policy explains the
                            types of information that may be
                            collected, how it may be used, and
                            the choices available to users.
                        </p>
                    </section>

                    <section>
                        <h2>2. Information We May Collect</h2>
                        <p>
                            Depending on the features you use,
                            the application may process the
                            following information:
                        </p>
                        <ul>
                            <li>Name and email address.</li>
                            <li>Account registration information.</li>
                            <li>Meeting audio and video recordings.</li>
                            <li>Uploaded meeting transcripts.</li>
                            <li>Generated summaries and action items.</li>
                            <li>Meeting details and application activity.</li>
                        </ul>
                    </section>

                    <section>
                        <h2>3. How We Use Information</h2>
                        <p>
                            Information may be used to provide
                            and improve MeetMind AI services,
                            including:
                        </p>
                        <ul>
                            <li>Creating and managing user accounts.</li>
                            <li>Processing meeting recordings.</li>
                            <li>Generating AI meeting summaries.</li>
                            <li>Identifying decisions and action items.</li>
                            <li>Displaying meeting analytics.</li>
                            <li>Providing technical support.</li>
                        </ul>
                    </section>

                    <section>
                        <h2>4. Meeting Recordings and Transcripts</h2>
                        <p>
                            Meeting recordings and transcripts
                            may contain personal or confidential
                            information.
                        </p>
                        <p>
                            Users should upload only content
                            they are authorized to share.
                            Meeting participants should be
                            informed and their consent obtained
                            where required by applicable law.
                        </p>
                    </section>

                    <section>
                        <h2>5. Data Security</h2>
                        <p>
                            We aim to protect information
                            processed through the application
                            using appropriate security measures.
                            No method of electronic storage
                            or transmission can guarantee
                            absolute security.
                        </p>
                    </section>

                    <section>
                        <h2>6. Data Sharing</h2>
                        <p>
                            Information may need to be processed
                            by service providers that support
                            application functionality, such as
                            hosting, storage, or AI processing.
                        </p>
                        <p>
                            Any actual sharing practices should
                            be disclosed according to the
                            services and providers used by
                            MeetMind AI.
                        </p>
                    </section>

                    <section>
                        <h2>7. Data Retention</h2>
                        <p>
                            Personal information, recordings,
                            transcripts, and generated meeting
                            results should be retained only
                            according to the application's
                            documented retention and deletion
                            practices and applicable laws.
                        </p>
                    </section>

                    <section>
                        <h2>8. User Rights</h2>
                        <p>
                            Subject to applicable law, users
                            may have rights to:
                        </p>
                        <ul>
                            <li>Request access to their personal information.</li>
                            <li>Request correction of inaccurate information.</li>
                            <li>Request deletion of eligible information.</li>
                            <li>Ask questions about data processing.</li>
                        </ul>
                    </section>

                    <section>
                        <h2>9. Cookies and Usage Data</h2>
                        <p>
                            The application may use cookies or
                            similar technologies if implemented
                            to maintain sessions, remember
                            preferences, or improve functionality.
                        </p>
                    </section>

                    <section>
                        <h2>10. Children's Privacy</h2>
                        <p>
                            MeetMind AI is not designed to
                            knowingly collect personal
                            information from children without
                            the required authorization under
                            applicable law.
                        </p>
                    </section>

                    <section>
                        <h2>11. Policy Updates</h2>
                        <p>
                            This Privacy Policy may be updated
                            from time to time. Changes will be
                            published on this page.
                        </p>
                    </section>

                    <section>
                        <h2>12. Contact Us</h2>
                        <p>
                            For privacy-related questions or
                            requests, contact:
                        </p>
                        <a href="mailto:support@meetmind.ai">
                            support@meetmind.ai
                        </a>
                    </section>

                </div>

                <div className="legal-footer">
                    <Lock size={18} />
                    <span>Your privacy is important to us.</span>
                </div>

                <Link
                    to="/terms-and-conditions"
                    className="legal-next-link"
                >
                    ← Read Terms & Conditions
                </Link>

            </div>

            <div className="legal-bottom">
                © 2026 MeetMind AI. All rights reserved.
            </div>

        </div>
    );
}

export default PrivacyPolicy;
