import { CheckCheck, Download, FileText, Trash2 } from "lucide-react";
import { deleteSocketMessage } from "./useChatSocket";

export default function MessageBubble({ msg }) {
    const mine = msg.sender === "me";
    const isImage = msg.fileType.startsWith("image/");

    return (
        <div className={`group flex items-center gap-2 ${mine ? "justify-end" : "justify-start"}`}>
            {mine && (
                <button
                    type="button"
                    aria-label="Delete message"
                    onClick={() => deleteSocketMessage(msg.id)}
                    className="rounded-full p-1.5 text-gray-400 opacity-100 transition hover:bg-red-50 hover:text-red-600 sm:opacity-0 sm:group-hover:opacity-100"
                >
                    <Trash2 size={15} />
                </button>
            )}
            <div
                className={`max-w-[85%] rounded-2xl px-4 py-3 shadow-sm sm:max-w-[75%] ${mine
                    ? "rounded-br-sm bg-green-600 text-white"
                    : "rounded-bl-sm border border-gray-100 bg-white text-gray-800"}`}
            >
                {msg.fileUrl && (isImage ? (
                    <a href={msg.fileUrl} target="_blank" rel="noreferrer" className="block">
                        <img src={msg.fileUrl} alt={msg.fileName || "Image"} className="mb-1 max-h-72 w-full rounded-xl object-cover" />
                    </a>
                ) : (
                    <a
                        href={msg.fileUrl}
                        target="_blank"
                        rel="noreferrer"
                        download={msg.fileName || true}
                        className={`mb-1 flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm transition ${mine
                            ? "bg-green-700/60 text-white hover:bg-green-700"
                            : "bg-gray-100 text-gray-800 hover:bg-gray-200"}`}
                    >
                        <FileText size={18} className="shrink-0" />
                        <span className="truncate">{msg.fileName || "File"}</span>
                        <Download size={16} className="ml-auto shrink-0 opacity-80" />
                    </a>
                ))}

                {msg.text && (
                    <p className="whitespace-pre-wrap break-words text-sm leading-6">{msg.text}</p>
                )}

                <div className={`mt-1.5 flex items-center justify-end gap-1 text-[10px] ${mine ? "text-green-100" : "text-gray-400"}`}>
                    <span>{msg.time}</span>
                    {mine && <CheckCheck size={15} />}
                </div>
            </div>
        </div>
    );
}
