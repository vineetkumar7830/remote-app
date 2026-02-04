import { io, Socket } from 'socket.io-client';

import { CONFIG } from '../constants/config';

let socket: Socket | null = null;

const socketService = {
    connect: () => {
        if (!socket) {
            socket = io(CONFIG.SOCKET_URL, {
                transports: ['websocket'],
                autoConnect: true,
            });
        }
        return socket;
    },
    get: () => socket,
    on: (event: string, callback: any) => {
        if (!socket) socketService.connect();
        socket?.on(event, callback);
    },
    emit: (event: string, data: any) => {
        if (!socket) socketService.connect();
        socket?.emit(event, data);
    }
};

export default socketService;
