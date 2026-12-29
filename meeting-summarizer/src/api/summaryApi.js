
import axios from "axios";
import API_BASE_URL from "./config";

const SUMMARY_URL = `${API_BASE_URL}/api/summaries`;
const AI_URL = `${API_BASE_URL}/api/ai`;

export const getAllSummaries = async () => {
    const response = await axios.get(SUMMARY_URL);
    return response.data;
};

export const createSummary = async (summaryData) => {
    const response = await axios.post(SUMMARY_URL, summaryData);
    return response.data;
};

export const updateSummary = async (id, summaryData) => {
    const response = await axios.put(
        `${SUMMARY_URL}/${id}`,
        summaryData
    );
    return response.data;
};

export const generateAISummary = async (transcriptId) => {
    const response = await axios.post(
        `${AI_URL}/summarize/${transcriptId}`
    );
    return response.data;
};
