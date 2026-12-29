
import axios from "axios";
import API_BASE_URL from "./config";

const API_URL = `${API_BASE_URL}/api/meetings`;

// Create meeting
export const createMeeting = async (meetingData) => {
  const response = await axios.post(API_URL, meetingData);
  return response.data;
};

// Get all meetings
export const getAllMeetings = async () => {
  const response = await axios.get(API_URL);
  return response.data;
};

// Get meeting by ID
export const getMeetingById = async (id) => {
  const response = await axios.get(`${API_URL}/${id}`);
  return response.data;
};

// Update meeting
export const updateMeeting = async (id, meetingData) => {
  const response = await axios.put(
    `${API_URL}/${id}`,
    meetingData
  );
  return response.data;
};

// Delete meeting
export const deleteMeeting = async (id) => {
  const response = await axios.delete(`${API_URL}/${id}`);
  return response.data;
};

// Search meetings
export const searchMeetings = async (keyword) => {
  const response = await axios.get(
    `${API_URL}/search`,
    { params: { keyword } }
  );
  return response.data;
};
