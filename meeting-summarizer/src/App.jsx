
import React from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";

import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import ForgotPassword from "./pages/ForgotPassword";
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

function App() {
    return (
        <BrowserRouter>
            <Routes>

                <Route path="/" element={<Home />} />
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />

                <Route
                    path="/forgot-password"
                    element={<ForgotPassword />}
                />

                <Route
                    path="/admin"
                    element={<Dashboard role="admin" />}
                />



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
<Route
    path="/organizer/comparison"
    element={<MeetingComparison />}
/>

<Route
    path="/organizer/analytics"
    element={<OrganizerAnalytics />}
/>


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
        </BrowserRouter>
    );
}

export default App;
