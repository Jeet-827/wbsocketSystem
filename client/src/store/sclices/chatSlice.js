import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  onlineUsers: [],
  messages: {},
  unreadCounts: {},
  selectedUserId: null,
  mobileChatOpen: false,
  search: "",
};

const chatSlice = createSlice({
  name: "chat",
  initialState,
  reducers: {
    setOnlineUsers: (state, action) => {
      state.onlineUsers = action.payload || [];
    },
    setUnreadCounts: (state, action) => {
      state.unreadCounts = action.payload || {};
    },
    setChatMessages: (state, action) => {
      const { partnerId, messages } = action.payload;
      state.messages[partnerId] = messages;
    },
    addMessage: (state, action) => {
      const { partnerId, message, fromMe, isChatOpen } = action.payload;
      const list = state.messages[partnerId] || [];
      if (list.some((m) => m.id === message.id)) return;
      state.messages[partnerId] = [...list, message];
      if (!fromMe && !isChatOpen) {
        state.unreadCounts[partnerId] = (state.unreadCounts[partnerId] || 0) + 1;
      }
    },
    removeMessage: (state, action) => {
      const { partnerId, messageId, fromMe, wasUnseen } = action.payload;
      state.messages[partnerId] = (state.messages[partnerId] || []).filter(
        (m) => String(m.id) !== String(messageId)
      );
      if (!fromMe && wasUnseen) {
        state.unreadCounts[partnerId] = Math.max(0, (state.unreadCounts[partnerId] || 0) - 1);
      }
    },
    selectChat: (state, action) => {
      const id = action.payload;
      state.selectedUserId = id;
      state.mobileChatOpen = true;
      state.unreadCounts[id] = 0;
    },
    closeChat: (state) => {
      state.selectedUserId = null;
      state.mobileChatOpen = false;
    },
    setSearch: (state, action) => {
      state.search = action.payload;
    },
    resetChatState: () => initialState,
  },
});

export const {
  setOnlineUsers,
  setUnreadCounts,
  setChatMessages,
  addMessage,
  removeMessage,
  selectChat,
  closeChat,
  setSearch,
  resetChatState,
} = chatSlice.actions;

export default chatSlice.reducer;
