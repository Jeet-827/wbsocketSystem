import { useDispatch, useSelector } from "react-redux";
import { getLastMessageText } from "./chatUtils";
import { selectChat } from "../../store/sclices/chatSlice";
import { markChatSeen } from "./useChatSocket";

export default function FriendItem({ user }) {
    const dispatch = useDispatch();
    const currentUser = useSelector((s) => s.userData?.user);
    const currentUserId = String(currentUser?._id || currentUser?.id || "");
    const active = useSelector((s) => s.chat.selectedUserId === user.id);
    const list = useSelector((s) => s.chat.messages[user.id] || []);
    const unread = useSelector((s) => s.chat.unreadCounts[user.id] || 0);

    const lastTime = list.length ? list[list.length - 1].time : "";
    const lastText = getLastMessageText(list);

    const handleSelect = () => {
        dispatch(selectChat(user.id));
        markChatSeen(currentUserId, user.id);
    };

    return (
        <button
            type="button"
            onClick={handleSelect}
            className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left transition ${active ? "bg-green-50" : "hover:bg-gray-50"}`}
        >
            <div className="relative shrink-0">
                <img src={user.profile} alt={user.username} className="h-12 w-12 rounded-full object-cover" />
                {user.online && (
                    <span className="absolute bottom-0 right-0 h-3.5 w-3.5 rounded-full border-2 border-white bg-green-500" />
                )}
            </div>

            <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                    <h3 className="truncate text-sm font-semibold">{user.username}</h3>
                    <span className={`shrink-0 text-[11px] ${unread > 0 ? "font-medium text-green-600" : "text-gray-400"}`}>
                        {lastTime}
                    </span>
                </div>
                <div className="mt-1 flex items-center justify-between gap-2">
                    <p className={`truncate text-sm ${unread > 0 ? "font-medium text-gray-800" : "text-gray-500"}`}>
                        {lastText}
                    </p>
                    {unread > 0 && (
                        <span className="flex h-5 min-w-5 shrink-0 items-center justify-center rounded-full bg-green-600 px-1.5 text-[11px] font-semibold text-white">
                            {unread}
                        </span>
                    )}
                </div>
            </div>
        </button>
    );
}
