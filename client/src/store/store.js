import { configureStore } from "@reduxjs/toolkit";
import userReduser from "./sclices/userSclice.js";
import chatReducer from "./sclices/chatSlice.js";

export const store = configureStore({
  reducer: {
    userData: userReduser,
    chat: chatReducer,
  },
});
