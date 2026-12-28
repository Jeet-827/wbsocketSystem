
import express from 'express'
import { createServer } from 'node:http'
import { Server } from 'socket.io'
import dotenv from 'dotenv'
import cors from 'cors'
import cookieParser from 'cookie-parser'

import { connectRedis } from './config/Redis.config.js'
import { connectDb } from './config/Mongodb.config.js'

import AuthRouter from './routes/Auth.route.js'
import TokenRouter from './routes/Token.route.js'
import searchRoute from './routes/Search.route.js'
import FriendRoute from './routes/FriendRequest.route.js'

import msgModel from './model/Msg.model.js'
import imagekit from './config/imagekit.config.js'
import { verify } from './middleware/verify.middkeware.js'

dotenv.config()

const app = express()
const server = createServer(app)

const io = new Server(server, {
    cors: {
        origin: [
             'http://localhost:5173',
        'http://localhost:5174',
         'https://wbsocket-system.vercel.app'
        ],
        credentials: true
    }
})

// Database connections
connectDb()
connectRedis()

// Middleware
app.use(cors({
    origin: [
        'http://localhost:5173',
        'http://localhost:5174',
         'https://wbsocket-system.vercel.app'
    ],
    credentials: true
}))

app.use(express.json({ limit: '25mb' }))
app.use(express.urlencoded({ extended: true }))
app.use(cookieParser())

// Routes
app.use('/api/v1/auth', AuthRouter)
app.use('/api/v1/token', TokenRouter)
app.use('/api/v1/user', searchRoute)
app.use('/api/v1/friendreq', FriendRoute)

// File Upload
app.post('/api/v1/upload', verify, async (req, res) => {
    try {
        const { fileData, fileName, fileType } = req.body

        const buffer = Buffer.from(
            fileData.split(',').pop(),
            'base64'
        )

        const uploaded = await imagekit.upload({
            file: buffer,
            fileName,
            folder: 'chat-files'
        })

        res.status(200).json({
            fileUrl: uploaded.url,
            fileName,
            fileType
        })

    } catch (error) {
        console.log('Upload Error:', error.message)
        res.status(500).json({ message: 'Upload failed' })
    }
})

// Home Route
app.get('/', (req, res) => {
    res.send(`Server running on ID: ${process.env.ID}`)
})

// Online Users
const onlineUsers = new Map()

io.on('connection', (socket) => {

    let myId

    // User Setup
    socket.on('setup', async (userId) => {
        myId = String(userId)

        socket.join(myId)

        if (!onlineUsers.has(myId)) {
            onlineUsers.set(myId, new Set())
        }

        onlineUsers.get(myId).add(socket.id)

        io.emit('getOnlineUsers', [...onlineUsers.keys()])

        try {
            const unread = await msgModel.aggregate([
                {
                    $match: {
                        reciverId: myId,
                        seen: false
                    }
                },
                {
                    $group: {
                        _id: '$senderId',
                        count: { $sum: 1 }
                    }
                }
            ])

            const counts = {}

            unread.forEach(item => {
                counts[item._id] = item.count
            })

            socket.emit('unreadCounts', counts)

        } catch (error) {
            console.log(error.message)
        }
    })

    // Get Old Messages
    socket.on('oldemessage', async (roomId) => {
        try {
            const messages = await msgModel
                .find({ roomId })
                .sort({ createdAt: 1 })
                .limit(100)
                .lean()

            socket.emit('getOldMessage', {
                roomId,
                messages
            })

        } catch (error) {
            console.log(error.message)
        }
    })

    // Send Message
    socket.on('sendMessage', async (data) => {
        try {
            const {
                roomId,
                senderId,
                reciverId,
                message = '',
                fileUrl = '',
                fileName = '',
                fileType = ''
            } = data

            if (!roomId || (!message.trim() && !fileUrl)) return

            const saved = await msgModel.create({
                roomId,
                senderId,
                reciverId,
                message: message.trim(),
                fileUrl,
                fileName,
                fileType
            })

            io.to(senderId)
                .to(reciverId)
                .emit('recivemessage', saved)

        } catch (error) {
            console.log('Send Message:', error.message)
            socket.emit('messageError', {
                message: 'Failed to send message'
            })
        }
    })

    // Mark Messages Seen
    socket.on('markSeen', async (data) => {
        try {
            const { roomId, senderId, reciverId } = data

            await msgModel.updateMany(
                {
                    roomId,
                    senderId,
                    reciverId,
                    seen: false
                },
                {
                    $set: { seen: true }
                }
            )

        } catch (error) {
            console.log(error.message)
        }
    })

    // Delete Message
    socket.on('deleteMessage', async ({ messageId }) => {
        try {
            const deleted = await msgModel.findOneAndDelete({
                _id: messageId,
                senderId: myId
            })

            if (!deleted) return

            io.to(deleted.senderId)
                .to(deleted.reciverId)
                .emit('messageDeleted', {
                    messageId: String(deleted._id),
                    senderId: deleted.senderId,
                    reciverId: deleted.reciverId,
                    wasUnseen: !deleted.seen
                })

        } catch (error) {
            console.log(error.message)
        }
    })

    // Disconnect
    socket.on('disconnect', () => {
        if (!myId) return

        const sockets = onlineUsers.get(myId)

        sockets?.delete(socket.id)

        if (sockets?.size === 0) {
            onlineUsers.delete(myId)
        }

        io.emit('getOnlineUsers', [...onlineUsers.keys()])
    })

})

// Start Server
const PORT = process.env.PORT || 5000

server.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on port ${PORT}`)
})
