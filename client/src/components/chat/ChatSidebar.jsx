import { Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { Plus, Search, Settings, X } from "lucide-react";
import { DEFAULT_PROFILE } from "./chatUtils";
import { setSearch } from "../../store/sclices/chatSlice";
import FriendItem from "./FriendItem";

export default function ChatSidebar() {
    const dispatch = useDispatch();
    const currentUser = useSelector((s) => s.userData?.user);
    const friends = useSelector((s) => s.userData?.friends || []);
    const pendingCount = useSelector((s) => s.userData?.receivedRequests?.length || 0);
    const onlineUsers = useSelector((s) => s.chat.onlineUsers);
    const search = useSelector((s) => s.chat.search);
    const mobileChatOpen = useSelector((s) => s.chat.mobileChatOpen);

    const users = friends
        .map((u) => {
            const id = String(u.id || u._id);
            return {
                ...u,
                id,
                username: u.username || "Unknown User",
                profile: u.profile || DEFAULT_PROFILE,
                online: onlineUsers.includes(id),
            };
        })
        .filter((u) => u.username.toLowerCase().includes(search.trim().toLowerCase()));

    return (
        <aside
            className={`${mobileChatOpen ? "hidden md:flex" : "flex"} w-full shrink-0 flex-col border-r border-gray-200 bg-white md:w-[340px] lg:w-[380px]`}
        >
            <div className="flex items-center justify-between border-b border-gray-100 px-5 py-5">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight">Messages</h1>
                    <p className="mt-1 text-sm text-gray-500">Chat with your friends</p>
                </div>
                <Link
                    to="/addfriend"
                    aria-label="New chat"
                    className="relative rounded-xl bg-green-50 p-3 text-green-700 transition hover:bg-green-100"
                >
                    <Plus size={21} />
                    {pendingCount > 0 && (
                        <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-green-600 px-1 text-[10px] font-semibold text-white">
                            {pendingCount}
                        </span>
                    )}
                </Link>
            </div>

            <div className="px-4 py-4">
                <div className="flex items-center gap-3 rounded-xl bg-gray-100 px-4 py-3 transition focus-within:ring-2 focus-within:ring-green-500">
                    <Search size={19} className="shrink-0 text-gray-400" />
                    <input
                        type="text"
                        placeholder="Search friends..."
                        value={search}
                        onChange={(e) => dispatch(setSearch(e.target.value))}
                        className="w-full bg-transparent text-sm outline-none placeholder:text-gray-400"
                    />
                    {search && (
                        <button type="button" aria-label="Clear search" onClick={() => dispatch(setSearch(""))}>
                            <X size={16} className="text-gray-400" />
                        </button>
                    )}
                </div>
            </div>

            <div className="flex items-center justify-between px-5 pb-3">
                <h2 className="text-xs font-semibold uppercase tracking-wider text-gray-400">Friends</h2>
                <span className="text-xs text-gray-400">{users.length}</span>
            </div>

            <div className="flex-1 overflow-y-auto px-2 pb-3">
                {users.length > 0 ? (
                    users.map((user) => <FriendItem key={user.id} user={user} />)
                ) : (
                    <div className="px-5 py-16 text-center">
                        <Search size={30} className="mx-auto mb-3 text-gray-300" />
                        <p className="font-medium text-gray-700">No friends found</p>
                        <p className="mt-1 text-sm text-gray-400">Try another name.</p>
                    </div>
                )}
            </div>

            <div className="border-t border-gray-100 px-4 py-3">
                <Link
                    to="/profile"
                    className="flex items-center gap-3 rounded-xl px-2 py-2 transition hover:bg-gray-50"
                >
                    <img
                        src={currentUser?.profile || DEFAULT_PROFILE}
                        alt={currentUser?.username || "Profile"}
                        className="h-10 w-10 shrink-0 rounded-full object-cover"
                    />
                    <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold text-gray-900">
                            {currentUser?.username || "My Profile"}
                        </p>
                        <p className="truncate text-xs text-gray-500">
                            {currentUser?.bio || "Edit profile"}
                        </p>
                    </div>
                    <Settings size={18} className="shrink-0 text-gray-400" />
                </Link>
            </div>
        </aside>
    );
}
