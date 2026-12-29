import React from "react";
import { Link } from "react-router-dom";
import "../css/CookiePolicy.css";

const CookiePolicy = () => {
    return (
        <div className="cookie-policy-page">
            <div className="cookie-policy-container">

                <Link to="/" className="cookie-back-link">
                    ← Back to Home
                </Link>

                <h1>Cookie Policy</h1>

                <p className="cookie-updated">
                    Last Updated: December 29, 2026
                </p>

                <p>
                    Welcome to MeetMind AI. This Cookie Policy explains
                    how we use cookies and similar technologies when
                    you visit or use our platform.
                </p>

                <section>
                    <h2>1. What Are Cookies?</h2>
                    <p>
                        Cookies are small text files stored on your
                        device when you visit a website. They help
                        websites remember information and improve
                        user experience.
                    </p>
                </section>

                <section>
                    <h2>2. Why Does MeetMind AI Use Cookies?</h2>
                    <p>We may use cookies for the following purposes:</p>
                    <ul>
                        <li>To maintain user login sessions.</li>
                        <li>To improve platform security.</li>
                        <li>To remember user preferences.</li>
                        <li>To understand website usage, if analytics
                            services are enabled.</li>
                    </ul>
                </section>

                <section>
                    <h2>3. Types of Cookies</h2>

                    <h3>Necessary Cookies</h3>
                    <p>
                        These cookies support essential functionality,
                        such as authentication and security.
                    </p>

                    <h3>Functional Cookies</h3>
                    <p>
                        These cookies remember preferences and
                        improve the user experience.
                    </p>

                    <h3>Analytics Cookies</h3>
                    <p>
                        These cookies help us understand how users
                        interact with our platform, if an analytics
                        service is integrated.
                    </p>

                    <h3>Marketing Cookies</h3>
                    <p>
                        These cookies may be used for advertising
                        purposes if marketing technologies are
                        integrated.
                    </p>
                </section>

                <section>
                    <h2>4. Managing Cookie Preferences</h2>
                    <p>
                        Users can manage their cookie preferences
                        through the cookie consent settings available
                        on MeetMind AI. Optional cookies can be
                        accepted or rejected.
                    </p>
                </section>

                <section>
                    <h2>5. Third-Party Cookies</h2>
                    <p>
                        Some external services integrated into
                        MeetMind AI may use their own cookies.
                        Their use is subject to their respective
                        privacy policies.
                    </p>
                </section>

                <section>
                    <h2>6. Changes to This Policy</h2>
                    <p>
                        We may update this Cookie Policy whenever
                        our platform features or cookie practices
                        change.
                    </p>
                </section>

                <section>
                    <h2>7. Contact Us</h2>
                    <p>
                        If you have questions about this Cookie Policy,
                        please contact the MeetMind AI support team.
                    </p>
                </section>

            </div>
        </div>
    );
};

export default CookiePolicy;