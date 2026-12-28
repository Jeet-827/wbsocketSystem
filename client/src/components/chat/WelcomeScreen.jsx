import { useDispatch, useSelector } from "react-redux";
import { MessageCircle } from "lucide-react";
import { selectChat } from "../../store/sclices/chatSlice";
import { markChatSeen } from "./useChatSocket";

export default function WelcomeScreen() {
    const dispatch = useDispatch();
    const currentUser = useSelector((s) => s.userData?.user);
    const currentUserId = String(currentUser?._id || currentUser?.id || "");
    const friends = useSelector((s) => s.userData?.friends || []);

    const handleStart = () => {
        const firstId = String(friends[0].id || friends[0]._id);
        dispatch(selectChat(firstId));
        markChatSeen(currentUserId, firstId);
    };

    return (
        <div className="flex flex-1 flex-col items-center justify-center px-6 text-center">
            <div className="mb-6 flex h-24 w-24 items-center justify-center rounded-full bg-green-100">
                <MessageCircle size={44} strokeWidth={1.5} className="text-green-600" />
            </div>
            <h2 className="text-2xl font-bold tracking-tight text-gray-800">Welcome to Messages</h2>
            <p className="mt-3 max-w-sm text-sm leading-6 text-gray-500">
                Select a friend from the sidebar to start a conversation. Your messages will appear here.
            </p>
            <button
                type="button"
                onClick={handleStart}
                disabled={friends.length === 0}
                className="mt-6 flex items-center gap-2 rounded-xl bg-green-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
                <MessageCircle size={18} />
                Start a conversation
            </button>
            <p className="mt-8 text-xs text-gray-400">Private conversations · Stay connected</p>
        </div>
    );
}
