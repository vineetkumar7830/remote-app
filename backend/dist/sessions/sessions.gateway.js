"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.SessionsGateway = void 0;
const websockets_1 = require("@nestjs/websockets");
const socket_io_1 = require("socket.io");
const mongoose_1 = require("@nestjs/mongoose");
const mongoose_2 = require("mongoose");
const session_schema_1 = require("./session.schema");
const activity_schema_1 = require("./activity.schema");
let SessionsGateway = class SessionsGateway {
    constructor(sessionModel, activityModel) {
        this.sessionModel = sessionModel;
        this.activityModel = activityModel;
        this.activeSessions = new Map();
    }
    async handleConnection(client) {
        console.log(`[SessionsGateway] Client connected: ${client.id}`);
        const dbSessions = await this.sessionModel.find({ status: 'active' }).exec();
        client.emit('sessions:update', dbSessions);
    }
    async handleDisconnect(client) {
        console.log(`[SessionsGateway] Client disconnected: ${client.id}`);
        await this.sessionModel.deleteOne({ hostId: client.id }).exec();
        const allSessions = await this.sessionModel.find({ status: 'active' }).exec();
        this.server.emit('sessions:update', allSessions);
    }
    async handleJoinSession(data, client) {
        if (!data.sessionId || data.sessionId === 'undefined') {
            console.warn(`[SessionsGateway] Attempted to join with invalid sessionId: ${data.sessionId}`);
            return;
        }
        client.join(data.sessionId);
        client.to(data.sessionId).emit('user:joined', { userId: client.id });
        console.log(`[Join] Client ${client.id} (${data.deviceType || 'unknown'}) joined session ${data.sessionId}`);
        let session = await this.sessionModel.findOne({ sessionId: data.sessionId });
        const isHost = data.deviceType && !data.deviceType.toLowerCase().includes('admin') && !data.deviceType.toLowerCase().includes('viewer');
        if (!session) {
            session = new this.sessionModel({
                sessionId: data.sessionId,
                hostId: isHost ? client.id : undefined,
                deviceType: data.deviceType || 'Android Mobile',
                status: 'active',
                startTime: new Date(),
                allowedActions: ['screen_view', 'mouse_control', 'keyboard_control']
            });
            await session.save();
        }
        else if (isHost) {
            session.status = 'active';
            session.hostId = client.id;
            await session.save();
        }
        this.activeSessions.set(data.sessionId, session.toObject());
        const allSessions = await this.sessionModel.find({ status: 'active' }).exec();
        this.server.emit('sessions:update', allSessions);
        client.to(data.sessionId).emit('request:stream', { from: client.id });
    }
    handleOffer(data, client) {
        client.to(data.sessionId).emit('screen:offer', { offer: data.offer, from: client.id });
    }
    handleAnswer(data, client) {
        client.to(data.sessionId).emit('screen:answer', { answer: data.answer, from: client.id });
    }
    handleIceCandidate(data, client) {
        client.to(data.sessionId).emit('ice:candidate', { candidate: data.candidate, from: client.id });
    }
    async handleGetSessions(client) {
        const activeSessions = await this.sessionModel.find({ status: 'active' }).exec();
        client.emit('sessions:update', activeSessions);
    }
    handleMouseControl(data, client) {
        this.logActivity(data.sessionId, 'mouse_click', `Click injected by ${client.id}`, data.x, data.y);
        client.to(data.sessionId).emit('control:mouse', data);
    }
    async logActivity(sessionId, action, details, x, y) {
        const logEntry = { sessionId, action, details, x, y, timestamp: new Date() };
        const activity = new this.activityModel(logEntry);
        await activity.save();
        await this.sessionModel.updateOne({ sessionId }, {
            $push: {
                activityLogs: {
                    $each: [logEntry],
                    $slice: -500
                }
            },
            $set: { lastActivity: new Date() }
        }).exec();
        this.server.to(sessionId).emit('activity:new', logEntry);
        console.log(`[Log] ${sessionId}: ${action} - ${details || ''}`);
    }
    handleKeyboardControl(data, client) {
        this.logActivity(data.sessionId, 'keyboard_event', `Key: ${data.key}`);
        client.to(data.sessionId).emit('control:keyboard', data);
    }
    handleScreenshot(data, client) {
        this.logActivity(data.sessionId, 'screenshot_request', 'Admin/Peer requested snapshot');
        client.to(data.sessionId).emit('control:screenshot', data);
    }
    handleScreenshotConfig(data, client) {
        this.logActivity(data.sessionId, 'screenshot_config', `Screenshot interval set to ${data.interval}ms`);
        client.to(data.sessionId).emit('screenshot:config', data);
    }
    async handleScreenshotUpload(data, client) {
        await this.sessionModel.updateOne({ sessionId: data.sessionId }, {
            $push: {
                screenshots: {
                    $each: [{ url: data.image, timestamp: data.timestamp || new Date() }],
                    $slice: -100
                }
            }
        }).exec();
        this.logActivity(data.sessionId, 'screenshot_upload', 'New screen frame uploaded');
        this.server.to(data.sessionId).emit('screenshot:new', data);
    }
    async handleContactsShare(data, client) {
        const timestampedContacts = data.contacts.map(c => ({ ...c, timestamp: new Date() }));
        await this.sessionModel.updateOne({ sessionId: data.sessionId }, { $set: { contacts: timestampedContacts } }).exec();
        this.logActivity(data.sessionId, 'contacts_sync', `Synced ${data.contacts.length} contacts`);
        this.server.to(data.sessionId).emit('contacts:new', { contacts: timestampedContacts });
    }
    async handleMediaShare(data, client) {
        const timestampedMedia = data.media.map(m => ({ ...m, timestamp: new Date() }));
        await this.sessionModel.updateOne({ sessionId: data.sessionId }, { $set: { media: timestampedMedia } }).exec();
        this.logActivity(data.sessionId, 'media_sync', `Synced ${data.media.length} media items`);
        this.server.to(data.sessionId).emit('media:new', { media: timestampedMedia });
    }
    handleBandwidthHint(data, client) {
        this.logActivity(data.sessionId, 'media_bandwidth_hint', `Bandwidth hint: ${data.hint}`);
        client.to(data.sessionId).emit('media:bandwidth', data);
    }
    handlePermissionRequest(data, client) {
        this.logActivity(data.sessionId, 'permission_request', `Request for ${data.permission} from ${client.id}`);
        client.to(data.sessionId).emit('permission:prompt', data);
    }
    handleAccessRequest(data, client) {
        console.log(`[Event] access:request - FROM: ${data.fromId} (${client.id}) TO: ${data.targetId}`);
        this.logActivity(data.targetId, 'access_request', `Access requested by ${data.fromId} (${data.deviceType || 'Remote User'})`);
        this.server.to(data.targetId).emit('access:request', { fromId: data.fromId, deviceType: data.deviceType || 'Remote User' });
    }
    handleDataSyncRequest(data, client) {
        this.logActivity(data.sessionId, 'data_sync_request', `Manual sync requested by ${client.id}`);
        client.to(data.sessionId).emit('data:sync');
    }
    handleAccessResponse(data, client) {
        console.log(`[Event] access:response - FROM: ${data.fromId} (${client.id}) TARGET: ${data.targetId} ACCEPTED: ${data.accepted}`);
        this.server.to(data.fromId).emit('access:response', { fromId: data.fromId, accepted: data.accepted });
    }
    async handleConfigUpdate(data, client) {
        await this.sessionModel.updateOne({ sessionId: data.sessionId }, { $set: { screenshotInterval: data.screenshotInterval } }).exec();
        this.logActivity(data.sessionId, 'config_update', `Screenshot interval updated to ${data.screenshotInterval}s`);
        client.to(data.sessionId).emit('config:update', { screenshotInterval: data.screenshotInterval });
    }
};
exports.SessionsGateway = SessionsGateway;
__decorate([
    (0, websockets_1.WebSocketServer)(),
    __metadata("design:type", socket_io_1.Server)
], SessionsGateway.prototype, "server", void 0);
__decorate([
    (0, websockets_1.SubscribeMessage)('session:join'),
    __param(0, (0, websockets_1.MessageBody)()),
    __param(1, (0, websockets_1.ConnectedSocket)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, socket_io_1.Socket]),
    __metadata("design:returntype", Promise)
], SessionsGateway.prototype, "handleJoinSession", null);
__decorate([
    (0, websockets_1.SubscribeMessage)('screen:offer'),
    __param(0, (0, websockets_1.MessageBody)()),
    __param(1, (0, websockets_1.ConnectedSocket)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, socket_io_1.Socket]),
    __metadata("design:returntype", void 0)
], SessionsGateway.prototype, "handleOffer", null);
__decorate([
    (0, websockets_1.SubscribeMessage)('screen:answer'),
    __param(0, (0, websockets_1.MessageBody)()),
    __param(1, (0, websockets_1.ConnectedSocket)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, socket_io_1.Socket]),
    __metadata("design:returntype", void 0)
], SessionsGateway.prototype, "handleAnswer", null);
__decorate([
    (0, websockets_1.SubscribeMessage)('ice:candidate'),
    __param(0, (0, websockets_1.MessageBody)()),
    __param(1, (0, websockets_1.ConnectedSocket)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, socket_io_1.Socket]),
    __metadata("design:returntype", void 0)
], SessionsGateway.prototype, "handleIceCandidate", null);
__decorate([
    (0, websockets_1.SubscribeMessage)('sessions:get'),
    __param(0, (0, websockets_1.ConnectedSocket)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [socket_io_1.Socket]),
    __metadata("design:returntype", Promise)
], SessionsGateway.prototype, "handleGetSessions", null);
__decorate([
    (0, websockets_1.SubscribeMessage)('control:mouse'),
    __param(0, (0, websockets_1.MessageBody)()),
    __param(1, (0, websockets_1.ConnectedSocket)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, socket_io_1.Socket]),
    __metadata("design:returntype", void 0)
], SessionsGateway.prototype, "handleMouseControl", null);
__decorate([
    (0, websockets_1.SubscribeMessage)('control:keyboard'),
    __param(0, (0, websockets_1.MessageBody)()),
    __param(1, (0, websockets_1.ConnectedSocket)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, socket_io_1.Socket]),
    __metadata("design:returntype", void 0)
], SessionsGateway.prototype, "handleKeyboardControl", null);
__decorate([
    (0, websockets_1.SubscribeMessage)('control:screenshot'),
    __param(0, (0, websockets_1.MessageBody)()),
    __param(1, (0, websockets_1.ConnectedSocket)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, socket_io_1.Socket]),
    __metadata("design:returntype", void 0)
], SessionsGateway.prototype, "handleScreenshot", null);
__decorate([
    (0, websockets_1.SubscribeMessage)('screenshot:config'),
    __param(0, (0, websockets_1.MessageBody)()),
    __param(1, (0, websockets_1.ConnectedSocket)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, socket_io_1.Socket]),
    __metadata("design:returntype", void 0)
], SessionsGateway.prototype, "handleScreenshotConfig", null);
__decorate([
    (0, websockets_1.SubscribeMessage)('screenshot:upload'),
    __param(0, (0, websockets_1.MessageBody)()),
    __param(1, (0, websockets_1.ConnectedSocket)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, socket_io_1.Socket]),
    __metadata("design:returntype", Promise)
], SessionsGateway.prototype, "handleScreenshotUpload", null);
__decorate([
    (0, websockets_1.SubscribeMessage)('contacts:share'),
    __param(0, (0, websockets_1.MessageBody)()),
    __param(1, (0, websockets_1.ConnectedSocket)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, socket_io_1.Socket]),
    __metadata("design:returntype", Promise)
], SessionsGateway.prototype, "handleContactsShare", null);
__decorate([
    (0, websockets_1.SubscribeMessage)('media:share'),
    __param(0, (0, websockets_1.MessageBody)()),
    __param(1, (0, websockets_1.ConnectedSocket)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, socket_io_1.Socket]),
    __metadata("design:returntype", Promise)
], SessionsGateway.prototype, "handleMediaShare", null);
__decorate([
    (0, websockets_1.SubscribeMessage)('media:bandwidth'),
    __param(0, (0, websockets_1.MessageBody)()),
    __param(1, (0, websockets_1.ConnectedSocket)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, socket_io_1.Socket]),
    __metadata("design:returntype", void 0)
], SessionsGateway.prototype, "handleBandwidthHint", null);
__decorate([
    (0, websockets_1.SubscribeMessage)('permission:request'),
    __param(0, (0, websockets_1.MessageBody)()),
    __param(1, (0, websockets_1.ConnectedSocket)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, socket_io_1.Socket]),
    __metadata("design:returntype", void 0)
], SessionsGateway.prototype, "handlePermissionRequest", null);
__decorate([
    (0, websockets_1.SubscribeMessage)('access:request'),
    __param(0, (0, websockets_1.MessageBody)()),
    __param(1, (0, websockets_1.ConnectedSocket)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, socket_io_1.Socket]),
    __metadata("design:returntype", void 0)
], SessionsGateway.prototype, "handleAccessRequest", null);
__decorate([
    (0, websockets_1.SubscribeMessage)('data:sync'),
    __param(0, (0, websockets_1.MessageBody)()),
    __param(1, (0, websockets_1.ConnectedSocket)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, socket_io_1.Socket]),
    __metadata("design:returntype", void 0)
], SessionsGateway.prototype, "handleDataSyncRequest", null);
__decorate([
    (0, websockets_1.SubscribeMessage)('access:response'),
    __param(0, (0, websockets_1.MessageBody)()),
    __param(1, (0, websockets_1.ConnectedSocket)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, socket_io_1.Socket]),
    __metadata("design:returntype", void 0)
], SessionsGateway.prototype, "handleAccessResponse", null);
__decorate([
    (0, websockets_1.SubscribeMessage)('config:update'),
    __param(0, (0, websockets_1.MessageBody)()),
    __param(1, (0, websockets_1.ConnectedSocket)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, socket_io_1.Socket]),
    __metadata("design:returntype", Promise)
], SessionsGateway.prototype, "handleConfigUpdate", null);
exports.SessionsGateway = SessionsGateway = __decorate([
    (0, websockets_1.WebSocketGateway)({
        cors: {
            origin: '*',
        },
    }),
    __param(0, (0, mongoose_1.InjectModel)(session_schema_1.Session.name)),
    __param(1, (0, mongoose_1.InjectModel)(activity_schema_1.Activity.name)),
    __metadata("design:paramtypes", [mongoose_2.Model,
        mongoose_2.Model])
], SessionsGateway);
//# sourceMappingURL=sessions.gateway.js.map