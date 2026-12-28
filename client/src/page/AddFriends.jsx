import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Check, Clock, Search, UserCheck, UserMinus, UserPlus, X } from "lucide-react";
import {
    getAllFriend,
    searchUser,
    sendFriendRequest,
    acceptFriendRequest,
    rejectFriendRequest,
    removeFriendRequest,
} from "../../services/userService";

const tabs = [
    { id: "discover", label: "Discover" },
    { id: "received", label: "Received" },
    { id: "sent", label: "Sent" },
    { id: "friends", label: "Friends" },
];

const emptyCopy = {
    discover: { title: "Find new friends", body: "Type a name or email in the search box to find people." },
    received: { title: "No pending requests", body: "When someone sends you a friend request, it will appear here." },
    sent: { title: "No sent requests", body: "Requests you send will wait here until they are accepted." },
    friends: { title: "No friends yet", body: "Search for users in Discover and add them to chat." },
};

const focusRing =
    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:ring-offset-2";

function AddFriends() {
    const dispatch = useDispatch();
    const navigate = useNavigate();

    const friends = useSelector((state) => state.userData.friends || []);
    const sentRequests = useSelector((state) => state.userData.sentRequests || []);
    const receivedRequests = useSelector((state) => state.userData.receivedRequests || []);
    const searchResults = useSelector((state) => state.userData.searchResults || []);

    const [search, setSearch] = useState("");
    const [activeTab, setActiveTab] = useState("discover");
    const [busyId, setBusyId] = useState(null);
    const [notice, setNotice] = useState(null);

    useEffect(() => {
        dispatch(getAllFriend());
    }, [dispatch]);

    useEffect(() => {
        if (!search.trim()) {
            dispatch(searchUser(""));
            return;
        }

        const timer = setTimeout(() => {
            dispatch(searchUser(search));
        }, 350);

        return () => clearTimeout(timer);
    }, [search, dispatch]);

    const runAction = async (userId, action) => {
        setBusyId(userId);
        setNotice(null);
        try {
            const data = await dispatch(action(userId));
            if (data?.message) {
                setNotice({ type: "success", text: data.message });
            }
        } catch (error) {
            setNotice({
                type: "error",
                text: error.response?.data?.message || "Something went wrong",
            });
        } finally {
            setBusyId(null);
        }
    };

    const getUserStatus = (user) => {
        const id = String(user._id || user.id);
        if (friends.some((f) => String(f._id || f.id || f) === id)) return "friends";
        if (sentRequests.some((s) => String(s._id || s.id || s) === id)) return "sent";
        if (receivedRequests.some((r) => String(r._id || r.id || r) === id)) return "received";
        return "none";
    };

    const lists = {
        discover: searchResults,
        received: receivedRequests,
        sent: sentRequests,
        friends,
    };

    const displayedUsers = lists[activeTab] || [];

    const empty =
        search.trim() && activeTab === "discover"
            ? {
                  title: `No results for "${search.trim()}"`,
                  body: "Check the spelling or try searching with an email address.",
              }
            : emptyCopy[activeTab];

    return (
        <div className="min-h-dvh bg-stone-100 text-stone-900 antialiased">
            <header className="sticky top-0 z-20 border-b border-stone-200/70 bg-stone-100/80 backdrop-blur-md">
                <div className="mx-auto flex max-w-2xl items-center gap-3 px-4 py-3 sm:px-6">
                    <button
                        type="button"
                        onClick={() => navigate("/")}
                        aria-label="Go back"
                        className={`rounded-full p-2 text-stone-600 transition hover:bg-stone-200 ${focusRing}`}
                    >
                        <ArrowLeft size={20} />
                    </button>
                    <h1 className="text-lg font-semibold tracking-tight">Find friends</h1>
                    <span className="ml-auto text-sm text-stone-500">
                        {friends.length} {friends.length === 1 ? "friend" : "friends"}
                    </span>
                </div>
            </header>

            <main className="mx-auto max-w-2xl px-4 pb-16 pt-6 sm:px-6">
                {/* Search */}
                <label className="flex items-center gap-3 rounded-2xl bg-white px-4 py-3.5 shadow-sm ring-1 ring-stone-200 transition focus-within:ring-2 focus-within:ring-emerald-600">
                    <Search size={20} className="shrink-0 text-stone-400" />
                    <span className="sr-only">Search by name or email</span>
                    <input
                        type="search"
                        value={search}
                        onChange={(e) => {
                            setSearch(e.target.value);
                            if (e.target.value.trim()) setActiveTab("discover");
                        }}
                        placeholder="Search by username or email..."
                        className="min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-stone-400 [&::-webkit-search-cancel-button]:hidden"
                    />
                    {search && (
                        <button
                            type="button"
                            onClick={() => setSearch("")}
                            aria-label="Clear search"
                            className={`rounded-full p-1 text-stone-400 transition hover:bg-stone-100 hover:text-stone-700 ${focusRing}`}
                        >
                            <X size={18} />
                        </button>
                    )}
                </label>

                {/* Status message */}
                {notice && (
                    <div
                        className={`mt-4 flex items-center justify-between gap-3 rounded-xl border px-4 py-2.5 text-sm ${
                            notice.type === "error"
                                ? "border-red-200 bg-red-50 text-red-700"
                                : "border-emerald-200 bg-emerald-50 text-emerald-800"
                        }`}
                    >
                        <span>{notice.text}</span>
                        <button
                            type="button"
                            onClick={() => setNotice(null)}
                            aria-label="Dismiss message"
                            className="shrink-0 opacity-70 hover:opacity-100"
                        >
                            <X size={16} />
                        </button>
                    </div>
                )}

                {/* Segmented tabs */}
                <div
                    role="tablist"
                    aria-label="Friend lists"
                    className="mt-5 grid grid-cols-4 gap-1 rounded-2xl bg-stone-200/70 p-1"
                >
                    {tabs.map((tab) => {
                        const active = activeTab === tab.id;
                        const count = lists[tab.id].length;
                        return (
                            <button
                                key={tab.id}
                                type="button"
                                role="tab"
                                aria-selected={active}
                                onClick={() => setActiveTab(tab.id)}
                                className={`flex items-center justify-center gap-1.5 rounded-xl px-2 py-2.5 text-xs sm:text-sm font-medium transition ${focusRing} ${
                                    active
                                        ? "bg-white text-stone-900 shadow-sm"
                                        : "text-stone-600 hover:text-stone-900"
                                }`}
                            >
                                <span>{tab.label}</span>
                                {count > 0 && (
                                    <span
                                        className={`rounded-full px-1.5 py-0.5 text-[11px] tabular-nums ${
                                            active
                                                ? "bg-emerald-100 text-emerald-800 font-bold"
                                                : "bg-stone-300 text-stone-700"
                                        }`}
                                    >
                                        {count}
                                    </span>
                                )}
                            </button>
                        );
                    })}
                </div>

                {/* Results count */}
                <p className="mt-6 px-1 text-sm text-stone-500" aria-live="polite">
                    {displayedUsers.length} {displayedUsers.length === 1 ? "person" : "people"}
                </p>

                {/* User list */}
                {displayedUsers.length > 0 ? (
                    <ul className="mt-2 divide-y divide-stone-100 overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-stone-200">
                        {displayedUsers.map((user) => {
                            const userId = user._id || user.id;
                            const status = getUserStatus(user);
                            const isBusy = busyId === userId;

                            return (
                                <li
                                    key={userId}
                                    className="flex items-center gap-4 px-4 py-3.5 transition-colors hover:bg-stone-50 sm:px-5"
                                >
                                    <img
                                        src={user.profile || "https://i.pravatar.cc/100"}
                                        alt={user.username || "User avatar"}
                                        loading="lazy"
                                        className="h-12 w-12 shrink-0 rounded-full bg-stone-100 object-cover"
                                    />

                                    <div className="min-w-0 flex-1">
                                        <p className="truncate text-[15px] font-semibold text-stone-900">
                                            {user.username}
                                        </p>
                                        <p className="truncate text-sm text-stone-500">
                                            {user.email}
                                        </p>
                                    </div>

                                    {status === "none" && (
                                        <button
                                            type="button"
                                            disabled={isBusy}
                                            onClick={() => runAction(userId, sendFriendRequest)}
                                            className={`inline-flex shrink-0 items-center gap-1.5 rounded-full bg-emerald-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-emerald-700 active:scale-95 disabled:opacity-50 ${focusRing}`}
                                        >
                                            <UserPlus size={16} />
                                            Add
                                        </button>
                                    )}

                                    {status === "sent" && (
                                        <div className="flex shrink-0 items-center gap-2">
                                            <span className="hidden items-center gap-1 text-xs font-medium text-amber-600 sm:inline-flex">
                                                <Clock size={14} />
                                                Sent
                                            </span>
                                            <button
                                                type="button"
                                                disabled={isBusy}
                                                onClick={() => runAction(userId, rejectFriendRequest)}
                                                className={`inline-flex items-center gap-1 rounded-full border border-stone-200 px-3.5 py-1.5 text-xs font-semibold text-stone-600 transition hover:border-red-200 hover:bg-red-50 hover:text-red-600 active:scale-95 disabled:opacity-50 ${focusRing}`}
                                            >
                                                <X size={14} />
                                                Cancel
                                            </button>
                                        </div>
                                    )}

                                    {status === "received" && (
                                        <div className="flex shrink-0 items-center gap-2">
                                            <button
                                                type="button"
                                                disabled={isBusy}
                                                onClick={() => runAction(userId, acceptFriendRequest)}
                                                className={`inline-flex items-center gap-1 rounded-full bg-emerald-600 px-3.5 py-1.5 text-xs font-semibold text-white transition hover:bg-emerald-700 active:scale-95 disabled:opacity-50 ${focusRing}`}
                                            >
                                                <Check size={14} />
                                                Accept
                                            </button>
                                            <button
                                                type="button"
                                                disabled={isBusy}
                                                onClick={() => runAction(userId, rejectFriendRequest)}
                                                className={`inline-flex items-center gap-1 rounded-full border border-stone-200 px-3 py-1.5 text-xs font-semibold text-stone-600 transition hover:border-red-200 hover:bg-red-50 hover:text-red-600 active:scale-95 disabled:opacity-50 ${focusRing}`}
                                            >
                                                <X size={14} />
                                                Reject
                                            </button>
                                        </div>
                                    )}

                                    {status === "friends" && (
                                        <div className="flex shrink-0 items-center gap-2">
                                            <span className="hidden items-center gap-1 rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-medium text-emerald-800 sm:inline-flex">
                                                <UserCheck size={14} />
                                                Friends
                                            </span>
                                            <button
                                                type="button"
                                                disabled={isBusy}
                                                onClick={() => runAction(userId, removeFriendRequest)}
                                                className={`inline-flex items-center gap-1 rounded-full border border-stone-200 px-3 py-1.5 text-xs font-semibold text-stone-600 transition hover:border-red-200 hover:bg-red-50 hover:text-red-600 active:scale-95 disabled:opacity-50 ${focusRing}`}
                                            >
                                                <UserMinus size={14} />
                                                Remove
                                            </button>
                                        </div>
                                    )}
                                </li>
                            );
                        })}
                    </ul>
                ) : (
                    <div className="mt-2 flex flex-col items-center rounded-2xl bg-white px-6 py-14 text-center ring-1 ring-stone-200">
                        <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-stone-100 text-stone-400">
                            <Search size={22} />
                        </div>
                        <h2 className="text-base font-semibold">{empty.title}</h2>
                        <p className="mt-1.5 max-w-xs text-sm text-stone-500">{empty.body}</p>
                        {search && (
                            <button
                                type="button"
                                onClick={() => setSearch("")}
                                className={`mt-5 rounded-full bg-emerald-600 px-5 py-2 text-sm font-medium text-white transition hover:bg-emerald-700 ${focusRing}`}
                            >
                                Clear search
                            </button>
                        )}
                    </div>
                )}
            </main>
        </div>
    );
}

export default AddFriends;
