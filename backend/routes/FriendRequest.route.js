import { acceptFriendRequest, AddtoFriend, rejectFriendRequest, removeFriend } from "../controller/AddFriend.controller.js";
import { Router } from "express";
import { verify } from "../middleware/verify.middkeware.js";

const FriendRoute = Router();

FriendRoute.post('/sendreq', verify, AddtoFriend);
FriendRoute.post('/acceptreq', verify, acceptFriendRequest);
FriendRoute.post('/rejectreq', verify, rejectFriendRequest);
FriendRoute.post('/removefriend', verify, removeFriend);

export default FriendRoute;
