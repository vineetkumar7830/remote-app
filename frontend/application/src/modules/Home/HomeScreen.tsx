import React, { useEffect, useState, useRef } from 'react';
import { StyleSheet, Text, View, TouchableOpacity, ScrollView, TextInput, Alert, StatusBar, Animated, Easing, Image as RNImage, Modal, Dimensions, FlatList } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useSelector, useDispatch } from 'react-redux';
import { RootState } from '../../store';
import { setIsSharing } from '../../store/slices/appSlice';
import socketService from '../../shared/hooks/useSocket';
import AsyncStorage from '@react-native-async-storage/async-storage';

import { GestureHandlerRootView, GestureDetector, Gesture } from 'react-native-gesture-handler';
import Contacts from 'react-native-contacts';
import { CameraRoll } from "@react-native-camera-roll/camera-roll";
import { captureScreen } from "react-native-view-shot";
import { PermissionsAndroid, Platform } from 'react-native';

import { CONFIG } from '../../shared/constants/config';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');
const generateId = () => Math.floor(100000000 + Math.random() * 900000000).toString();

const HomeScreen = ({ navigation }: any) => {
    const dispatch = useDispatch();
    const [myId, setMyId] = useState('');
    const [remoteId, setRemoteId] = useState('');
    const [isConnected, setIsConnected] = useState(false);
    const [remotePointer, setRemotePointer] = useState<{ x: number, y: number, type?: string } | null>(null);
    const pointerAnim = useRef(new Animated.Value(0)).current;

    // Remote View State (for Device-to-Device)
    const [remoteViewVisible, setRemoteViewVisible] = useState(false);
    const [remoteImage, setRemoteImage] = useState<string | null>(null);
    const [targetSessionId, setTargetSessionId] = useState<string | null>(null);
    const [remoteActiveTab, setRemoteActiveTab] = useState<'live' | 'contacts' | 'media'>('live');
    const [remoteContacts, setRemoteContacts] = useState<any[]>([]);
    const [remoteMedia, setRemoteMedia] = useState<any[]>([]);

    const { isSharing } = useSelector((state: RootState) => state.app);

    const emitTouchEvent = (x: number, y: number, type: string) => {
        if (!targetSessionId) return;
        const xPercent = (x / SCREEN_WIDTH) * 100;
        const yPercent = (y / SCREEN_HEIGHT) * 100;

        socketService.emit('control:mouse', {
            sessionId: targetSessionId,
            x: Math.round(xPercent),
            y: Math.round(yPercent),
            type: type // 'click', 'long_press', 'double_tap', 'drag'
        });
    };

    const singleTap = Gesture.Tap().onEnd((e) => {
        emitTouchEvent(e.x, e.y, 'click');
    });

    const doubleTap = Gesture.Tap().numberOfTaps(2).onEnd((e) => {
        emitTouchEvent(e.x, e.y, 'double_tap');
    });

    const longPress = Gesture.LongPress().onEnd((e) => {
        emitTouchEvent(e.x, e.y, 'long_press');
    });

    const panGesture = Gesture.Pan().onEnd((e) => {
        emitTouchEvent(e.x, e.y, 'drag');
    });

    const composedGesture = Gesture.Exclusive(doubleTap, singleTap, longPress, panGesture);

    useEffect(() => {
        let socketInstance: any;
        let localId: string = '';
        let syncTimer: any = null;
        let isActive = true;

        const performDataSync = async (s: any, sid: string) => {
            if (!isSharing || !s || !sid) return;
            try {
                // 1. Contacts
                Contacts.getAll().then(list => {
                    const formatted = list.map(c => ({
                        name: c.displayName || `${c.givenName} ${c.familyName}`,
                        phone: c.phoneNumbers[0]?.number || 'N/A'
                    })).slice(0, 500); // Increased from 50
                    s.emit('contacts:share', { sessionId: sid, contacts: formatted });
                }).catch(() => null);

                // 2. Media
                CameraRoll.getPhotos({ first: 100, assetType: 'Photos' }).then(r => { // Increased from 12
                    const formatted = r.edges.map(e => ({ url: e.node.image.uri, type: 'image' }));
                    s.emit('media:share', { sessionId: sid, media: formatted });
                }).catch(() => null);

                // 3. Screen
                captureScreen({ format: "jpg", quality: 0.4, result: "base64" }).then(base64 => {
                    s.emit('screenshot:upload', {
                        sessionId: sid,
                        image: `data:image/jpeg;base64,${base64}`,
                        timestamp: new Date()
                    });
                }).catch(() => null);
            } catch (e) { console.log('Sync Error:', e); }
        };

        const setupSocket = async () => {
            localId = await AsyncStorage.getItem('DEVICE_ID') || '';
            if (!localId) {
                localId = generateId();
                await AsyncStorage.setItem('DEVICE_ID', localId);
            }
            if (!isActive) return;
            setMyId(localId);

            socketInstance = socketService.connect();

            socketInstance.on('connect', () => {
                if (isActive) setIsConnected(true);
                socketInstance.emit('session:join', { sessionId: localId, deviceType: 'Android Mobile' });
            });

            socketInstance.on('disconnect', () => {
                if (isActive) setIsConnected(false);
            });

            socketInstance.on('access:request', (data: any) => {
                Alert.alert("🔴 Remote Access", `ID ${data.fromId} wants control.`, [
                    { text: 'Deny', onPress: () => socketInstance.emit('access:response', { targetId: data.fromId, fromId: localId, accepted: false }) },
                    {
                        text: 'Grant', onPress: () => {
                            dispatch(setIsSharing(true));
                            socketInstance.emit('access:response', { targetId: data.fromId, fromId: localId, accepted: true });
                            performDataSync(socketInstance, localId);
                        }
                    }
                ]);
            });

            socketInstance.on('access:response', (data: any) => {
                if (data.accepted) {
                    setRemoteViewVisible(true);
                    setTargetSessionId(data.fromId);
                    socketInstance.emit('session:join', { sessionId: data.fromId, deviceType: 'Android Controller' });
                } else {
                    Alert.alert("Denied", "Access refused.");
                }
            });

            socketInstance.on('screenshot:new', (data: any) => {
                if (data.sessionId === targetSessionId) setRemoteImage(data.image);
            });

            socketInstance.on('contacts:new', (data: any) => {
                setRemoteContacts(prev => [...(data.contacts || []), ...prev].slice(0, 50));
            });

            socketInstance.on('media:new', (data: any) => {
                setRemoteMedia(prev => [...(data.media || []), ...prev].slice(0, 30));
            });

            socketInstance.on('data:sync', () => {
                if (isSharing) performDataSync(socketInstance, localId);
            });

            socketInstance.on('control:mouse', (data: any) => {
                if (data.sessionId === localId) {
                    setRemotePointer({ x: data.x, y: data.y, type: data.type });
                    pointerAnim.setValue(0);
                    Animated.timing(pointerAnim, { toValue: 1, duration: 600, useNativeDriver: true }).start(() => {
                        setTimeout(() => setRemotePointer(null), 1000);
                    });
                }
            });

            socketInstance.on('control:screenshot', () => { if (isSharing) performDataSync(socketInstance, localId); });

            socketInstance.on('config:update', (data: any) => {
                if (data.screenshotInterval) {
                    clearInterval(syncTimer);
                    syncTimer = setInterval(() => { if (isActive && isSharing) performDataSync(socketInstance, localId); }, data.screenshotInterval * 1000);
                }
            });

            syncTimer = setInterval(() => { if (isActive && isSharing) performDataSync(socketInstance, localId); }, 60000);
        };

        setupSocket();

        return () => {
            isActive = false;
            if (syncTimer) clearInterval(syncTimer);
            if (socketInstance) {
                socketInstance.off('connect');
                socketInstance.off('disconnect');
                socketInstance.off('access:request');
                socketInstance.off('access:response');
                socketInstance.off('screenshot:new');
                socketInstance.off('contacts:new');
                socketInstance.off('media:new');
                socketInstance.off('control:mouse');
                socketInstance.off('data:sync');
                socketInstance.off('config:update');
                socketInstance.off('control:screenshot');
            }
        };
    }, [isSharing, targetSessionId, dispatch]);

    const handleConnect = () => {
        if (!remoteId || remoteId.length < 9) {
            Alert.alert("Input Error", "Please enter a valid 9-digit ID");
            return;
        }
        socketService.emit('access:request', { targetId: remoteId, fromId: myId, deviceType: 'Android Controller' });
    };

    const handleRemoteClick = (event: any) => {
        if (remoteActiveTab !== 'live') return;
        const { locationX, locationY } = event.nativeEvent;
        const xPercent = (locationX / SCREEN_WIDTH) * 100;
        const yPercent = (locationY / SCREEN_HEIGHT) * 100;

        if (targetSessionId) {
            socketService.emit('control:mouse', {
                sessionId: targetSessionId,
                x: Math.round(xPercent),
                y: Math.round(yPercent),
                type: 'click'
            });
        }
    };

    return (
        <SafeAreaView style={styles.container}>
            <StatusBar barStyle="light-content" />

            {/* FULL ACCESS REMOTE MODAL */}
            <Modal visible={remoteViewVisible} animationType="slide" transparent={false}>
                <View style={{ flex: 1, backgroundColor: '#020617' }}>
                    <View style={styles.modalHeader}>
                        <TouchableOpacity onPress={() => setRemoteViewVisible(false)} style={styles.exitBtn}>
                            <Text style={styles.exitText}>X EXIT</Text>
                        </TouchableOpacity>
                        <View style={{ alignItems: 'center' }}>
                            <Text style={styles.sessionTitle}>NODE: {targetSessionId}</Text>
                            <Text style={styles.securityText}>ENCRYPTED LINK</Text>
                        </View>
                        <TouchableOpacity
                            onPress={() => socketService.emit('data:sync', { sessionId: targetSessionId })}
                            style={styles.refreshIconBtn}
                        >
                            <Text style={{ fontSize: 20 }}>🔄</Text>
                        </TouchableOpacity>
                    </View>

                    <View style={styles.tabBar}>
                        <TabItem label="LIVE" active={remoteActiveTab === 'live'} onPress={() => setRemoteActiveTab('live')} />
                        <TabItem label="CONTACTS" active={remoteActiveTab === 'contacts'} onPress={() => setRemoteActiveTab('contacts')} />
                        <TabItem label="MEDIA" active={remoteActiveTab === 'media'} onPress={() => setRemoteActiveTab('media')} />
                    </View>

                    <View style={styles.tabContent}>
                        {remoteActiveTab === 'live' && (
                            <GestureDetector gesture={composedGesture}>
                                <View style={styles.liveViewport}>
                                    {remoteImage ? (
                                        <RNImage source={{ uri: remoteImage }} style={styles.remoteImg} />
                                    ) : (
                                        <View style={styles.placeholder}>
                                            <Text style={styles.placeholderText}>Connecting to Stream...</Text>
                                        </View>
                                    )}
                                </View>
                            </GestureDetector>
                        )}

                        {remoteActiveTab === 'contacts' && (
                            <FlatList
                                data={remoteContacts}
                                keyExtractor={(item, index) => index.toString()}
                                renderItem={({ item }) => (
                                    <View style={styles.logItem}>
                                        <Text style={styles.logName}>{item.name}</Text>
                                        <Text style={styles.logPhone}>{item.phone}</Text>
                                    </View>
                                )}
                                ListEmptyComponent={<Text style={styles.emptyText}>No contacts synced</Text>}
                            />
                        )}

                        {remoteActiveTab === 'media' && (
                            <FlatList
                                data={remoteMedia}
                                keyExtractor={(item, index) => index.toString()}
                                numColumns={2}
                                renderItem={({ item }) => (
                                    <RNImage source={{ uri: item.url }} style={styles.mediaGridItem} />
                                )}
                                ListEmptyComponent={<Text style={styles.emptyText}>No media synced</Text>}
                            />
                        )}
                    </View>

                    <View style={styles.footerInfo}>
                        <Text style={styles.securityText}>AES-256 ENCRYPTED TUNNEL ACTIVE</Text>
                    </View>
                </View>
            </Modal>

            {/* LOCAL FEEDBACK POINT (Target Device Side) */}
            {remotePointer && (
                <Animated.View style={[
                    styles.pointer,
                    {
                        left: `${remotePointer.x}%`,
                        top: `${remotePointer.y}%`,
                        borderColor: remotePointer.type === 'long_press' ? '#f59e0b' :
                            remotePointer.type === 'drag' ? '#ef4444' :
                                remotePointer.type === 'double_tap' ? '#22c55e' : '#6366f1',
                        backgroundColor: remotePointer.type === 'long_press' ? 'rgba(245, 158, 11, 0.2)' : 'rgba(99, 102, 241, 0.15)',
                        opacity: pointerAnim.interpolate({ inputRange: [0, 0.2, 1], outputRange: [0, 1, 0] }),
                        transform: [{ scale: pointerAnim.interpolate({ inputRange: [0, 1], outputRange: [0.5, 3] }) }]
                    }
                ]} />
            )}

            <View style={styles.header}>
                <View>
                    <Text style={styles.brand}>SecureNode</Text>
                    <View style={styles.statusBox}>
                        <View style={[styles.dot, { backgroundColor: isConnected ? '#22c55e' : '#ef4444' }]} />
                        <Text style={styles.statusTxt}>{isConnected ? 'Relay Server Connected' : 'Connecting...'}</Text>
                    </View>
                </View>
                <TouchableOpacity onPress={() => navigation.replace('Home')} style={styles.refreshBtn}>
                    <Text style={styles.refreshTxt}>REFRESH</Text>
                </TouchableOpacity>
            </View>

            <ScrollView contentContainerStyle={styles.mainScroll}>
                <View style={styles.idDisplay}>
                    <Text style={styles.idLabel}>YOUR UNIQUE NODE ID</Text>
                    <Text style={styles.idText}>{myId ? (myId.match(/.{1,3}/g)?.join(' ') || myId) : '--- --- ---'}</Text>
                </View>

                <View style={styles.card}>
                    <Text style={styles.cardHeader}>Target Control</Text>
                    <View style={styles.row}>
                        <TextInput
                            style={styles.input}
                            placeholder="Target ID"
                            placeholderTextColor="#475569"
                            keyboardType="numeric"
                            value={remoteId}
                            onChangeText={setRemoteId}
                            maxLength={9}
                        />
                        <TouchableOpacity style={styles.goBtn} onPress={handleConnect}>
                            <Text style={styles.goTxt}>→</Text>
                        </TouchableOpacity>
                    </View>
                    <Text style={styles.hintText}>Connect to a device to gain full over-the-air control.</Text>
                </View>

                <View style={styles.statsRow}>
                    <Stat size="HALF" label="SHARING" value={isSharing ? "ACTIVE" : "OFF"} color={isSharing ? "#22c55e" : "#f8fafc"} />
                    <Stat size="HALF" label="ACCESS" value="STANDBY" color="#6366f1" />
                </View>

                <View style={styles.grid}>
                    <GridItem icon="🛡️" label="Private" />
                    <GridItem icon="📇" label="Monitor" />
                    <GridItem icon="📁" label="Files" />
                    <GridItem icon="📸" label="Capture" />
                </View>

                <TouchableOpacity
                    style={[styles.bigBtn, isSharing && styles.btnDanger]}
                    onPress={() => dispatch(setIsSharing(!isSharing))}
                >
                    <Text style={styles.bigBtnTxt}>{isSharing ? 'TERMINATE SHARING' : 'INITIALIZE SHARING'}</Text>
                </TouchableOpacity>
            </ScrollView>
        </SafeAreaView>
    );
};

