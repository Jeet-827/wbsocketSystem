import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { getAllFriend } from "../../../services/userService";
import useChatSocket from "./useChatSocket";
import ChatSidebar from "./ChatSidebar";
import ChatHeader from "./ChatHeader";
import MessageList from "./MessageList";
import MessageComposer from "./MessageComposer";
import WelcomeScreen from "./WelcomeScreen";

export default function ChatPage() {
    const dispatch = useDispatch();
    const token = useSelector((s) => s.userData?.accessToken);
    const selectedUserId = useSelector((s) => s.chat.selectedUserId);
    const mobileChatOpen = useSelector((s) => s.chat.mobileChatOpen);

    useChatSocket();

    useEffect(() => {
        if (token) dispatch(getAllFriend());
    }, [dispatch, token]);

    return (
        <div className="flex h-dvh overflow-hidden bg-white text-gray-900">
            <ChatSidebar />

            <main className={`${mobileChatOpen ? "flex" : "hidden md:flex"} min-w-0 flex-1 flex-col bg-[#f8faf9]`}>
                {selectedUserId ? (
                    <>
                        <ChatHeader key={selectedUserId} />
                        <MessageList />
                        <MessageComposer key={selectedUserId} />
                    </>
                ) : (
                    <WelcomeScreen />
                )}
            </main>
        </div>
    );
}
