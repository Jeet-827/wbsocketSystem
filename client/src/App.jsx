import { useEffect, useState } from "react";
import { Route, Routes } from "react-router-dom";
import { useDispatch } from "react-redux";
import { getUserData, GetRefreshToken } from "../services/userService";
import Register from "./page/Register";
import Login from "./page/Login";
import Home from "./page/Home";
import AddFriends from "./page/AddFriends";
import Profile from "./page/Profile";
import ProtectedRoute from "./components/ProtectedRoute";

const App = () => {
  const dispatch = useDispatch();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    dispatch(getUserData()).finally(() => setLoading(false));

    const userInterval = setInterval(() => {
      dispatch(getUserData());
    }, 6 * 60 * 1000);

    const refreshInterval = setInterval(() => {
      dispatch(GetRefreshToken());
    }, (7 * 60 - 5) * 60 * 1000);

    return () => {
      clearInterval(userInterval);
      clearInterval(refreshInterval);
    };
  }, [dispatch]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 text-gray-600">
        Loading...
      </div>
    );
  }

  return (
    <Routes>
      <Route path="/" element={<ProtectedRoute><Home /></ProtectedRoute>} />
      <Route path="/register" element={<Register />} />
      <Route path="/login" element={<Login />} />
      <Route path="/addfriend" element={<ProtectedRoute><AddFriends /></ProtectedRoute>} />
      <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
    </Routes>
  );
};

export default App;
