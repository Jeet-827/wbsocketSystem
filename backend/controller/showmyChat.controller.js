import userModel from "../model/user.model.js";

// Fetch current user's friends, sent requests, and received requests
export const getMyFriend = async (req, res) => {
    try {
        const id = req.userId;

        const user = await userModel.findById(id)
            .populate("friends", "username email profile bio")
            .populate("sentRequests", "username email profile bio")
            .populate("receivedRequests", "username email profile bio")
            .select("-password")
 
        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }

        return res.status(200).json({
            message: "Friends fetched successfully",
            friends: user.friends || [],
            sentRequests: user.sentRequests || [],
            receivedRequests: user.receivedRequests || []
        });
    } catch (error) {
        return res.status(500).json({ message: error.message });
    }
};
