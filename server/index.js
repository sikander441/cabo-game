const express = require('express');
const http = require('http');
const { Server } = require("socket.io");
const cors = require('cors');

const app = express();
app.use(cors());

const server = http.createServer(app);
const io = new Server(server, {
    cors: {
        origin: "*", // Allow all for dev
        methods: ["GET", "POST"]
    }
});

const PORT = 3000;

const socketHandler = require('./socket/socketHandler');

io.on('connection', (socket) => {
    console.log('a user connected', socket.id);
    socketHandler(io, socket);

    socket.on('disconnect', () => {
        console.log('user disconnected', socket.id);
    });
});

server.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});
