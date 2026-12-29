
import React from "react";
import { Link } from "react-router-dom";

import {
    Moon,
    Sun,
    ArrowRight,
    Play,
    Mic,
    FileText,
    ListChecks,
    Users,
    Brain,
    Clock,
    ShieldCheck,
    BarChart3,
    CheckCircle,
    Sparkles,
    Upload,
    MessageSquare,
    Zap
} from "lucide-react";

import { useTheme } from "../context/ThemeContext";

import "../css/Home.css";

function Home() {

    const { theme, toggleTheme } = useTheme();

    const features = [
        {
            icon: <Mic />,
            title: "Smart Transcription",
            description: "Convert meeting recordings into accurate text with AI-powered speech recognition."
        },
        {
            icon: <Brain />,
            title: "AI Meeting Summaries",
            description: "Generate meaningful summaries with important discussions and key highlights."
        },
        {
            icon: <ListChecks />,
            title: "Action Item Extraction",
            description: "Automatically identify tasks, responsibilities, and deadlines."
        },
        {
            icon: <Users />,
            title: "Speaker Identification",
            description: "Identify different speakers and organize conversations clearly."
        },
        {
            icon: <BarChart3 />,
            title: "Meeting Analytics",
            description: "Understand meeting duration, topics, productivity, and task completion."
        },
        {
            icon: <MessageSquare />,
            title: "AI Meeting Assistant",
            description: "Ask questions and receive answers based on your meeting transcripts."
        }
    ];

    const steps = [
        {
            number: "01",
            icon: <Upload />,
            title: "Upload Recording",
            description: "Upload your meeting audio, video, or transcript."
        },
        {
            number: "02",
            icon: <Brain />,
            title: "AI Analysis",
            description: "Our AI analyzes conversations and identifies important information."
        },
        {
            number: "03",
            icon: <FileText />,
            title: "Get Your Summary",
            description: "Receive summaries, decisions, and actionable tasks."
        }
    ];

    return (

        <div className="home-page">

            {/* NAVBAR */}

            <nav className="home-navbar">

                <Link to="/" className="home-logo">
                    <div className="home-logo-icon">M</div>
                    <span>Meet<span className="logo-highlight">Mind</span></span>
                </Link>

                <div className="home-nav-links">
                    <a href="#home">Home</a>
                    <a href="#features">Features</a>
                    <a href="#how-it-works">How It Works</a>
                    <a href="#about">About</a>
                </div>

                <div className="home-nav-actions">

                    <button
                        className="home-theme-btn"
                        onClick={toggleTheme}
                        title="Toggle Theme"
                    >
                        {theme === "light" ?
                            <Moon size={19} /> :
                            <Sun size={19} />
                        }
                    </button>

                    <Link to="/login" className="home-login-btn">
                        Login
                    </Link>

                    <Link to="/register" className="home-register-btn">
                        Get Started <ArrowRight size={16} />
                    </Link>

                </div>

            </nav>


            {/* HERO SECTION */}

            <section className="hero-section" id="home">

                <div className="hero-content">

                    <div className="hero-badge">
                        <Sparkles size={15} />
                        AI-Powered Meeting Intelligence
                    </div>

                    <h1>
                        Turn Every Meeting Into
                        <span> Meaningful Action</span>
                    </h1>

                    <p className="hero-description">
                        MeetMind AI transforms your meeting recordings into
                        intelligent summaries, important decisions, and
                        actionable tasks. Spend less time taking notes and
                        more time getting things done.
                    </p>

                    <div className="hero-buttons">

                        <Link to="/register" className="hero-primary-btn">
                            Start for Free
                            <ArrowRight size={18} />
                        </Link>

                        <a href="#how-it-works" className="hero-secondary-btn">
                            <Play size={17} />
                            See How It Works
                        </a>

                    </div>

                    <div className="hero-trust">

                        <div className="trust-item">
                            <CheckCircle size={16} />
                            Smart Summaries
                        </div>

                        <div className="trust-item">
                            <CheckCircle size={16} />
                            Easy Collaboration
                        </div>

                        <div className="trust-item">
                            <CheckCircle size={16} />
                            Save Time
                        </div>

                    </div>

                </div>


                {/* DASHBOARD PREVIEW */}

                <div className="hero-preview">

                    <div className="preview-window">

                        <div className="preview-header">
                            <div className="preview-dots">
                                <span></span>
                                <span></span>
                                <span></span>
                            </div>

                            <span>MeetMind AI Dashboard</span>
                        </div>

                        <div className="preview-content">

                            <div className="preview-welcome">
                                <div>
                                    <h3>Meeting Overview</h3>
                                    <p>Your productivity at a glance</p>
                                </div>

                                <div className="preview-ai-icon">
                                    <Sparkles size={20} />
                                </div>
                            </div>

                            <div className="preview-stats">

                                <div className="preview-stat">
                                    <div className="stat-icon purple">
                                        <Mic size={18} />
                                    </div>
                                    <h2>24</h2>
                                    <p>Meetings</p>
                                </div>

                                <div className="preview-stat">
                                    <div className="stat-icon green">
                                        <FileText size={18} />
                                    </div>
                                    <h2>18</h2>
                                    <p>Summaries</p>
                                </div>

                                <div className="preview-stat">
                                    <div className="stat-icon orange">
                                        <ListChecks size={18} />
                                    </div>
                                    <h2>32</h2>
                                    <p>Action Items</p>
                                </div>

                            </div>

                            <div className="preview-summary">

                                <div className="summary-heading">
                                    <div>
                                        <Sparkles size={17} />
                                        <strong>AI Meeting Summary</strong>
                                    </div>
                                    <span>Generated</span>
                                </div>

                                <h4>Weekly Project Discussion</h4>

                                <p>
                                    The team discussed project progress,
                                    upcoming deadlines, development updates,
                                    and important project decisions.
                                </p>

                                <div className="summary-tags">
                                    <span>Project Planning</span>
                                    <span>Development</span>
                                    <span>Deadlines</span>
                                </div>

                            </div>

                            <div className="preview-task">

                                <div>
                                    <h4>Pending Action Items</h4>
                                    <p>Complete frontend development</p>
                                </div>

                                <span>In Progress</span>

                            </div>

                        </div>

                    </div>

                    <div className="floating-card floating-top">
                        <div className="floating-icon">
                            <Brain size={20} />
                        </div>
                        <div>
                            <h4>AI Analysis Complete</h4>
                            <p>Meeting successfully summarized</p>
                        </div>
                    </div>

                    <div className="floating-card floating-bottom">
                        <div className="floating-icon green-float">
                            <CheckCircle size={20} />
                        </div>
                        <div>
                            <h4>Action Items Extracted</h4>
                            <p>12 tasks identified</p>
                        </div>
                    </div>

                </div>

            </section>


            {/* STATS */}

            <section className="home-stats" id="about">

                <div className="home-stat-item">
                    <h2>AI</h2>
                    <p>Powered Analysis</p>
                </div>

                <div className="home-stat-item">
                    <h2>24/7</h2>
                    <p>Meeting Access</p>
                </div>

                <div className="home-stat-item">
                    <h2>3</h2>
                    <p>User Roles</p>
                </div>

                <div className="home-stat-item">
                    <h2>100%</h2>
                    <p>Organized Workflow</p>
                </div>

            </section>


            {/* FEATURES */}

            <section className="features-section" id="features">

                <div className="section-heading">

                    <div className="section-badge">
                        <Zap size={15} /> Powerful Features
                    </div>

                    <h2>
                        Everything You Need for
                        <span> Smarter Meetings</span>
                    </h2>

                    <p>
                        One intelligent platform to manage meeting
                        recordings, understand discussions, and track outcomes.
                    </p>

                </div>


                <div className="features-grid">

                    {features.map((feature, index) => (

                        <div className="feature-card" key={index}>

                            <div className="feature-icon">
                                {feature.icon}
                            </div>

                            <h3>{feature.title}</h3>

                            <p>{feature.description}</p>

                            <div className="feature-arrow">
                                <ArrowRight size={18} />
                            </div>

                        </div>

                    ))}

                </div>

            </section>


            {/* HOW IT WORKS */}

            <section className="how-section" id="how-it-works">

                <div className="section-heading">

                    <div className="section-badge">
                        <Sparkles size={15} /> Simple Workflow
                    </div>

                    <h2>
                        Three Steps to
                        <span> Better Meetings</span>
                    </h2>

                    <p>
                        Transform your meetings into organized results
                        with a simple and intelligent process.
                    </p>

                </div>


                <div className="steps-grid">

                    {steps.map((step, index) => (

                        <div className="step-card" key={index}>

                            <div className="step-number">
                                {step.number}
                            </div>

                            <div className="step-icon">
                                {step.icon}
                            </div>

                            <h3>{step.title}</h3>

                            <p>{step.description}</p>

                            {index !== 2 && (
                                <div className="step-arrow">
                                    <ArrowRight size={22} />
                                </div>
                            )}

                        </div>

                    ))}

                </div>

            </section>


            {/* WHY MEETMIND */}

            <section className="why-section">

                <div className="why-content">

                    <div className="section-badge">
                        <ShieldCheck size={15} /> Why MeetMind AI
                    </div>

                    <h2>
                        Make Every Meeting
                        <span> More Productive</span>
                    </h2>

                    <p>
                        Stop searching through long recordings and
                        manually writing meeting notes. MeetMind AI
                        helps your team focus on important discussions
                        and actual results.
                    </p>

                    <div className="why-list">

                        <div>
                            <CheckCircle />
                            <span>Automatically organize meeting information</span>
                        </div>

                        <div>
                            <CheckCircle />
                            <span>Track decisions and assigned responsibilities</span>
                        </div>

                        <div>
                            <CheckCircle />
                            <span>Improve team collaboration and productivity</span>
                        </div>

                        <div>
                            <CheckCircle />
                            <span>Access previous meeting information easily</span>
                        </div>

                    </div>

                    <Link to="/register" className="why-btn">
                        Explore MeetMind AI <ArrowRight size={17} />
                    </Link>

                </div>

                <div className="why-visual">

                    <div className="why-main-icon">
                        <Brain size={75} />
                        <Sparkles size={28} />
                    </div>

                    <div className="why-floating one">
                        <Mic size={19} />
                        <span>Smart Recording</span>
                    </div>

                    <div className="why-floating two">
                        <FileText size={19} />
                        <span>AI Summaries</span>
                    </div>

                    <div className="why-floating three">
                        <ListChecks size={19} />
                        <span>Action Tracking</span>
                    </div>

                </div>

            </section>


            {/* CTA */}

            <section className="home-cta">

                <div className="cta-icon">
                    <Sparkles size={28} />
                </div>

                <h2>
                    Ready to Make Your Meetings
                    <span> Smarter?</span>
                </h2>

                <p>
                    Start organizing your meetings with AI-powered
                    summaries, decisions, and action items.
                </p>

                <Link to="/register" className="cta-btn">
                    Get Started Now <ArrowRight size={18} />
                </Link>

            </section>


          {/* FOOTER */}

<footer className="home-footer">

    <div className="footer-main">

        {/* BRAND SECTION */}

        <div className="footer-brand">

            <Link to="/" className="home-logo">
                <div className="home-logo-icon">M</div>
                <span>
                    Meet<span className="logo-highlight">Mind</span>
                </span>
            </Link>

            <p>
                Transform your meetings into meaningful
                actions with intelligent AI technology.
            </p>

            {/* SOCIAL MEDIA LINKS */}

            
<div className="footer-socials">

    <a
        href="https://www.facebook.com/"
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Facebook"
    >
        f
    </a>

    <a
        href="https://www.instagram.com/"
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Instagram"
    >
        ◎
    </a>

    <a
        href="https://www.linkedin.com/"
        target="_blank"
        rel="noopener noreferrer"
        aria-label="LinkedIn"
    >
        in
    </a>

    <a
        href="https://www.youtube.com/"
        target="_blank"
        rel="noopener noreferrer"
        aria-label="YouTube"
    >
        ▶
    </a>

</div>


        </div>


        {/* PLATFORM */}

        <div className="footer-column">

            <h4>Platform</h4>

            <a href="#features">Features</a>
            <a href="#how-it-works">How It Works</a>
            <Link to="/login">Login</Link>

        </div>


        {/* ACCOUNT */}

        <div className="footer-column">

            <h4>Account</h4>

            <Link to="/register">Create Account</Link>
            <Link to="/login">Sign In</Link>

        </div>


        {/* CONTACT */}

        <div className="footer-column">

            <h4>Contact</h4>

            <a href="mailto:support@meetmind.ai">
                Support
            </a>

            <a href="#about">About Us</a>

        </div>


        {/* LEGAL */}

        <div className="footer-column">

            <h4>Legal</h4>

            <Link to="/terms-and-conditions">
                Terms & Conditions
            </Link>

            <Link to="/privacy-policy">
                Privacy Policy
            </Link>

            <Link to="/cookie-policy">
                 Cookie Policy
            </Link>
        </div>

    </div>


    {/* FOOTER BOTTOM */}

    <div className="footer-bottom">

        <p>
            © 2026 MeetMind AI. All rights reserved.
        </p>

        <p className="footer-powered">
            
            
        </p>

    </div>

</footer>
        </div>

    );

}

export default Home;
