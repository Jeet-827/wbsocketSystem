import {serachUser} from '../controller/Searchuser.controller.js'
import {Router} from 'express'
import { verify } from '../middleware/verify.middkeware.js'
import {getMyFriend} from '../controller/showmyChat.controller.js'
import {updateProfile} from '../controller/Profile.controller.js'
 const searchRoute = Router()

searchRoute.get('/search',verify,serachUser)
searchRoute.get('/getmyfriend',verify,getMyFriend)
searchRoute.put('/update-profile',verify,updateProfile)

export default searchRoute


