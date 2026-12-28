import jwt from 'jsonwebtoken';
import userModel from '../model/user.model.js';

export const newAccessToken = async (req, res) => {
    try {
        const token = req.cookies.refreshtoken;

        if (!token) {
            return res.status(401).json({ message: "No refresh token provided" });
        }

        const decode = jwt.verify(token, process.env.REFRESHTOKENSECRATE);
        const user = await userModel.findById(decode.id).select("-password");

        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }

        const accessToken = jwt.sign(
            { id: user._id },
            process.env.ACCESSTOKENSECRATE,
            { expiresIn: "7m" }
        );

        return res.status(200).json({
            message: "New access token generated successfully",
            accessToken,
            user: {
                id: user._id,
                _id: user._id,
                username: user.username,
                email: user.email,
                profile: user.profile,
                bio: user.bio,
            }
        });
    } catch (error) {
        return res.status(401).json({ message: "Invalid or expired refresh token" });
    }
};


export const newRefreshToken = async (req, res) => {
    try {
        const token = req.cookies.refreshtoken;

        if (!token) {
            return res.status(401).json({ message: "No refresh token provided" });
        }

        const decode = jwt.verify(token, process.env.REFRESHTOKENSECRATE);
        const user = await userModel.findById(decode.id).select("-password");

        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }

        const refreshToken = jwt.sign(
            { id: user._id },
            process.env.REFRESHTOKENSECRATE,
            { expiresIn: "7d" }
        );

        res.cookie("refreshtoken", refreshToken, {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "lax",
            maxAge: 7 * 24 * 60 * 60 * 1000,
        });

        return res.status(200).json({
            message: "New refresh token generated successfully",
            user: {
                id: user._id,
                _id: user._id,
                username: user.username,
                email: user.email,
                profile: user.profile,
                bio: user.bio,
            }
        });
    } catch (error) {
        return res.status(401).json({ message: "Invalid or expired refresh token" });
    }
};
