import { createSlice } from '@reduxjs/toolkit';

const initialState = {
    activeSessions: [],
    selectedSessionId: null,
    screenshotInterval: 1, // Default 1 min
    capturedScreenshots: [], // { sessionId, image, timestamp }
};

const sessionSlice = createSlice({
    name: 'sessions',
    initialState,
    reducers: {
        setSessions: (state, action) => {
            state.activeSessions = action.payload;
        },
        updateSessionStatus: (state, action) => {
            const { id, status } = action.payload;
            const session = state.activeSessions.find(s => s.id === id);
            if (session) {
                session.status = status;
            }
        },
        setSelectedSessionId: (state, action) => {
            state.selectedSessionId = action.payload;
        },
        setScreenshotInterval: (state, action) => {
            state.screenshotInterval = action.payload;
        },
        addScreenshot: (state, action) => {
            state.capturedScreenshots.push(action.payload);
            // Optional: Limit history to last 50
            if (state.capturedScreenshots.length > 50) {
                state.capturedScreenshots.shift();
            }
        },
    },
});

export const { setSessions, updateSessionStatus, setSelectedSessionId, setScreenshotInterval, addScreenshot } = sessionSlice.actions;
export default sessionSlice.reducer;
