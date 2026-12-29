
import React from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";

import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import ForgotPassword from "./pages/ForgotPassword";
import TermsAndConditions from "./pages/TermsAndConditions";
import PrivacyPolicy from "./pages/PrivacyPolicy";
import ResetPassword from "./pages/ResetPassword";
import CookiePolicy from "./pages/CookiePolicy";
import CookieConsent from "./components/CookieConsent";


import Dashboard from "./pages/Dashboard";
import Meetings from "./pages/Meetings";
import CreateMeeting from "./pages/CreateMeeting";
import MeetingDetails from "./pages/MeetingDetails";
import UploadRecording from "./pages/UploadRecording";
import RecordingHistory from "./pages/RecordingHistory";
import Transcript from "./pages/Transcript";
import MeetingSummary from "./pages/MeetingSummary";
import ActionItems from "./pages/ActionItems";
import TeamManagement from "./pages/TeamManagement";
import MeetingComparison from "./pages/MeetingComparison";
import OrganizerAnalytics from "./pages/OrganizerAnalytics";


import MemberMeetings from "./pages/MemberMeetings";
import MemberSummaries from "./pages/MemberSummaries";
import MemberTasks from "./pages/MemberTasks";
import MemberHistory from "./pages/MemberHistory";
import MemberDiscussions from "./pages/MemberDiscussions";


import AdminUsers from "./pages/AdminUsers";
import AdminMeetings from "./pages/AdminMeetings";
import AdminAnalytics from "./pages/AdminAnalytics";
import AdminStorage from "./pages/AdminStorage";
import AdminActivity from "./pages/AdminActivity";
import AdminRoles from "./pages/AdminRoles";

import Profile from "./pages/Profile";
import Settings from "./pages/Settings";
function App() {
    return (
        <BrowserRouter>
            <Routes>

                <Route path="/" element={<Home />} />
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />
                <Route path="/forgot-password" element={<ForgotPassword />}/>
                <Route path="/terms-and-conditions" element={<TermsAndConditions />}/>
                <Route path="/privacy-policy" element={<PrivacyPolicy />}/>
                <Route path="/reset-password" element={<ResetPassword />} />
                <Route path="/cookie-policy" element={<CookiePolicy />} />


            <Route path="/admin" element={<Dashboard role="admin" />} />
            <Route path="/admin/users" element={<AdminUsers />} />
            <Route path="/admin/meetings" element={<AdminMeetings />} />
            <Route path="/admin/analytics" element={<AdminAnalytics />}/>
            <Route path="/admin/storage" element={<AdminStorage />}/>

            <Route path="/admin/activity" element={<AdminActivity />}/>
            <Route path="/admin/roles" element={<AdminRoles />}/>

              {/* Meeting Organizer */}
                    <Route path="/organizer" element={<Dashboard role="organizer" />} />
                    <Route path="/organizer/meetings" element={<Meetings />} />
                    <Route path="/organizer/create-meeting" element={<CreateMeeting />} />
                    <Route path="/organizer/meetings/:id" element={<MeetingDetails />} />
                    <Route path="/organizer/upload" element={<UploadRecording />} />
                    <Route path="/organizer/recordings" element={<RecordingHistory />} />
                    <Route path="/organizer/transcript" element={<Transcript />} />
                    <Route path="/organizer/transcript/:id" element={<Transcript />} />
                    <Route path="/organizer/summaries" element={<MeetingSummary />} />
                    <Route path="/organizer/actions" element={<ActionItems />} />
                    <Route path="/organizer/team" element={<TeamManagement />} />
                    <Route path="/organizer/comparison" element={<MeetingComparison />}/>

<Route
    path="/organizer/analytics"
    element={<OrganizerAnalytics />}
/>


{/* ADMIN PROFILE */}
<Route
    path="/admin/profile"
    element={<Profile />}
/>

{/* ORGANIZER PROFILE */}
<Route
    path="/organizer/profile"
    element={<Profile />}
/>

{/* TEAM MEMBER PROFILE */}
<Route
    path="/member/profile"
    element={<Profile />}
/>

<Route path="/admin/settings" element={<Settings />} />
<Route path="/organizer/settings" element={<Settings />} />
<Route path="/member/settings" element={<Settings />} />


                <Route
                    path="/member"
                    element={<Dashboard role="member" />}
                />

                <Route
    path="/member/meetings"
    element={<MemberMeetings />}
/>
<Route path="/member/summaries" element={<MemberSummaries />} />
<Route path="/member/tasks" element={<MemberTasks />} />
<Route path="/member/history" element={<MemberHistory />} />
<Route path="/member/discussions" element={<MemberDiscussions />} />
            </Routes>

             <CookieConsent />
             
        </BrowserRouter>
    );
}

export default App;
