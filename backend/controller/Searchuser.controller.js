import userModel from "../model/user.model.js";

// Search user by username or email
export const serachUser = async (req, res) => {
    try {
        const query = req.query.search;

        if (!query || query.trim() === "") {
            return res.status(200).json({
                message: "No search term provided",
                users: []
            });
        }

        const users = await userModel.find({
            _id: { $ne: req.userId },
            $or: [
                { username: { $regex: query, $options: "i" } },
                { email: { $regex: query, $options: "i" } }
            ]
        })
        .select("-password")
        .limit(20)
        .lean();

        return res.status(200).json({
            message: "Users found",
            users
        });
    } catch (error) {
        return res.status(500).json({ message: error.message });
    }
};
