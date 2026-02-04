const { io } = require("socket.io-client");

const SOCKET_URL = "http://localhost:3000";
const MOCK_ID = "987654321";

const socket = io(SOCKET_URL);

socket.on("connect", () => {
    console.log("✅ Mock Device connected with ID:", MOCK_ID);
    socket.emit("session:join", {
        sessionId: MOCK_ID,
        deviceType: "Virtual Node Device"
    });
});

// Auto-accept access requests for testing
socket.on("access:request", (data) => {
    console.log(`🔒 Access requested by ${data.fromId}. auto-accepting...`);
    socket.emit("access:response", { targetId: data.fromId, fromId: MOCK_ID, accepted: true });

    // Immediate screen sync
    socket.emit("screenshot:upload", {
        sessionId: MOCK_ID,
        image: "https://images.unsplash.com/photo-1512941937669-90a1b58e7e9c?w=500&auto=format",
        timestamp: new Date()
    });
});

socket.on("control:mouse", (data) => {
    const actionName = data.type?.toUpperCase() || 'CLICK';
    console.log(`🖱️  Remote Action: [${actionName}] at X:${data.x}, Y:${data.y}`);
});

socket.on("control:screenshot", () => {
    console.log("📸 Admin requested screenshot.");
    socket.emit("screenshot:upload", {
        sessionId: MOCK_ID,
        image: "https://images.unsplash.com/photo-1512941937669-90a1b58e7e9c?w=500&auto=format",
        timestamp: new Date()
    });
});

// Periodically send logs to test monitoring
setInterval(() => {
    console.log("📊 Sending monitoring logs...");
    socket.emit('contacts:share', {
        sessionId: MOCK_ID,
        contacts: [{ name: 'Test Contact', phone: '123-456' }]
    });
    socket.emit('media:share', {
        sessionId: MOCK_ID,
        media: [{ url: 'https://images.unsplash.com/photo-1540553016722-983e48a2cd10?w=500&auto=format', type: 'image' }]
    });
}, 60000);

console.log("🚀 Mock Device Running...");
