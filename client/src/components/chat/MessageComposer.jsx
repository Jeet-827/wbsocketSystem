import { useRef, useState } from "react";
import { useSelector } from "react-redux";
import { FileText, Image as ImageIcon, Paperclip, Send, Smile, X } from "lucide-react";
import api from "../../../services/api";
import { EMOJIS, getRoomId, readFileAsDataURL } from "./chatUtils";
import { sendSocketMessage } from "./useChatSocket";

export default function MessageComposer() {
    const currentUser = useSelector((s) => s.userData?.user);
    const currentUserId = String(currentUser?._id || currentUser?.id || "");
    const token = useSelector((s) => s.userData?.accessToken);
    const selectedUserId = useSelector((s) => s.chat.selectedUserId);

    const [message, setMessage] = useState("");
    const [selectedFile, setSelectedFile] = useState(null);
    const [uploading, setUploading] = useState(false);
    const [fileError, setFileError] = useState("");
    const [showEmoji, setShowEmoji] = useState(false);
    const [showAttach, setShowAttach] = useState(false);

    const inputRef = useRef(null);
    const imageInputRef = useRef(null);
    const fileInputRef = useRef(null);

    const handleFileSelect = (e) => {
        const file = e.target.files?.[0];
        if (file) {
            setSelectedFile(file);
            setFileError("");
        }
        e.target.value = "";
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        const text = message.trim();
        if ((!text && !selectedFile) || !selectedUserId || uploading) return;

        let fileInfo = { fileUrl: "", fileName: "", fileType: "" };

        if (selectedFile) {
            setUploading(true);
            setFileError("");
            try {
                const fileData = await readFileAsDataURL(selectedFile);
                const res = await api.post(
                    "/api/v1/upload",
                    { fileData, fileName: selectedFile.name, fileType: selectedFile.type },
                    { headers: { Authorization: `Bearer ${token}` } }
                );
                fileInfo = res.data;
            } catch (err) {
                setFileError(err.response?.data?.message || "Failed to send file");
                return;
            } finally {
                setUploading(false);
            }
        }

        sendSocketMessage({
            roomId: getRoomId(currentUserId, selectedUserId),
            senderId: currentUserId,
            reciverId: selectedUserId,
            message: text,
            ...fileInfo,
        });

        setMessage("");
        setSelectedFile(null);
        setShowEmoji(false);
        setShowAttach(false);
        inputRef.current?.focus();
    };

    const handleEmojiClick = (emoji) => {
        setMessage((prev) => prev + emoji);
        setShowEmoji(false);
        inputRef.current?.focus();
    };

    return (
        <footer className="relative border-t border-gray-200 bg-white px-3 py-3 sm:px-6 sm:py-4">
            {showEmoji && (
                <div className="absolute bottom-20 left-4 z-20 flex flex-wrap gap-2 rounded-2xl border border-gray-200 bg-white p-3 shadow-lg">
                    {EMOJIS.map((emoji) => (
                        <button type="button" key={emoji} onClick={() => handleEmojiClick(emoji)} className="text-xl transition hover:scale-125">
                            {emoji}
                        </button>
                    ))}
                </div>
            )}

            {showAttach && (
                <div className="absolute bottom-20 left-4 z-20 flex flex-col rounded-xl border border-gray-200 bg-white p-2 shadow-lg">
                    <button
                        type="button"
                        onClick={() => {
                            setShowAttach(false);
                            imageInputRef.current?.click();
                        }}
                        className="flex items-center gap-3 rounded-lg px-4 py-3 text-sm hover:bg-gray-50"
                    >
                        <ImageIcon size={19} className="text-green-600" />
                        Send an image
                    </button>
                    <button
                        type="button"
                        onClick={() => {
                            setShowAttach(false);
                            fileInputRef.current?.click();
                        }}
                        className="flex items-center gap-3 rounded-lg px-4 py-3 text-sm hover:bg-gray-50"
                    >
                        <FileText size={19} className="text-green-600" />
                        Send a file
                    </button>
                </div>
            )}

            {(selectedFile || fileError) && (
                <div className="mx-auto mb-2.5 flex max-w-3xl flex-col gap-1.5">
                    {selectedFile && (
                        <div className="flex w-fit max-w-full items-center gap-2 rounded-xl border border-green-200 bg-green-50 px-3 py-2 text-sm text-green-900">
                            {selectedFile.type.startsWith("image/") ? (
                                <ImageIcon size={16} className="shrink-0 text-green-600" />
                            ) : (
                                <FileText size={16} className="shrink-0 text-green-600" />
                            )}
                            <span className="truncate">{selectedFile.name}</span>
                            <button
                                type="button"
                                aria-label="Remove file"
                                onClick={() => setSelectedFile(null)}
                                className="shrink-0 text-green-700 hover:text-green-900"
                            >
                                <X size={15} />
                            </button>
                        </div>
                    )}
                    {fileError && <p className="text-xs text-red-600">{fileError}</p>}
                </div>
            )}

            <form onSubmit={handleSubmit} className="mx-auto flex max-w-3xl items-center gap-2 sm:gap-3">
                <button
                    type="button"
                    aria-label="Attach file"
                    onClick={() => {
                        setShowAttach((p) => !p);
                        setShowEmoji(false);
                    }}
                    className="shrink-0 rounded-full p-2.5 text-gray-500 transition hover:bg-gray-100"
                >
                    <Paperclip size={21} />
                </button>

                <input ref={imageInputRef} type="file" accept="image/*" className="hidden" onChange={handleFileSelect} />
                <input ref={fileInputRef} type="file" className="hidden" onChange={handleFileSelect} />

                <button
                    type="button"
                    aria-label="Choose emoji"
                    onClick={() => {
                        setShowEmoji((p) => !p);
                        setShowAttach(false);
                    }}
                    className="shrink-0 rounded-full p-2.5 text-gray-500 transition hover:bg-gray-100"
                >
                    <Smile size={22} />
                </button>

                <input
                    ref={inputRef}
                    type="text"
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Type a message..."
                    className="min-w-0 flex-1 rounded-full border border-gray-200 bg-gray-50 px-4 py-3 text-sm outline-none transition placeholder:text-gray-400 focus:border-green-500 focus:bg-white focus:ring-2 focus:ring-green-100"
                />

                <button
                    type="submit"
                    disabled={(!message.trim() && !selectedFile) || uploading}
                    aria-label="Send message"
                    className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-green-600 text-white transition hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-40"
                >
                    <Send size={19} className="-translate-x-px" />
                </button>
            </form>
        </footer>
    );
}
