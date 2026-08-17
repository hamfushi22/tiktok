const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const { WebcastPushConnection } = require('tiktok-live-connector');

const app = express();
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: "*" } });

app.get('/', (req, res) => res.send('Server TikTok Relay Aktif!'));

let tiktokConnection = null;

// Endpoint untuk menghubungkan ke username TikTok secara dinamis via URL
app.get('/connect/:username', (req, res) => {
    const username = req.params.username;
    if (tiktokConnection) {
        tiktokConnection.disconnect();
    }

    tiktokConnection = new WebcastPushConnection(username);
    tiktokConnection.connect()
        .then(state => {
            res.json({ status: 'connected', roomId: state.roomId });
        })
        .catch(err => {
            res.status(500).json({ status: 'error', message: err.toString() });
        });

    tiktokConnection.on('chat', data => {
        io.emit('tiktok-comment', {
            nickname: data.nickname,
            comment: data.comment,
            profilePictureUrl: data.profilePictureUrl
        });
    });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => console.log(`Server running on port ${PORT}`));
