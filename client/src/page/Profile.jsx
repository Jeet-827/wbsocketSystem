import { useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Camera, LogOut, Save, Users, X } from "lucide-react";
import { logoutUser, updateProfile } from "../../services/userService";
import { DEFAULT_PROFILE, readFileAsDataURL } from "../components/chat/chatUtils";

export default function Profile() {
    const dispatch = useDispatch();
    const navigate = useNavigate();

    const user = useSelector((s) => s.userData?.user);
    const friends = useSelector((s) => s.userData?.friends || []);

    const [username, setUsername] = useState(user?.username || "");
    const [bio, setBio] = useState(user?.bio || "Hey there! I am using ChatFlow.");
    const [selectedImage, setSelectedImage] = useState(null);
    const [preview, setPreview] = useState(user?.profile || DEFAULT_PROFILE);
    const [saving, setSaving] = useState(false);
    const [notice, setNotice] = useState(null);

    const fileInputRef = useRef(null);

    const handleImageChange = async (e) => {
        const file = e.target.files?.[0];
        if (!file) return;
        const dataUrl = await readFileAsDataURL(file);
        setSelectedImage({ fileData: dataUrl, fileName: file.name });
        setPreview(dataUrl);
        e.target.value = "";
    };

    const handleSave = async (e) => {
        e.preventDefault();
        setSaving(true);
        setNotice(null);

        try {
            const payload = { username, bio };
            if (selectedImage) {
                payload.profileData = selectedImage.fileData;
                payload.fileName = selectedImage.fileName;
            }
            const data = await dispatch(updateProfile(payload));
            setSelectedImage(null);
            setNotice({ type: "success", text: data.message });
        } catch (err) {
            setNotice({
                type: "error",
                text: err.response?.data?.message || "Failed to update profile",
            });
        } finally {
            setSaving(false);
        }
    };

    const handleLogout = async () => {
        await dispatch(logoutUser());
        navigate("/login");
    };

    return (
        <div className="min-h-dvh bg-stone-100 text-stone-900 antialiased">
            <header className="sticky top-0 z-20 border-b border-stone-200/70 bg-stone-100/80 backdrop-blur-md">
                <div className="mx-auto flex max-w-xl items-center gap-3 px-4 py-3 sm:px-6">
                    <button
                        type="button"
                        onClick={() => navigate("/")}
                        aria-label="Go back"
                        className="rounded-full p-2 text-stone-600 transition hover:bg-stone-200"
                    >
                        <ArrowLeft size={20} />
                    </button>
                    <h1 className="text-lg font-semibold tracking-tight">My Profile</h1>
                    <button
                        type="button"
                        onClick={handleLogout}
                        className="ml-auto inline-flex items-center gap-1.5 rounded-full border border-red-200 bg-white px-3.5 py-1.5 text-sm font-medium text-red-600 transition hover:bg-red-50"
                    >
                        <LogOut size={15} />
                        Logout
                    </button>
                </div>
            </header>

            <main className="mx-auto max-w-xl px-4 pb-16 pt-6 sm:px-6">
                {notice && (
                    <div
                        className={`mb-5 flex items-center justify-between gap-3 rounded-xl border px-4 py-2.5 text-sm ${
                            notice.type === "error"
                                ? "border-red-200 bg-red-50 text-red-700"
                                : "border-emerald-200 bg-emerald-50 text-emerald-800"
                        }`}
                    >
                        <span>{notice.text}</span>
                        <button type="button" onClick={() => setNotice(null)} aria-label="Dismiss message">
                            <X size={16} />
                        </button>
                    </div>
                )}

                <form
                    onSubmit={handleSave}
                    className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-stone-200 sm:p-8"
                >
                    <div className="flex flex-col items-center">
                        <div className="relative">
                            <img
                                src={preview}
                                alt={username}
                                className="h-28 w-28 rounded-full border-4 border-emerald-50 bg-stone-100 object-cover"
                            />
                            <button
                                type="button"
                                onClick={() => fileInputRef.current?.click()}
                                aria-label="Change profile picture"
                                className="absolute bottom-0 right-0 flex h-9 w-9 items-center justify-center rounded-full bg-emerald-600 text-white shadow-md transition hover:bg-emerald-700"
                            >
                                <Camera size={17} />
                            </button>
                            <input
                                ref={fileInputRef}
                                type="file"
                                accept="image/*"
                                className="hidden"
                                onChange={handleImageChange}
                            />
                        </div>

                        <p className="mt-3 text-sm text-stone-500">{user?.email}</p>

                        <button
                            type="button"
                            onClick={() => navigate("/addfriend")}
                            className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3.5 py-1 text-xs font-medium text-emerald-800 transition hover:bg-emerald-100"
                        >
                            <Users size={14} />
                            {friends.length} {friends.length === 1 ? "friend" : "friends"}
                        </button>
                    </div>

                    <div className="mt-8 space-y-5">
                        <div>
                            <label className="mb-2 block text-sm font-medium text-stone-700">
                                Username
                            </label>
                            <input
                                type="text"
                                value={username}
                                onChange={(e) => setUsername(e.target.value)}
                                placeholder="Your username"
                                required
                                className="w-full rounded-xl border border-stone-200 bg-stone-50 px-4 py-3 text-sm outline-none transition focus:border-emerald-600 focus:bg-white focus:ring-2 focus:ring-emerald-600/20"
                            />
                        </div>

                        <div>
                            <label className="mb-2 block text-sm font-medium text-stone-700">
                                About
                            </label>
                            <textarea
                                rows={3}
                                value={bio}
                                onChange={(e) => setBio(e.target.value)}
                                placeholder="Write something about yourself..."
                                className="w-full resize-none rounded-xl border border-stone-200 bg-stone-50 px-4 py-3 text-sm outline-none transition focus:border-emerald-600 focus:bg-white focus:ring-2 focus:ring-emerald-600/20"
                            />
                        </div>

                        <div>
                            <label className="mb-2 block text-sm font-medium text-stone-700">
                                Email
                            </label>
                            <input
                                type="email"
                                value={user?.email || ""}
                                disabled
                                className="w-full rounded-xl border border-stone-200 bg-stone-100 px-4 py-3 text-sm text-stone-500"
                            />
                        </div>
                    </div>

                    <button
                        type="submit"
                        disabled={saving}
                        className="mt-7 flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 py-3 text-sm font-semibold text-white transition hover:bg-emerald-700 disabled:opacity-60"
                    >
                        <Save size={17} />
                        {saving ? "Saving..." : "Save changes"}
                    </button>
                </form>
            </main>
        </div>
    );
}
