
import axios from "axios";
import API_BASE_URL from "./config";

const API_URL = `${API_BASE_URL}/api/action-items`;

export const getAllActionItems = async () => {
    const response = await axios.get(API_URL);
    return response.data;
};

export const createActionItem = async (taskData) => {
    const response = await axios.post(API_URL, taskData);
    return response.data;
};

export const updateActionItem = async (id, taskData) => {
    const response = await axios.put(`${API_URL}/${id}`, taskData);
    return response.data;
};

export const deleteActionItem = async (id) => {
    const response = await axios.delete(`${API_URL}/${id}`);
    return response.data;
};
