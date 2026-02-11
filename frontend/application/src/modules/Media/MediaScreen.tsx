import React from 'react';
import { StyleSheet, Text, View, TouchableOpacity, FlatList, Image } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useSelector } from 'react-redux';
import { RootState } from '../../store';

import { CameraRoll } from "@react-native-camera-roll/camera-roll";

const MediaScreen = ({ navigation }: any) => {
    const { permissions } = useSelector((state: RootState) => state.app);
    const [media, setMedia] = React.useState<any[]>([]);

    React.useEffect(() => {
        if (permissions.storage) {
            CameraRoll.getPhotos({ first: 20, assetType: 'Photos' }).then(r => {
                const formatted = r.edges.map((e, i) => ({
                    id: i.toString(),
                    url: e.node.image.uri
                }));
                setMedia(formatted);
            });
        }
    }, [permissions.media]);

    if (!permissions.storage) {
        return (
            <SafeAreaView style={styles.container}>
                <View style={styles.header}>
                    <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
                        <Text style={styles.backText}>←</Text>
                    </TouchableOpacity>
                    <Text style={styles.title}>Gallery</Text>
                </View>
                <View style={styles.emptyContainer}>
                    <Text style={styles.lockedIcon}>🖼️</Text>
                    <Text style={styles.emptyText}>Vault Locked</Text>
                    <Text style={styles.subText}>Enable storage permissions to view device media.</Text>
                    <TouchableOpacity style={styles.actionBtn} onPress={() => navigation.navigate('Permissions')}>
                        <Text style={styles.actionText}>Go to Permissions</Text>
                    </TouchableOpacity>
                </View>
            </SafeAreaView>
        );
    }

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
                    <Text style={styles.backText}>←</Text>
                </TouchableOpacity>
                <Text style={styles.title}>Media Hub</Text>
            </View>

            <FlatList
                data={media}
                numColumns={2}
                contentContainerStyle={{ padding: 10 }}
                renderItem={({ item }) => (
                    <View style={styles.imgWrapper}>
                        <Image source={{ uri: item.url }} style={styles.img} />
                        <View style={styles.imgOverlay} />
                    </View>
                )}
                keyExtractor={item => item.id}
            />
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#020617' },
    header: { padding: 24, flexDirection: 'row', alignItems: 'center', gap: 20 },
    backBtn: { width: 44, height: 44, borderRadius: 22, backgroundColor: '#1e293b', justifyContent: 'center', alignItems: 'center' },
    backText: { color: '#f8fafc', fontSize: 20, fontWeight: 'bold' },
    title: { fontSize: 24, fontWeight: '800', color: '#f8fafc' },
    emptyContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 40 },
    lockedIcon: { fontSize: 60, marginBottom: 20 },
    emptyText: { color: '#f8fafc', fontSize: 20, fontWeight: '800', marginBottom: 10 },
    subText: { color: '#94a3b8', textAlign: 'center', lineHeight: 20, marginBottom: 30 },
    actionBtn: { backgroundColor: '#6366f1', paddingHorizontal: 24, paddingVertical: 12, borderRadius: 12 },
    actionText: { color: '#fff', fontWeight: '700' },
    imgWrapper: { width: '46%', height: 200, margin: '2%', borderRadius: 20, overflow: 'hidden', backgroundColor: '#1e293b' },
    img: { width: '100%', height: '100%' },
    imgOverlay: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(0,0,0,0.1)' }
});

export default MediaScreen;
