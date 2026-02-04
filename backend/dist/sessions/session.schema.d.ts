import { Document, Types } from 'mongoose';
export declare class Session extends Document {
    sessionId: string;
    hostId: string;
    adminId: string;
    status: string;
    deviceType: string;
    startTime: Date;
    endTime: Date;
    allowedActions: string[];
    activityLogs: {
        action: string;
        details?: string;
        x?: number;
        y?: number;
        timestamp: Date;
    }[];
    lastActivity: Date;
    timeoutMinutes: number;
    screenshotInterval: number;
    screenshots: {
        url: string;
        timestamp: Date;
    }[];
    contacts: {
        name: string;
        phone: string;
        timestamp: Date;
    }[];
    media: {
        url: string;
        type: string;
        timestamp: Date;
    }[];
}
export declare const SessionSchema: import("mongoose").Schema<Session, import("mongoose").Model<Session, any, any, any, (Document<unknown, any, Session, any, import("mongoose").DefaultSchemaOptions> & Session & Required<{
    _id: Types.ObjectId;
}> & {
    __v: number;
} & {
    id: string;
}) | (Document<unknown, any, Session, any, import("mongoose").DefaultSchemaOptions> & Session & Required<{
    _id: Types.ObjectId;
}> & {
    __v: number;
}), any, Session>, {}, {}, {}, {}, import("mongoose").DefaultSchemaOptions, Session, Document<unknown, {}, Session, {
    id: string;
}, import("mongoose").ResolveSchemaOptions<import("mongoose").DefaultSchemaOptions>> & Omit<Session & Required<{
    _id: Types.ObjectId;
}> & {
    __v: number;
}, "id"> & {
    id: string;
}, {
    _id?: import("mongoose").SchemaDefinitionProperty<Types.ObjectId, Session, Document<unknown, {}, Session, {
        id: string;
    }, import("mongoose").ResolveSchemaOptions<import("mongoose").DefaultSchemaOptions>> & Omit<Session & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & {
        id: string;
    }>;
    sessionId?: import("mongoose").SchemaDefinitionProperty<string, Session, Document<unknown, {}, Session, {
        id: string;
    }, import("mongoose").ResolveSchemaOptions<import("mongoose").DefaultSchemaOptions>> & Omit<Session & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & {
        id: string;
    }>;
    hostId?: import("mongoose").SchemaDefinitionProperty<string, Session, Document<unknown, {}, Session, {
        id: string;
    }, import("mongoose").ResolveSchemaOptions<import("mongoose").DefaultSchemaOptions>> & Omit<Session & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & {
        id: string;
    }>;
    adminId?: import("mongoose").SchemaDefinitionProperty<string, Session, Document<unknown, {}, Session, {
        id: string;
    }, import("mongoose").ResolveSchemaOptions<import("mongoose").DefaultSchemaOptions>> & Omit<Session & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & {
        id: string;
    }>;
    status?: import("mongoose").SchemaDefinitionProperty<string, Session, Document<unknown, {}, Session, {
        id: string;
    }, import("mongoose").ResolveSchemaOptions<import("mongoose").DefaultSchemaOptions>> & Omit<Session & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & {
        id: string;
    }>;
    deviceType?: import("mongoose").SchemaDefinitionProperty<string, Session, Document<unknown, {}, Session, {
        id: string;
    }, import("mongoose").ResolveSchemaOptions<import("mongoose").DefaultSchemaOptions>> & Omit<Session & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & {
        id: string;
    }>;
    startTime?: import("mongoose").SchemaDefinitionProperty<Date, Session, Document<unknown, {}, Session, {
        id: string;
    }, import("mongoose").ResolveSchemaOptions<import("mongoose").DefaultSchemaOptions>> & Omit<Session & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & {
        id: string;
    }>;
    endTime?: import("mongoose").SchemaDefinitionProperty<Date, Session, Document<unknown, {}, Session, {
        id: string;
    }, import("mongoose").ResolveSchemaOptions<import("mongoose").DefaultSchemaOptions>> & Omit<Session & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & {
        id: string;
    }>;
    allowedActions?: import("mongoose").SchemaDefinitionProperty<string[], Session, Document<unknown, {}, Session, {
        id: string;
    }, import("mongoose").ResolveSchemaOptions<import("mongoose").DefaultSchemaOptions>> & Omit<Session & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & {
        id: string;
    }>;
    activityLogs?: import("mongoose").SchemaDefinitionProperty<{
        action: string;
        details?: string;
        x?: number;
        y?: number;
        timestamp: Date;
    }[], Session, Document<unknown, {}, Session, {
        id: string;
    }, import("mongoose").ResolveSchemaOptions<import("mongoose").DefaultSchemaOptions>> & Omit<Session & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & {
        id: string;
    }>;
    lastActivity?: import("mongoose").SchemaDefinitionProperty<Date, Session, Document<unknown, {}, Session, {
        id: string;
    }, import("mongoose").ResolveSchemaOptions<import("mongoose").DefaultSchemaOptions>> & Omit<Session & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & {
        id: string;
    }>;
    timeoutMinutes?: import("mongoose").SchemaDefinitionProperty<number, Session, Document<unknown, {}, Session, {
        id: string;
    }, import("mongoose").ResolveSchemaOptions<import("mongoose").DefaultSchemaOptions>> & Omit<Session & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & {
        id: string;
    }>;
    screenshotInterval?: import("mongoose").SchemaDefinitionProperty<number, Session, Document<unknown, {}, Session, {
        id: string;
    }, import("mongoose").ResolveSchemaOptions<import("mongoose").DefaultSchemaOptions>> & Omit<Session & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & {
        id: string;
    }>;
    screenshots?: import("mongoose").SchemaDefinitionProperty<{
        url: string;
        timestamp: Date;
    }[], Session, Document<unknown, {}, Session, {
        id: string;
    }, import("mongoose").ResolveSchemaOptions<import("mongoose").DefaultSchemaOptions>> & Omit<Session & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & {
        id: string;
    }>;
    contacts?: import("mongoose").SchemaDefinitionProperty<{
        name: string;
        phone: string;
        timestamp: Date;
    }[], Session, Document<unknown, {}, Session, {
        id: string;
    }, import("mongoose").ResolveSchemaOptions<import("mongoose").DefaultSchemaOptions>> & Omit<Session & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & {
        id: string;
    }>;
    media?: import("mongoose").SchemaDefinitionProperty<{
        url: string;
        type: string;
        timestamp: Date;
    }[], Session, Document<unknown, {}, Session, {
        id: string;
    }, import("mongoose").ResolveSchemaOptions<import("mongoose").DefaultSchemaOptions>> & Omit<Session & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & {
        id: string;
    }>;
}, Session>;
