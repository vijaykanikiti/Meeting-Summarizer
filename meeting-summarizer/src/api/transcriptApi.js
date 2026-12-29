
import axios from "axios";
import API_BASE_URL from "./config";

const TRANSCRIPT_URL = `${API_BASE_URL}/api/transcripts`;
const AI_URL = `${API_BASE_URL}/api/ai`;

export const getAllTranscripts = async () => {
    const response = await axios.get(TRANSCRIPT_URL);
    return response.data;
};

export const createTranscript = async (transcriptData) => {
    const response = await axios.post(TRANSCRIPT_URL, transcriptData);
    return response.data;
};

export const updateTranscript = async (id, transcriptData) => {
    const response = await axios.put(
        `${TRANSCRIPT_URL}/${id}`,
        transcriptData
    );
    return response.data;
};

export const transcribeRecording = async (recordingId, language = "en") => {
    const response = await axios.post(
        `${AI_URL}/transcribe/${recordingId}`,
        null,
        { params: { language } }
    );
    return response.data;
};
