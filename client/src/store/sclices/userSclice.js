  import { createSlice } from "@reduxjs/toolkit";

  const initialState = {
    user: null,
    accessToken: "",
    friends: [],
    sentRequests: [],
    receivedRequests: [],
    searchResults: [],
    roomId: "",
    resiverId: "",
  };

  const userSlice = createSlice({
    name: "user",
    initialState,
    reducers: {
      setUser: (state, action) => {
        state.user = action.payload;
      },
      setAccessToken: (state, action) => {
        state.accessToken = action.payload;
      },
      setFriends: (state, action) => {
        state.friends = action.payload || [];
      },
      setSentRequests: (state, action) => {
        state.sentRequests = action.payload || [];
      },
      setReceivedRequests: (state, action) => {
        state.receivedRequests = action.payload || [];
      },
      setSearchResults: (state, action) => {
        state.searchResults = action.payload || [];
      },
      addFriend: (state, action) => {
        state.friends.push(action.payload);
      },
      removeFriend: (state, action) => {
        state.friends = state.friends.filter(
          (f) => (f._id || f.id) !== action.payload
        );
      },
      addSentRequest: (state, action) => {
        state.sentRequests.push(action.payload);
      },
      removeSentRequest: (state, action) => {
        state.sentRequests = state.sentRequests.filter(
          (id) => (id._id || id) !== action.payload
        );
      },
      removeReceivedRequest: (state, action) => {
        state.receivedRequests = state.receivedRequests.filter(
          (r) => (r._id || r.id || r) !== action.payload
        );
      },
      setRoomId: (state, action) => {
        state.roomId = action.payload;
      },
      setResiverId: (state, action) => {
        state.resiverId = action.payload;
      },
      clearChat: (state) => {
        state.roomId = "";
        state.resiverId = "";
      },
      resetUserState: () => initialState,
    },
  });

  export const {
    setUser,
    setAccessToken,
    setFriends,
    setSentRequests,
    setReceivedRequests,
    setSearchResults,
    addFriend,
    removeFriend,
    addSentRequest,
    removeSentRequest,
    removeReceivedRequest,
    setRoomId,
    setResiverId,
    clearChat,
    resetUserState,
  } = userSlice.actions;

  export default userSlice.reducer;