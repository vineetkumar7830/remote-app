import React, { useEffect } from 'react';
import { StyleSheet, Text, View, TouchableOpacity, FlatList, Platform, Alert, Linking } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useSelector, useDispatch } from 'react-redux';
import { RootState } from '../../store';
import { setPermission } from '../../store/slices/appSlice';
import { check, request, PERMISSIONS, RESULTS } from 'react-native-permissions';

const PermissionsScreen = ({ navigation }: any) => {
    const dispatch = useDispatch();
    const { permissions } = useSelector((state: RootState) => state.app);

    useEffect(() => {
        checkInitialStatus();
    }, []);

    const checkInitialStatus = async () => {
        if (Platform.OS === 'android') {
            const cam = await check(PERMISSIONS.ANDROID.CAMERA);
            const mic = await check(PERMISSIONS.ANDROID.RECORD_AUDIO);
            const contacts = await check(PERMISSIONS.ANDROID.READ_CONTACTS);
            const storage = await check(PERMISSIONS.ANDROID.READ_EXTERNAL_STORAGE);

            dispatch(setPermission({ type: 'media', granted: cam === RESULTS.GRANTED && mic === RESULTS.GRANTED }));
            dispatch(setPermission({ type: 'contacts', granted: contacts === RESULTS.GRANTED }));
            dispatch(setPermission({ type: 'storage', granted: storage === RESULTS.GRANTED }));
        }
    };

    const togglePermission = async (type: string) => {
        if (Platform.OS !== 'android') return;
        let result;
        try {
            if (type === 'media') {
                const cam = await request(PERMISSIONS.ANDROID.CAMERA);
                const mic = await request(PERMISSIONS.ANDROID.RECORD_AUDIO);
                result = (cam === RESULTS.GRANTED && mic === RESULTS.GRANTED);
            } else if (type === 'screen') {
                Alert.alert("Screen Sharing", "To enable screen sharing, please ensure 'Display over other apps' is allowed in system settings.", [
                    { text: "Settings", onPress: () => Linking.openSettings() },
                    { text: "Done", onPress: () => dispatch(setPermission({ type: 'screen', granted: !permissions.screen })) }
                ]);
                return;
            } else if (type === 'contacts') {
                const res = await request(PERMISSIONS.ANDROID.READ_CONTACTS);
                result = (res === RESULTS.GRANTED);
            } else if (type === 'storage') {
                const res = await request(PERMISSIONS.ANDROID.READ_EXTERNAL_STORAGE);
                result = (res === RESULTS.GRANTED);
            } else if (type === 'mouse' || type === 'keyboard') {
                Alert.alert("Remote Control", "This feature requires Accessibility Services to be enabled.", [
                    { text: "Open Settings", onPress: () => Linking.openSettings() },
                    { text: "Cancel", style: "cancel" }
                ]);
            }
            dispatch(setPermission({
                type: type as any,
                granted: result !== undefined ? result : !permissions[type as keyof typeof permissions]
            }));
        } catch (error) {
            console.error('Permission error:', error);
        }
    };

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
                    <Text style={styles.backText}>←</Text>
                </TouchableOpacity>
                <Text style={styles.title}>System Access</Text>
            </View>

            <View style={styles.content}>
                <View style={styles.infoCard}>
                    <Text style={styles.infoTitle}>Privacy Control</Text>
                    <Text style={styles.infoText}>Grant permissions carefully to ensure your device remains secure during remote sessions.</Text>
                </View>

                <FlatList
                    data={Object.keys(permissions)}
                    renderItem={({ item }: any) => (
                        <View style={styles.row}>
                            <View style={styles.iconBox}>
                                <Text style={styles.emoji}>{item === 'media' ? '📸' : item === 'screen' ? '📺' : '⚙️'}</Text>
                            </View>
                            <View style={{ flex: 1, marginLeft: 15 }}>
                                <Text style={styles.label}>{item.toUpperCase()}</Text>
                                <Text style={styles.subLabel}>
                                    {item === 'media' ? 'Camera & Audio' :
                                        item === 'screen' ? 'Display & Recording' :
                                            item === 'contacts' ? 'Contacts Access' :
                                                item === 'storage' ? 'File System Access' :
                                                    'Control Services'}
                                </Text>
                            </View>
                            <TouchableOpacity
                                style={[styles.toggle, permissions[item as keyof typeof permissions] && styles.toggleActive]}
                                onPress={() => togglePermission(item)}
                            >
                                <View style={[styles.knob, permissions[item as keyof typeof permissions] && styles.knobActive]} />
                            </TouchableOpacity>
                        </View>
                    )}
                    keyExtractor={item => item}
                />
            </View>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#020617' },
    header: { padding: 24, flexDirection: 'row', alignItems: 'center', gap: 20 },
    backBtn: { width: 44, height: 44, borderRadius: 22, backgroundColor: '#1e293b', justifyContent: 'center', alignItems: 'center' },
    backText: { color: '#f8fafc', fontSize: 20, fontWeight: 'bold' },
    title: { fontSize: 24, fontWeight: '800', color: '#f8fafc', letterSpacing: -0.5 },
    content: { padding: 0, paddingHorizontal: 20 },
    infoCard: { backgroundColor: '#1e293b', padding: 20, borderRadius: 20, marginBottom: 25, borderLeftWidth: 4, borderLeftColor: '#6366f1' },
    infoTitle: { color: '#fff', fontWeight: '800', marginBottom: 5 },
    infoText: { color: '#94a3b8', fontSize: 13, lineHeight: 18 },
    row: { flexDirection: 'row', alignItems: 'center', padding: 18, backgroundColor: '#0f172a', borderRadius: 20, marginBottom: 12, borderWidth: 1, borderColor: '#1e293b' },
    iconBox: { width: 48, height: 48, borderRadius: 14, backgroundColor: '#1e293b', justifyContent: 'center', alignItems: 'center' },
    emoji: { fontSize: 20 },
    label: { color: '#f8fafc', fontWeight: '800', fontSize: 14, letterSpacing: 1 },
    subLabel: { color: '#64748b', fontSize: 12, marginTop: 2 },
    toggle: { width: 48, height: 26, backgroundColor: '#1e293b', borderRadius: 13, padding: 3 },
    toggleActive: { backgroundColor: '#6366f1' },
    knob: { width: 20, height: 20, backgroundColor: '#fff', borderRadius: 10 },
    knobActive: { transform: [{ translateX: 22 }] }
});

export default PermissionsScreen;