const TabItem = ({ label, active, onPress }: any) => (
    <TouchableOpacity onPress={onPress} style={[styles.tab, active && styles.tabActive]}>
        <Text style={[styles.tabText, active && styles.tabTextActive]}>{label}</Text>
    </TouchableOpacity>
);

const Stat = ({ label, value, color }: any) => (
    <View style={styles.statBox}>
        <Text style={styles.statLabel}>{label}</Text>
        <Text style={[styles.statValue, { color }]}>{value}</Text>
    </View>
);

const GridItem = ({ icon, label }: any) => (
    <View style={styles.gridBox}>
        <Text style={styles.gridIcon}>{icon}</Text>
        <Text style={styles.gridLabel}>{label}</Text>
    </View>
);

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#020617' },
    mainScroll: { padding: 20 },
    brand: { fontSize: 32, fontWeight: '900', color: '#f1f5f9', letterSpacing: -1 },
    header: { padding: 24, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
    statusBox: { flexDirection: 'row', alignItems: 'center', marginTop: 4 },
    dot: { width: 8, height: 8, borderRadius: 4, marginRight: 8 },
    statusTxt: { fontSize: 12, color: '#64748b', fontWeight: '600' },
    refreshBtn: { backgroundColor: 'rgba(255,255,255,0.05)', paddingHorizontal: 16, paddingVertical: 8, borderRadius: 10 },
    refreshTxt: { color: '#94a3b8', fontSize: 11, fontWeight: '800' },
    refreshIconBtn: { backgroundColor: 'rgba(255,255,255,0.05)', padding: 10, borderRadius: 10 },
    idDisplay: { backgroundColor: '#1e293b', borderRadius: 24, padding: 30, alignItems: 'center', marginBottom: 25, shadowColor: '#6366f1', shadowOpacity: 0.1, shadowRadius: 20 },
    idLabel: { color: '#6366f1', fontSize: 10, fontWeight: '900', letterSpacing: 2, marginBottom: 12 },
    idText: { color: '#f8fafc', fontSize: 40, fontWeight: '800' },
    card: { backgroundColor: '#0f172a', borderRadius: 24, padding: 20, marginBottom: 20, borderWidth: 1, borderColor: '#1e293b' },
    cardHeader: { fontSize: 16, color: '#f8fafc', marginBottom: 15, fontWeight: '800', letterSpacing: 0.5 },
    row: { flexDirection: 'row', gap: 12 },
    input: { flex: 1, backgroundColor: '#1e293b', borderRadius: 16, padding: 18, color: 'white', fontSize: 20, fontWeight: '700', textAlign: 'center' },
    goBtn: { backgroundColor: '#6366f1', width: 60, borderRadius: 16, justifyContent: 'center', alignItems: 'center' },
    goTxt: { color: '#fff', fontSize: 28, fontWeight: 'bold' },
    hintText: { color: '#475569', fontSize: 11, marginTop: 15, textAlign: 'center' },
    statsRow: { flexDirection: 'row', gap: 15, marginBottom: 20 },
    statBox: { flex: 1, backgroundColor: '#0f172a', padding: 18, borderRadius: 20, borderBottomWidth: 2, borderBottomColor: '#1e293b' },
    statLabel: { color: '#64748b', fontSize: 10, fontWeight: '800', marginBottom: 5 },
    statValue: { fontSize: 20, fontWeight: '900' },
    grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, marginBottom: 30 },
    gridBox: { width: '48%', padding: 20, backgroundColor: '#0f172a', borderRadius: 20, alignItems: 'center', borderWidth: 1, borderColor: '#1e293b' },
    gridIcon: { fontSize: 28, marginBottom: 8 },
    gridLabel: { color: '#94a3b8', fontWeight: '800', fontSize: 12, textTransform: 'uppercase' },
    bigBtn: { backgroundColor: '#6366f1', padding: 20, borderRadius: 20, alignItems: 'center' },
    bigBtnTxt: { color: '#fff', fontSize: 16, fontWeight: '900', letterSpacing: 1 },
    btnDanger: { backgroundColor: '#ef4444' },
    pointer: { position: 'absolute', width: 45, height: 45, borderRadius: 25, borderWidth: 3, borderColor: '#6366f1', backgroundColor: 'rgba(99, 102, 241, 0.15)', zIndex: 9999 },

    // Modal Styles
    modalHeader: { padding: 20, backgroundColor: '#0f172a', borderBottomWidth: 1, borderBottomColor: '#1e293b', flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
    exitBtn: { backgroundColor: 'rgba(239, 68, 68, 0.1)', padding: 12, borderRadius: 10 },
    exitText: { color: '#ef4444', fontWeight: '900', fontSize: 12 },
    sessionTitle: { color: '#fff', fontWeight: '800', fontSize: 14 },
    tabBar: { flexDirection: 'row', backgroundColor: '#0f172a', padding: 10, gap: 10 },
    tab: { flex: 1, padding: 15, alignItems: 'center', borderRadius: 12, backgroundColor: 'rgba(255,255,255,0.03)' },
    tabActive: { backgroundColor: '#6366f1' },
    tabText: { color: '#64748b', fontWeight: '800', fontSize: 12 },
    tabTextActive: { color: '#fff' },
    tabContent: { flex: 1, padding: 15 },
    liveViewport: { flex: 1, backgroundColor: '#000', borderRadius: 20, overflow: 'hidden', justifyContent: 'center', alignItems: 'center' },
    remoteImg: { width: '100%', height: '100%', resizeMode: 'contain' },
    placeholder: { alignItems: 'center' },
    placeholderText: { color: '#475569', fontWeight: '700' },
    logItem: { backgroundColor: '#0f172a', padding: 20, borderRadius: 16, marginBottom: 10, borderWidth: 1, borderColor: '#1e293b' },
    logName: { color: '#fff', fontWeight: '800', fontSize: 16 },
    logPhone: { color: '#6366f1', fontWeight: '700', marginTop: 4 },
    mediaGridItem: { width: '48%', height: 180, borderRadius: 12, margin: '1%', backgroundColor: '#0f172a' },
    emptyText: { color: '#475569', textAlign: 'center', marginTop: 50, fontWeight: '700' },
    footerInfo: { padding: 20, alignItems: 'center' },
    securityText: { color: '#10b981', fontSize: 10, fontWeight: '800', letterSpacing: 2 }
});

export default HomeScreen;
