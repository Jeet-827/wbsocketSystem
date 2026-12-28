import { logout, signin, signup } from "../controller/Auth.controller.js";
import { newAccessToken } from "../controller/GenrateToken.controller.js";
import { Router } from "express";

const AuthRouter = Router();

AuthRouter.post('/signup', signup);
AuthRouter.post('/signin', signin);
AuthRouter.post('/logout', logout);
// AuthRouter.get('/refresh-token', newAccessToken);

export default AuthRouter;
