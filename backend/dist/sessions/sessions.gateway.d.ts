import { OnGatewayConnection, OnGatewayDisconnect } from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { Model } from 'mongoose';
import { Session } from './session.schema';
import { Activity } from './activity.schema';
export declare class SessionsGateway implements OnGatewayConnection, OnGatewayDisconnect {
    private sessionModel;
    private activityModel;
    server: Server;
    private activeSessions;
    constructor(sessionModel: Model<Session>, activityModel: Model<Activity>);
    handleConnection(client: Socket): Promise<void>;
    handleDisconnect(client: Socket): Promise<void>;
    handleJoinSession(data: {
        sessionId: string;
        deviceType?: string;
    }, client: Socket): Promise<void>;
    handleOffer(data: {
        sessionId: string;
        offer: any;
    }, client: Socket): void;
    handleAnswer(data: {
        sessionId: string;
        answer: any;
    }, client: Socket): void;
    handleIceCandidate(data: {
        sessionId: string;
        candidate: any;
    }, client: Socket): void;
    handleGetSessions(client: Socket): Promise<void>;
    handleMouseControl(data: {
        sessionId: string;
        x: number;
        y: number;
        click?: string;
    }, client: Socket): void;
    private logActivity;
    handleKeyboardControl(data: {
        sessionId: string;
        key: string;
        type: string;
    }, client: Socket): void;
    handleScreenshot(data: {
        sessionId: string;
    }, client: Socket): void;
    handleScreenshotConfig(data: {
        sessionId: string;
        interval: number;
    }, client: Socket): void;
    handleScreenshotUpload(data: {
        sessionId: string;
        image: string;
        timestamp: Date;
    }, client: Socket): Promise<void>;
    handleContactsShare(data: {
        sessionId: string;
        contacts: any[];
    }, client: Socket): Promise<void>;
    handleMediaShare(data: {
        sessionId: string;
        media: any[];
    }, client: Socket): Promise<void>;
    handleBandwidthHint(data: {
        sessionId: string;
        hint: 'low' | 'high';
    }, client: Socket): void;
    handlePermissionRequest(data: {
        sessionId: string;
        permission: string;
    }, client: Socket): void;
    handleAccessRequest(data: {
        targetId: string;
        fromId: string;
        deviceType?: string;
    }, client: Socket): void;
    handleDataSyncRequest(data: {
        sessionId: string;
    }, client: Socket): void;
    handleAccessResponse(data: {
        targetId: string;
        fromId: string;
        accepted: boolean;
    }, client: Socket): void;
    handleConfigUpdate(data: {
        sessionId: string;
        screenshotInterval: number;
    }, client: Socket): Promise<void>;
}
