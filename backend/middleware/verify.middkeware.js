import jwt from 'jsonwebtoken';
import dotenv from 'dotenv';
dotenv.config();

export const verify = async (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;
        

    
        const token = authHeader.split(" ")[1]
     

        const decode = jwt.verify(token, process.env.ACCESSTOKENSECRATE);


        req.userId = decode.id;
        next();
    } catch (error) {
        return res.status(401).json({ message: "Invalid or expired token" });
    }
};
