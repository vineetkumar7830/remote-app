import React from 'react';
import { StyleSheet, Text, View, FlatList, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useSelector } from 'react-redux';
import { RootState } from '../../store';

import Contacts from 'react-native-contacts';

const ContactsScreen = ({ navigation }: any) => {
    const { permissions } = useSelector((state: RootState) => state.app);
    const [contacts, setContacts] = React.useState<any[]>([]);

    React.useEffect(() => {
        if (permissions.contacts) {
            Contacts.getAll().then(list => {
                const formatted = list.map(c => ({
                    id: c.recordID,
                    name: c.displayName || `${c.givenName} ${c.familyName}`,
                    phone: c.phoneNumbers[0]?.number || 'N/A',
                    initial: (c.displayName || c.givenName || '?')[0].toUpperCase()
                }));
                setContacts(formatted);
            });
        }
    }, [permissions.media]);

    if (!permissions.contacts) {
        return (
            <SafeAreaView style={styles.container}>
                <View style={styles.header}>
                    <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
                        <Text style={styles.backText}>←</Text>
                    </TouchableOpacity>
                    <Text style={styles.title}>Contacts</Text>
                </View>
                <View style={styles.emptyContainer}>
                    <Text style={styles.lockedIcon}>🔒</Text>
                    <Text style={styles.emptyText}>Access Restricted</Text>
                    <Text style={styles.subText}>Enable Contacts permissions in settings to view contacts.</Text>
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
                <Text style={styles.title}>Contacts List</Text>
            </View>

            <FlatList
                data={contacts}
                contentContainerStyle={{ paddingHorizontal: 20 }}
                renderItem={({ item }) => (
                    <View style={styles.contactCard}>
                        <View style={styles.avatar}>
                            <Text style={styles.avatarText}>{item.initial}</Text>
                        </View>
                        <View style={{ flex: 1 }}>
                            <Text style={styles.name}>{item.name}</Text>
                            <Text style={styles.phone}>{item.phone}</Text>
                        </View>
                        <TouchableOpacity style={styles.callBtn}>
                            <Text style={{ fontSize: 18 }}>📞</Text>
                        </TouchableOpacity>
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
    contactCard: { flexDirection: 'row', alignItems: 'center', padding: 16, backgroundColor: '#0f172a', borderRadius: 20, marginBottom: 12, borderWidth: 1, borderColor: '#1e293b' },
    avatar: { width: 50, height: 50, borderRadius: 25, backgroundColor: '#6366f1', justifyContent: 'center', alignItems: 'center', marginRight: 15 },
    avatarText: { color: '#fff', fontSize: 18, fontWeight: '800' },
    name: { color: '#f8fafc', fontSize: 16, fontWeight: '700' },
    phone: { color: '#64748b', fontSize: 13, marginTop: 2 },
    callBtn: { width: 40, height: 40, borderRadius: 20, backgroundColor: 'rgba(34, 197, 94, 0.1)', justifyContent: 'center', alignItems: 'center' }
});

export default ContactsScreen;
