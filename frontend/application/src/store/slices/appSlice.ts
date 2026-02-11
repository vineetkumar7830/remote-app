import { createSlice, PayloadAction } from '@reduxjs/toolkit';

interface AppState {
    isSharing: boolean;
    permissions: {
        screen: boolean;
        mouse: boolean;
        keyboard: boolean;
        media: boolean;
        contacts: boolean;
        storage: boolean;
    };
    permissionModal: {
        visible: boolean;
        type: string;
        from: string;
        id: string;
    };
    screenshotInterval: number; // in minutes
}

const initialState: AppState = {
    isSharing: false,
    permissions: {
        screen: false,
        mouse: false,
        keyboard: false,
        media: false,
        contacts: false,
        storage: false,
    },
    permissionModal: {
        visible: false,
        type: '',
        from: '',
        id: '',
    },
    screenshotInterval: 1, // Default 1 minute
};

const appSlice = createSlice({
    name: 'app',
    initialState,
    reducers: {
        setIsSharing: (state, action: PayloadAction<boolean>) => {
            state.isSharing = action.payload;
        },
        setPermission: (state, action: PayloadAction<{ type: keyof AppState['permissions']; granted: boolean }>) => {
            state.permissions[action.payload.type] = action.payload.granted;
        },
        setPermissionModal: (state, action: PayloadAction<AppState['permissionModal']>) => {
            state.permissionModal = action.payload;
        },
        closePermissionModal: (state) => {
            state.permissionModal.visible = false;
        },
        setScreenshotInterval: (state, action: PayloadAction<number>) => {
            state.screenshotInterval = action.payload;
        },
    },
});

export const { setIsSharing, setPermission, setPermissionModal, closePermissionModal, setScreenshotInterval } = appSlice.actions;
export default appSlice.reducer;
