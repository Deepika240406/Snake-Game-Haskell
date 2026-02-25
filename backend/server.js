const WebSocket = require("ws");

const server = new WebSocket.Server({ port: 8080 });

server.on("connection", (ws) => {
    console.log("Player connected!");

    ws.on("message", (message) => {
        console.log("Received:", message);
        ws.send("Message received: " + message);
    });

    ws.on("close", () => {
        console.log("Player disconnected.");
    });
});

console.log("WebSocket server running on ws://localhost:8080");
