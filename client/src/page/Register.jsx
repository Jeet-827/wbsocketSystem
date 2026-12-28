import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import {
  IoChatbubbleEllipses,
  IoPersonOutline,
  IoMailOutline,
  IoLockClosedOutline,
  IoEyeOutline,
  IoEyeOffOutline,
  IoCheckmark,
  IoArrowForward,
} from "react-icons/io5";
import { setUser, setAccessToken } from "../store/sclices/userSclice";
import api from "../../services/api";

const Register = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    username: "",
    email: "",
    password: "",
  });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg("");
    setLoading(true);

    try {
      const res = await api.post("/api/v1/auth/signup", formData);
      dispatch(setAccessToken(res.data.accessToken));
      dispatch(setUser(res.data.user));
      navigate("/");
    } catch (error) {
      setErrorMsg(error.response?.data?.message || error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f0f2f5] flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-5xl grid md:grid-cols-2 bg-white rounded-2xl shadow-lg overflow-hidden">
        {/* Left section */}
        <div className="bg-[#e7f8ef] p-10 md:p-12 flex flex-col justify-center">
          <div className="flex items-center gap-3 mb-10">
            <div className="w-12 h-12 rounded-full bg-[#25D366] flex items-center justify-center text-white text-2xl shadow-sm">
              <IoChatbubbleEllipses />
            </div>
            <span className="text-2xl font-bold text-[#075e54]">
              ChatFlow
            </span>
          </div>

          <h1 className="text-4xl font-bold text-[#075e54] leading-tight">
            Your conversations start here.
          </h1>

          <p className="mt-5 text-gray-600 leading-7">
            Create your account and connect with friends, family,
            and your community in one simple place.
          </p>

          <div className="mt-10 space-y-5">
            {[
              "Chat with people anytime",
              "Keep conversations organized",
              "Connect with your community",
            ].map((item) => (
              <div key={item} className="flex items-center gap-3">
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#25D366] text-white">
                  <IoCheckmark className="text-base" />
                </span>
                <span className="text-gray-700">{item}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Register form */}
        <div className="p-8 sm:p-12 flex flex-col justify-center">
          <h2 className="text-3xl font-bold text-gray-800">
            Create account
          </h2>
          <p className="mt-2 mb-6 text-gray-500">
            Join ChatFlow and start a conversation.
          </p>

          {errorMsg && (
            <div className="mb-4 rounded-xl bg-red-50 p-3 text-sm text-red-600 border border-red-200">
              {errorMsg}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block mb-2 text-sm font-medium text-gray-700">
                Username
              </label>
              <div className="relative">
                <IoPersonOutline className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 text-lg" />
                <input
                  type="text"
                  name="username"
                  value={formData.username}
                  onChange={handleChange}
                  placeholder="Choose a username"
                  required
                  className="w-full rounded-xl border border-gray-200 bg-gray-50 pl-11 pr-4 py-3 text-gray-800 outline-none transition focus:border-[#25D366] focus:bg-white focus:ring-2 focus:ring-[#25D366]/20"
                />
              </div>
            </div>

            <div>
              <label className="block mb-2 text-sm font-medium text-gray-700">
                Email address
              </label>
              <div className="relative">
                <IoMailOutline className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 text-lg" />
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="Enter your email"
                  required
                  className="w-full rounded-xl border border-gray-200 bg-gray-50 pl-11 pr-4 py-3 text-gray-800 outline-none transition focus:border-[#25D366] focus:bg-white focus:ring-2 focus:ring-[#25D366]/20"
                />
              </div>
            </div>

            <div>
              <label className="block mb-2 text-sm font-medium text-gray-700">
                Password
              </label>
              <div className="relative">
                <IoLockClosedOutline className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 text-lg" />
                <input
                  type={showPassword ? "text" : "password"}
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="Create a password"
                  required
                  className="w-full rounded-xl border border-gray-200 bg-gray-50 pl-11 pr-11 py-3 text-gray-800 outline-none transition focus:border-[#25D366] focus:bg-white focus:ring-2 focus:ring-[#25D366]/20"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 p-1"
                >
                  {showPassword ? (
                    <IoEyeOffOutline className="text-lg" />
                  ) : (
                    <IoEyeOutline className="text-lg" />
                  )}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl bg-[#25D366] py-3.5 font-semibold text-[#064e3b] transition hover:bg-[#20bd5a] active:scale-[0.99] disabled:opacity-60 flex items-center justify-center gap-2"
            >
              <span>{loading ? "Creating account..." : "Create account"}</span>
              {!loading && <IoArrowForward className="text-lg" />}
            </button>
          </form>

          <p className="mt-7 text-center text-sm text-gray-500">
            Already have an account?{" "}
            <Link
              to="/login"
              className="font-semibold text-[#128C7E] hover:underline"
            >
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Register;
