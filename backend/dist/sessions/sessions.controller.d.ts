import { Model } from 'mongoose';
import { Session } from './session.schema';
import { Activity } from './activity.schema';
export declare class SessionsController {
    private sessionModel;
    private activityModel;
    constructor(sessionModel: Model<Session>, activityModel: Model<Activity>);
    findAll(): Promise<(import("mongoose").Document<unknown, {}, Session, {}, import("mongoose").DefaultSchemaOptions> & Session & Required<{
        _id: import("mongoose").Types.ObjectId;
    }> & {
        __v: number;
    } & {
        id: string;
    })[]>;
    findOne(sessionId: string): Promise<import("mongoose").Document<unknown, {}, Session, {}, import("mongoose").DefaultSchemaOptions> & Session & Required<{
        _id: import("mongoose").Types.ObjectId;
    }> & {
        __v: number;
    } & {
        id: string;
    }>;
    findActivities(sessionId: string): Promise<(import("mongoose").Document<unknown, {}, Activity, {}, import("mongoose").DefaultSchemaOptions> & Activity & Required<{
        _id: import("mongoose").Types.ObjectId;
    }> & {
        __v: number;
    } & {
        id: string;
    })[]>;
    remove(sessionId: string): Promise<import("mongodb").DeleteResult>;
}
