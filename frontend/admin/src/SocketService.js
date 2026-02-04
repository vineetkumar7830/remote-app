import { io } from 'socket.io-client';
import { CONFIG } from './shared/constants/config';

class SocketService {
    socket = null;

    constructor() {
        this.socket = io(CONFIG.SOCKET_URL, {
            transports: ['websocket'],
            autoConnect: false,
        });

        this.socket.on('connect', () => {
            console.log('Connected to signaling server');
        });

        this.socket.on('disconnect', () => {
            console.log('Disconnected from signaling server');
        });
    }

    connect(token) {
        if (token) {
            this.socket.auth = { token };
        }
        this.socket.connect();
    }

    emit(event, data) {
        this.socket.emit(event, data);
    }

    joinSession(sessionId) {
        this.socket.emit('session:join', { sessionId });
    }

    sendControl(sessionId, type, data) {
        this.socket.emit(`control:${type}`, { sessionId, ...data });
    }

    on(event, callback) {
        this.socket.on(event, callback);
    }

    off(event) {
        this.socket.off(event);
    }

    disconnect() {
        if (this.socket) {
            this.socket.disconnect();
        }
    }
}

export const socketService = new SocketService();
export default socketService;
