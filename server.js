const WebSocket = require('ws');

const wss = new WebSocket.Server({ port: 8080 });

let players = {};

wss.on('connection', ws => {
    const id = Date.now();
    players[id] = { x: Math.random()*500, y: Math.random()*500, tail: [] };
    ws.send(JSON.stringify({ type: 'init', id }));

    ws.on('message', message => {
        const data = JSON.parse(message);
        if (data.type === 'move') {
            players[id].x = data.x;
            players[id].y = data.y;
            players[id].tail = data.tail;
        }
    });

    ws.on('close', () => { delete players[id]; });

    // Broadcast positions
    setInterval(() => {
        const snapshot = JSON.stringify({ type: 'update', players });
        wss.clients.forEach(client => {
            if (client.readyState === WebSocket.OPEN) client.send(snapshot);
        });
    }, 50);
});

console.log("Snake.io server running on ws://localhost:8080");
