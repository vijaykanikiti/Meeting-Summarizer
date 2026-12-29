
import axios from "axios";
import API_BASE_URL from "./config";

const API_URL = `${API_BASE_URL}/api/recordings`;

export const uploadRecording = async (file, meetingId, description, onProgress) => {
    const formData = new FormData();

    formData.append("file", file);

    if (meetingId) {
        formData.append("meetingId", meetingId);
    }

    formData.append("description", description || "");

    const response = await axios.post(`${API_URL}/upload`, formData, {
        onUploadProgress: (progressEvent) => {
            if (onProgress && progressEvent.total) {
                const percentage = Math.round(
                    (progressEvent.loaded * 100) / progressEvent.total
                );
                onProgress(percentage);
            }
        }
    });

    return response.data;
};

export const getAllRecordings = async () => {
    const response = await axios.get(API_URL);
    return response.data;
};

export const getRecordingById = async (id) => {
    const response = await axios.get(`${API_URL}/${id}`);
    return response.data;
};

export const deleteRecording = async (id) => {
    const response = await axios.delete(`${API_URL}/${id}`);
    return response.data;
};
