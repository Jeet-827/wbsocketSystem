import { useEffect, useRef } from "react";
import { useDispatch, useSelector } from "react-redux";
import { io } from "socket.io-client";
import { SOCKET_URL, getPartnerId, getRoomId, toUiMessage } from "./chatUtils";
import {
    addMessage,
    removeMessage,
    setChatMessages,
    setOnlineUsers,
    setUnreadCounts,
} from "../../store/sclices/chatSlice";

let socket = null;

export const sendSocketMessage = (payload) => {
    socket?.emit("sendMessage", payload);
};

export const markChatSeen = (currentUserId, partnerId) => {
    socket?.emit("markSeen", {
        roomId: getRoomId(currentUserId, partnerId),
        senderId: partnerId,
        reciverId: currentUserId,
    });
};

export const deleteSocketMessage = (messageId) => {
    socket?.emit("deleteMessage", { messageId });
};

export default function useChatSocket() {
    const dispatch = useDispatch();
    const currentUser = useSelector((s) => s.userData?.user);
    const currentUserId = String(currentUser?._id || currentUser?.id || "");
    const selectedUserId = useSelector((s) => s.chat.selectedUserId);

    const selectedUserIdRef = useRef(null);

    useEffect(() => {
        selectedUserIdRef.current = selectedUserId;
    }, [selectedUserId]);

    useEffect(() => {
        if (!currentUserId) return;

        socket = io(SOCKET_URL, { withCredentials: true });

        socket.on("connect", () => socket.emit("setup", currentUserId));
        socket.on("getOnlineUsers", (list) => dispatch(setOnlineUsers(list || [])));
        socket.on("unreadCounts", (counts) => dispatch(setUnreadCounts(counts || {})));

        socket.on("recivemessage", (msg) => {
            const fromMe = String(msg.senderId) === currentUserId;
            const partnerId = fromMe ? String(msg.reciverId) : String(msg.senderId);
            const isChatOpen = selectedUserIdRef.current === partnerId;

            dispatch(
                addMessage({
                    partnerId,
                    message: toUiMessage(msg, currentUserId),
                    fromMe,
                    isChatOpen,
                })
            );

            if (!fromMe && isChatOpen) {
                socket.emit("markSeen", {
                    roomId: msg.roomId || getRoomId(currentUserId, partnerId),
                    senderId: partnerId,
                    reciverId: currentUserId,
                });
            }
        });

        socket.on("getOldMessage", ({ roomId, messages: old }) => {
            const partnerId = getPartnerId(roomId, currentUserId);
            dispatch(
                setChatMessages({
                    partnerId,
                    messages: old.map((m) => toUiMessage(m, currentUserId)),
                })
            );
        });

        socket.on("messageDeleted", ({ messageId, senderId, reciverId, wasUnseen }) => {
            const fromMe = String(senderId) === currentUserId;
            const partnerId = fromMe ? String(reciverId) : String(senderId);

            dispatch(removeMessage({ partnerId, messageId, fromMe, wasUnseen }));
        });

        socket.on("messageError", (e) => console.error(e?.message));

        return () => {
            socket.disconnect();
            socket = null;
        };
    }, [currentUserId, dispatch]);

    useEffect(() => {
        if (!selectedUserId || !currentUserId) return;
        socket?.emit("oldemessage", getRoomId(currentUserId, selectedUserId));
    }, [selectedUserId, currentUserId]);
}
