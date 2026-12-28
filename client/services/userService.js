import api from "./api";
import {
  setUser,
  setAccessToken,
  setFriends,
  setSentRequests,
  setReceivedRequests,
  setSearchResults,
  resetUserState,
} from "../src/store/sclices/userSclice.js";
import { resetChatState } from "../src/store/sclices/chatSlice.js";

export const getUserData = () => async (dispatch) => {
  try {
    const res = await api.post("/api/v1/token/access-token");
    dispatch(setUser(res.data.user));
    dispatch(setAccessToken(res.data.accessToken));
  } catch (error) {
    console.log(error.response?.data?.message || error.message);
  }
};

export const GetRefreshToken = () => async (dispatch) => {
  try {
    const res = await api.post("/api/v1/token/refresh-token");
    dispatch(setUser(res.data.user));
  } catch (error) {
    console.log(error.response?.data?.message || error.message);
  }
};

export const getAllFriend = () => async (dispatch, getState) => {
  try {
    const token = getState().userData.accessToken;
    const res = await api.get("/api/v1/user/getmyfriend", {
      headers: { Authorization: `Bearer ${token}` },
    });
    dispatch(setFriends(res.data.friends || []));
    dispatch(setReceivedRequests(res.data.receivedRequests || []));
    dispatch(setSentRequests(res.data.sentRequests || []));
  } catch (error) {
    console.log(error.response?.data?.message || error.message);
  }
};

export const searchUser = (query) => async (dispatch, getState) => {
  try {
    if (!query || !query.trim()) {
      dispatch(setSearchResults([]));
      return;
    }
    const token = getState().userData.accessToken;
    const res = await api.get(`/api/v1/user/search?search=${encodeURIComponent(query.trim())}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    dispatch(setSearchResults(res.data.users || []));
  } catch (error) {
    console.log(error.response?.data?.message || error.message);
  }
};

export const sendFriendRequest = (receiverId) => async (dispatch, getState) => {
  try {
    const token = getState().userData.accessToken;
    const res = await api.post(
      "/api/v1/friendreq/sendreq",
      { receiverId },
      { headers: { Authorization: `Bearer ${token}` } }
    );
    await dispatch(getAllFriend());
    return res.data;
  } catch (error) {
    console.log(error.response?.data?.message || error.message);
    throw error;
  }
};

export const acceptFriendRequest = (senderId) => async (dispatch, getState) => {
  try {
    const token = getState().userData.accessToken;
    const res = await api.post(
      "/api/v1/friendreq/acceptreq",
      { senderId },
      { headers: { Authorization: `Bearer ${token}` } }
    );
    await dispatch(getAllFriend());
    return res.data;
  } catch (error) {
    console.log(error.response?.data?.message || error.message);
    throw error;
  }
};

export const rejectFriendRequest = (targetUserId) => async (dispatch, getState) => {
  try {
    const token = getState().userData.accessToken;
    const res = await api.post(
      "/api/v1/friendreq/rejectreq",
      { targetUserId },
      { headers: { Authorization: `Bearer ${token}` } }
    );
    await dispatch(getAllFriend());
    return res.data;
  } catch (error) {
    console.log(error.response?.data?.message || error.message);
    throw error;
  }
};

export const removeFriendRequest = (friendId) => async (dispatch, getState) => {
  try {
    const token = getState().userData.accessToken;
    const res = await api.post(
      "/api/v1/friendreq/removefriend",
      { friendId },
      { headers: { Authorization: `Bearer ${token}` } }
    );
    await dispatch(getAllFriend());
    return res.data;
  } catch (error) {
    console.log(error.response?.data?.message || error.message);
    throw error;
  }
};

export const updateProfile = (payload) => async (dispatch, getState) => {
  try {
    const token = getState().userData.accessToken;
    const res = await api.put(
      "/api/v1/user/update-profile",
      payload,
      { headers: { Authorization: `Bearer ${token}` } }
    );
    dispatch(setUser(res.data.user));
    return res.data;
  } catch (error) {
    console.log(error.response?.data?.message || error.message);
    throw error;
  }
};

export const logoutUser = () => async (dispatch) => {
  try {
    await api.post("/api/v1/auth/logout");
  } catch (error) {
    console.log(error.response?.data?.message || error.message);
  } finally {
    dispatch(resetUserState());
    dispatch(resetChatState());
  }
};
