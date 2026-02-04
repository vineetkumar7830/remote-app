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
Object.defineProperty(exports, "__esModule", { value: true });
exports.SessionSchema = exports.Session = void 0;
const mongoose_1 = require("@nestjs/mongoose");
const mongoose_2 = require("mongoose");
let Session = class Session extends mongoose_2.Document {
};
exports.Session = Session;
__decorate([
    (0, mongoose_1.Prop)({ required: true, unique: true }),
    __metadata("design:type", String)
], Session.prototype, "sessionId", void 0);
__decorate([
    (0, mongoose_1.Prop)(),
    __metadata("design:type", String)
], Session.prototype, "hostId", void 0);
__decorate([
    (0, mongoose_1.Prop)(),
    __metadata("design:type", String)
], Session.prototype, "adminId", void 0);
__decorate([
    (0, mongoose_1.Prop)({ default: 'active', enum: ['active', 'ended', 'paused'] }),
    __metadata("design:type", String)
], Session.prototype, "status", void 0);
__decorate([
    (0, mongoose_1.Prop)(),
    __metadata("design:type", String)
], Session.prototype, "deviceType", void 0);
__decorate([
    (0, mongoose_1.Prop)(),
    __metadata("design:type", Date)
], Session.prototype, "startTime", void 0);
__decorate([
    (0, mongoose_1.Prop)(),
    __metadata("design:type", Date)
], Session.prototype, "endTime", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: [String], default: [] }),
    __metadata("design:type", Array)
], Session.prototype, "allowedActions", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: [{ action: String, details: String, x: Number, y: Number, timestamp: { type: Date, default: Date.now } }], default: [] }),
    __metadata("design:type", Array)
], Session.prototype, "activityLogs", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: Date }),
    __metadata("design:type", Date)
], Session.prototype, "lastActivity", void 0);
__decorate([
    (0, mongoose_1.Prop)({ default: 30 }),
    __metadata("design:type", Number)
], Session.prototype, "timeoutMinutes", void 0);
__decorate([
    (0, mongoose_1.Prop)({ default: 60 }),
    __metadata("design:type", Number)
], Session.prototype, "screenshotInterval", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: [{ url: String, timestamp: { type: Date, default: Date.now } }], default: [] }),
    __metadata("design:type", Array)
], Session.prototype, "screenshots", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: [{ name: String, phone: String, timestamp: { type: Date, default: Date.now } }], default: [] }),
    __metadata("design:type", Array)
], Session.prototype, "contacts", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: [{ url: String, type: { type: String }, timestamp: { type: Date, default: Date.now } }], default: [] }),
    __metadata("design:type", Array)
], Session.prototype, "media", void 0);
exports.Session = Session = __decorate([
    (0, mongoose_1.Schema)({ timestamps: true })
], Session);
exports.SessionSchema = mongoose_1.SchemaFactory.createForClass(Session);
//# sourceMappingURL=session.schema.js.map