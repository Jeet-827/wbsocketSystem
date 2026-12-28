import userModel from "../model/user.model.js";
import imagekit from "../config/imagekit.config.js";

export const updateProfile = async (req, res) => {
    try {
        const user = await userModel.findById(req.userId).select("-password");
        const { username, bio, profileData, fileName } = req.body;

        if (username !== undefined) user.username = username.trim();
        if (bio !== undefined) user.bio = bio.trim();

        if (profileData && fileName) {
            const uploaded = await imagekit.upload({
                file: Buffer.from(profileData.split(",").pop(), "base64"),
                fileName,
                folder: "profile",
            });
            user.profile = uploaded.url;
        }

        await user.save();

        res.status(200).json({
            message: "Profile updated successfully",
            user: {
                _id: user._id,
                username: user.username,
                email: user.email,
                profile: user.profile,
                bio: user.bio,
            },
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
