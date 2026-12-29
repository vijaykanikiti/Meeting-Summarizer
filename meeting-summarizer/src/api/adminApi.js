
import axios from "axios";
import API_BASE_URL from "./config";

const API_URL = `${API_BASE_URL}/api/admin`;

// User management
export const getAdminUsers = async () => {
    const response = await axios.get(`${API_URL}/users`);
    return response.data;
};

export const getAdminUserById = async (userId) => {
    const response = await axios.get(`${API_URL}/users/${userId}`);
    return response.data;
};

export const updateAdminUserRole = async (userId, role) => {
    const response = await axios.patch(
        `${API_URL}/users/${userId}/role`,
        { role }
    );
    return response.data;
};

export const updateAdminUserStatus = async (userId, status) => {
    const response = await axios.patch(
        `${API_URL}/users/${userId}/status`,
        { status }
    );
    return response.data;
};

// Activity logs
export const createActivityLog = async (logData) => {
    const response = await axios.post(
        `${API_URL}/activity-logs`,
        logData
    );
    return response.data;
};

export const getAllActivityLogs = async () => {
    const response = await axios.get(`${API_URL}/activity-logs`);
    return response.data;
};

export const getActivityLogsByUser = async (userId) => {
    const response = await axios.get(
        `${API_URL}/activity-logs/user/${userId}`
    );
    return response.data;
};

export const getActivityLogsByModule = async (module) => {
    const response = await axios.get(
        `${API_URL}/activity-logs/module/${encodeURIComponent(module)}`
    );
    return response.data;
};

export const deleteActivityLog = async (logId) => {
    const response = await axios.delete(
        `${API_URL}/activity-logs/${logId}`
    );
    return response.data;
};
