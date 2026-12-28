
import { BACKEND_URL } from "../../../services/api";

export const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || BACKEND_URL;

export const DEFAULT_PROFILE = "https://i.pravatar.cc/100?img=12";

export const EMOJIS = ["😀", "😂", "❤️", "👍", "🔥", "😊", "🎉", "🙏"];

// Format Message Time
export const formatTime = (date) => {
    return new Date(date).toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit"
    });
};

// Create Room ID
export const getRoomId = (a, b) => {
    return [String(a), String(b)].sort().join("-");
};

// Get Other User ID
export const getPartnerId = (roomId, myId) => {
    return roomId.split("-").find(id => id !== String(myId));
};

// Convert Backend Message to UI Message
export const toUiMessage = (m, myId) => {
    return {
        id: m._id,
        text: m.message || "",
        fileUrl: m.fileUrl || "",
        fileName: m.fileName || "",
        fileType: m.fileType || "",

        sender: String(m.senderId) === String(myId) ? "me" : "them",

        time: formatTime(m.createdAt || Date.now())
    };
};

// Read File
export const readFileAsDataURL = (file) => {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();

        reader.onload = () => resolve(reader.result);
        reader.onerror = () => reject(new Error("Failed to read file"));

        reader.readAsDataURL(file);
    });
};

// Get Last Message
export const getLastMessageText = (list) => {
    if (list.length === 0) return "Start a conversation";

    const last = list[list.length - 1];

    if (last.text) return last.text;

    if (last.fileType.startsWith("image/")) return "Photo";

    return last.fileName || "File";
};
