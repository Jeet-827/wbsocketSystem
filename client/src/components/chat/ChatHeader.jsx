import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { ArrowLeft, MoreVertical, UserMinus, X } from "lucide-react";
import { DEFAULT_PROFILE } from "./chatUtils";
import { closeChat } from "../../store/sclices/chatSlice";
import { removeFriendRequest } from "../../../services/userService";

export default function ChatHeader() {
    const dispatch = useDispatch();
    const [showMenu, setShowMenu] = useState(false);

    const friends = useSelector((s) => s.userData?.friends || []);
    const onlineUsers = useSelector((s) => s.chat.onlineUsers);
    const selectedUserId = useSelector((s) => s.chat.selectedUserId);

    const friend = friends.find((u) => String(u.id || u._id) === selectedUserId);
    if (!friend) return null;

    const user = {
        ...friend,
        id: selectedUserId,
        username: friend.username || "Unknown User",
        profile: friend.profile || DEFAULT_PROFILE,
        online: onlineUsers.includes(selectedUserId),
    };

    const handleRemoveFriend = async () => {
        setShowMenu(false);
        try {
            await dispatch(removeFriendRequest(user.id));
            dispatch(closeChat());
        } catch (err) {
            console.error(err.response?.data?.message || err.message);
        }
    };

    return (
        <header className="relative z-10 flex items-center justify-between border-b border-gray-200 bg-white px-3 py-3 sm:px-6 sm:py-4">
            <div className="flex min-w-0 items-center gap-3">
                <button
                    type="button"
                    aria-label="Back to friends"
                    onClick={() => dispatch(closeChat())}
                    className="rounded-lg p-2 text-gray-500 hover:bg-gray-100 md:hidden"
                >
                    <ArrowLeft size={21} />
                </button>

                <div className="relative shrink-0">
                    <img src={user.profile} alt={user.username} className="h-11 w-11 rounded-full object-cover" />
                    {user.online && (
                        <span className="absolute bottom-0 right-0 h-3 w-3 rounded-full border-2 border-white bg-green-500" />
                    )}
                </div>

                <div className="min-w-0">
                    <h2 className="truncate font-semibold">{user.username}</h2>
                    <p className="mt-0.5 text-xs text-gray-500">{user.online ? "Online" : "Offline"}</p>
                </div>
            </div>

            <div className="flex shrink-0 items-center gap-1 sm:gap-3">
                <button
                    type="button"
                    aria-label="More chat options"
                    onClick={() => setShowMenu((p) => !p)}
                    className="rounded-full p-2.5 text-gray-500 transition hover:bg-gray-100"
                >
                    <MoreVertical size={20} />
                </button>
            </div>

            {showMenu && (
                <div className="absolute right-4 top-16 z-20 w-48 rounded-xl border border-gray-200 bg-white p-1.5 shadow-lg">
                    <div className="border-b border-gray-100 px-3 py-2">
                        <p className="truncate text-xs text-gray-500">{user.bio || user.email}</p>
                    </div>
                    <button
                        type="button"
                        onClick={() => {
                            setShowMenu(false);
                            dispatch(closeChat());
                        }}
                        className="mt-1 flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-gray-700 hover:bg-gray-50"
                    >
                        <X size={16} />
                        Close chat
                    </button>
                    <button
                        type="button"
                        onClick={handleRemoveFriend}
                        className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-red-600 hover:bg-red-50"
                    >
                        <UserMinus size={16} />
                        Remove friend
                    </button>
                </div>
            )}
        </header>
    );
}
