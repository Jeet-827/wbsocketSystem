import { Router } from "express";
import { newAccessToken,newRefreshToken } from "../controller/GenrateToken.controller.js";

const TokenRouter = Router()

TokenRouter.post('/refresh-token', newRefreshToken);
TokenRouter.post('/access-token', newAccessToken);

export default TokenRouter
