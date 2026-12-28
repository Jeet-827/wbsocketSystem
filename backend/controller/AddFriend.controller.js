import userModel from "../model/user.model.js";

export const AddtoFriend = async (req, res) => {
    try {
        const senderId = req.userId;
        const receiverId = req.body.receiverId || req.body.reciverId || req.body.reciverIds;

        if (!receiverId) {
            return res.status(400).json({ message: "Receiver ID is required" });
        }

        if (senderId === receiverId) {
            return res.status(400).json({ message: "You cannot send a friend request to yourself" });
        }

        const sender = await userModel.findById(senderId);
        const receiver = await userModel.findById(receiverId);

        if (!sender || !receiver) {
            return res.status(404).json({ message: "User not found" });
        }

        const isAlreadyFriend = sender.friends.some((id) => id.toString() === receiverId);
        if (isAlreadyFriend) {
            return res.status(400).json({ message: "You are already friends" });
        }

        const alreadySent = sender.sentRequests.some((id) => id.toString() === receiverId);
        if (alreadySent) {
            return res.status(400).json({ message: "Friend request already sent" });
        }

        // Add to sent and received arrays
        sender.sentRequests.push(receiverId);
        receiver.receivedRequests.push(senderId);

        await sender.save();
        await receiver.save();

        return res.status(200).json({
            message: "Friend request sent successfully",
            receiverId
        });
    } catch (error) {
        return res.status(500).json({ message: error.message });
    }
};

// Accept a friend request
export const acceptFriendRequest = async (req, res) => {
    try {
        const receiverId = req.userId;
        const senderId = req.body.senderId;

        if (!senderId) {
            return res.status(400).json({ message: "Sender ID is required" });
        }

        const receiver = await userModel.findById(receiverId);
        const sender = await userModel.findById(senderId);

        if (!receiver || !sender) {
            return res.status(404).json({ message: "User not found" });
        }

        // Remove from pending requests
        receiver.receivedRequests = receiver.receivedRequests.filter(
            (id) => id.toString() !== senderId
        );
        sender.sentRequests = sender.sentRequests.filter(
            (id) => id.toString() !== receiverId
        );

        // Add to friends lists
        if (!receiver.friends.some((id) => id.toString() === senderId)) {
            receiver.friends.push(senderId);
        }
        if (!sender.friends.some((id) => id.toString() === receiverId)) {
            sender.friends.push(receiverId);
        }

        await receiver.save();
        await sender.save();

        return res.status(200).json({
            message: "Friend request accepted successfully",
            friendId: senderId
        });
    } catch (error) {
        return res.status(500).json({ message: error.message });
    }
};

// Reject or cancel a friend request
export const rejectFriendRequest = async (req, res) => {
    try {
        const userId = req.userId;
        const targetUserId = req.body.targetUserId || req.body.senderId || req.body.receiverId;

        if (!targetUserId) {
            return res.status(400).json({ message: "Target user ID is required" });
        }

        const user = await userModel.findById(userId);
        const targetUser = await userModel.findById(targetUserId);

        if (!user || !targetUser) {
            return res.status(404).json({ message: "User not found" });
        }

        user.receivedRequests = user.receivedRequests.filter((id) => id.toString() !== targetUserId);
        user.sentRequests = user.sentRequests.filter((id) => id.toString() !== targetUserId);

        targetUser.receivedRequests = targetUser.receivedRequests.filter((id) => id.toString() !== userId);
        targetUser.sentRequests = targetUser.sentRequests.filter((id) => id.toString() !== userId);

        await user.save();
        await targetUser.save();

        return res.status(200).json({
            message: "Friend request removed successfully"
        });
    } catch (error) {
        return res.status(500).json({ message: error.message });
    }
};

// Remove an existing friend
export const removeFriend = async (req, res) => {
    try {
        const userId = req.userId;
        const friendId = req.body.friendId;

        if (!friendId) {
            return res.status(400).json({ message: "Friend ID is required" });
        }

        const user = await userModel.findById(userId);
        const friend = await userModel.findById(friendId);

        if (!user || !friend) {
            return res.status(404).json({ message: "User not found" });
        }

        user.friends = user.friends.filter((id) => id.toString() !== friendId);
        friend.friends = friend.friends.filter((id) => id.toString() !== userId);

        await user.save();
        await friend.save();

        return res.status(200).json({
            message: "Friend removed successfully",
            friendId
        });
    } catch (error) {
        return res.status(500).json({ message: error.message });
    }
};
