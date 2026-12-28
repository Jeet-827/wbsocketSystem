import { useEffect, useRef } from "react";
import { useSelector } from "react-redux";
import { DEFAULT_PROFILE } from "./chatUtils";
import MessageBubble from "./MessageBubble";

export default function MessageList() {
    const bottomRef = useRef(null);
    const friends = useSelector((s) => s.userData?.friends || []);
    const selectedUserId = useSelector((s) => s.chat.selectedUserId);
    const messages = useSelector((s) => s.chat.messages[selectedUserId] || []);

    const friend = friends.find((u) => String(u.id || u._id) === selectedUserId);
    const selectedUser = {
        username: friend?.username || "Unknown User",
        profile: friend?.profile || DEFAULT_PROFILE,
    };

    useEffect(() => {
        bottomRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [messages.length, selectedUserId]);

    return (
        <section className="flex-1 overflow-y-auto px-3 py-5 sm:px-6 sm:py-7">
            <div className="mx-auto flex max-w-3xl flex-col gap-4">
                {messages.length > 0 ? (
                    messages.map((msg) => <MessageBubble key={msg.id} msg={msg} />)
                ) : (
                    <div className="flex flex-col items-center py-16 text-center">
                        <img src={selectedUser.profile} alt={selectedUser.username} className="mb-4 h-16 w-16 rounded-full object-cover" />
                        <h3 className="font-semibold text-gray-800">{selectedUser.username}</h3>
                        <p className="mt-2 text-sm text-gray-500">Start your conversation with a friendly message.</p>
                    </div>
                )}
                <div ref={bottomRef} />
            </div>
        </section>
    );
}
