import React, { useState, useEffect, useCallback } from 'react';
import { StyleSheet, View, Text, ScrollView, TouchableOpacity, ActivityIndicator, Image, Modal, TextInput, Alert, RefreshControl } from 'react-native';
import { COLORS, SPACING } from '../theme/constants';
import { Award, UserPlus, Users, Trophy, Edit2, X } from 'lucide-react-native';
import { useFocusEffect } from '@react-navigation/native';
import { ProfileController } from '../controllers/ProfileController';

export default function ProfileView() {
    const [controller] = useState(() => new ProfileController());

    // UI State from Controller
    const [loading, setLoading] = useState(controller.isLoading);
    const [user, setUser] = useState(controller.user);
    const [stats, setStats] = useState(controller.stats);
    const [items, setItems] = useState(controller.items);

    // Local Logic State
    const [modalVisible, setModalVisible] = useState(false);
    const [editUsername, setEditUsername] = useState('');

    useEffect(() => {
        const unsubscribe = controller.subscribe(() => {
            setLoading(controller.isLoading);
            setUser(controller.user);
            setStats(controller.stats);
            setItems(controller.items);

            if (controller.error) {
                Alert.alert('Error', controller.error);
                controller.clearState();
            }
            if (controller.notification) {
                Alert.alert('Éxito', controller.notification);
                setModalVisible(false);
                controller.clearState();
            }
        });
        return unsubscribe;
    }, [controller]);

    useFocusEffect(
        useCallback(() => {
            controller.fetchProfile();
        }, [controller])
    );

    const handleSave = () => {
        controller.updateRobloxUser(editUsername);
    };

    if (loading && !user) {
        return (
            <View style={[styles.container, { justifyContent: 'center' }]}>
                <ActivityIndicator size="large" color={COLORS.primary} />
            </View>
        );
    }

    return (
        <ScrollView
            style={styles.container}
            contentContainerStyle={styles.content}
            refreshControl={<RefreshControl refreshing={loading} onRefresh={() => controller.fetchProfile()} />}
        >
            <View style={{ alignItems: 'center', marginBottom: SPACING.xl }}>
                <View style={styles.avatarContainer}>
                    {user?.avatarUrl ? (
                        <Image source={{ uri: user.avatarUrl }} style={styles.avatarImage} />
                    ) : (
                        <View style={[styles.avatarImage, { backgroundColor: COLORS.surface, justifyContent: 'center', alignItems: 'center' }]}>
                            <Users color={COLORS.textMuted} size={40} />
                        </View>
                    )}
                </View>

                <TouchableOpacity
                    style={styles.usernameRow}
                    onPress={() => {
                        setEditUsername(user?.robloxUsername || '');
                        setModalVisible(true);
                    }}
                >
                    <Text style={styles.usernameText}>{user?.displayName}</Text>
                    <Edit2 color={COLORS.primary} size={20} style={{ marginLeft: 8 }} />
                </TouchableOpacity>
                <Text style={styles.tapToEditText}>Toca para editar</Text>
            </View>

            <View style={styles.statsContainer}>
                <View style={[styles.statBox, { borderColor: COLORS.primary }]}>
                    <Text style={styles.statVal}>{stats.points.toLocaleString()}</Text>
                    <Text style={styles.statLabel}>Blox XP</Text>
                </View>
                <View style={[styles.statBox, { borderColor: COLORS.accent }]}>
                    <Text style={styles.statVal}>{stats.rank}</Text>
                    <Text style={styles.statLabel}>Ranking Global</Text>
                </View>
            </View>

            {/* Sección de Items */}
            {items.length > 0 && (
                <View style={styles.itemsSection}>
                    <Text style={styles.sectionTitle}>Tu Look Actual</Text>
                    <View style={styles.itemsRow}>
                        {items.map((item, index) => (
                            <View key={index} style={styles.itemContainer}>
                                <Image source={{ uri: item.imageUrl }} style={styles.itemImage} resizeMode="contain" />
                            </View>
                        ))}
                    </View>
                </View>
            )}

            <View style={styles.levelProgress}>
                <View style={styles.levelHeader}>
                    <Trophy color={COLORS.accent} size={20} />
                    <Text style={styles.levelText}>Misiones: {stats.missions} / 5</Text>
                </View>
                <View style={styles.progressBarBg}>
                    <View style={[styles.progressBarFill, { width: `${(Math.min(stats.missions, 5) / 5) * 100}%` }]} />
                </View>
            </View>

            <Text style={styles.sectionTitle}>Insignias de Explorador</Text>
            <View style={styles.medalRow}>
                {[1, 2, 3].map(i => (
                    <View key={i} style={[styles.medalCircle, stats.missions >= i ? styles.medalActive : styles.medalInactive]}>
                        <Award color={stats.missions >= i ? COLORS.accent : COLORS.textMuted} size={32} />
                    </View>
                ))}
            </View>

            <View style={styles.friendsSection}>
                <View style={[styles.sectionHeader, { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: SPACING.md }]}>
                    <Text style={styles.sectionTitle}>Amigos Exploradores</Text>
                    <TouchableOpacity>
                        <UserPlus color={COLORS.primary} size={24} />
                    </TouchableOpacity>
                </View>
                {[1, 2].map(i => (
                    <View key={i} style={styles.friendCard}>
                        <View style={styles.friendAvatar} />
                        <View style={{ flex: 1 }}>
                            <Text style={styles.friendName}>Explorador_{i}42</Text>
                            <Text style={styles.friendStatus}>Cerca del Teatro Municipal</Text>
                        </View>
                        <Users color={COLORS.textMuted} size={20} />
                    </View>
                ))}
            </View>

            {/* Modal de Edición */}
            <Modal
                animationType="slide"
                transparent={true}
                visible={modalVisible}
                onRequestClose={() => setModalVisible(false)}
            >
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContent}>
                        <View style={styles.modalHeader}>
                            <Text style={styles.modalTitle}>Vincular Roblox</Text>
                            <TouchableOpacity onPress={() => setModalVisible(false)}>
                                <X color={COLORS.textMuted} size={24} />
                            </TouchableOpacity>
                        </View>

                        <Text style={styles.modalLabel}>Ingresa tu usuario exacto de Roblox:</Text>
                        <TextInput
                            style={styles.modalInput}
                            value={editUsername}
                            onChangeText={setEditUsername}
                            placeholder="Ej. RobloxPlayer123"
                            placeholderTextColor={COLORS.textMuted}
                            autoCapitalize="none"
                        />

                        <TouchableOpacity
                            style={[styles.modalBtn, loading && { opacity: 0.7 }]}
                            onPress={handleSave}
                            disabled={loading}
                        >
                            <Text style={styles.modalBtnText}>{loading ? 'Verificando...' : 'Guardar y Vincular'}</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </Modal>
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.background,
    },
    content: {
        padding: SPACING.lg,
        paddingTop: 60,
    },
    header: {
        fontSize: 32,
        fontWeight: '900',
        color: COLORS.text,
        marginBottom: SPACING.lg,
        textTransform: 'uppercase',
    },
    statsContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: SPACING.xl,
    },
    statBox: {
        flex: 0.48,
        backgroundColor: COLORS.surface,
        borderRadius: 8,
        padding: SPACING.lg,
        alignItems: 'center',
        borderBottomWidth: 5,
        borderBottomColor: 'rgba(0,0,0,0.3)',
    },
    statVal: {
        color: COLORS.text,
        fontSize: 28,
        fontWeight: '900',
    },
    statLabel: {
        color: COLORS.textMuted,
        fontSize: 12,
        fontWeight: 'bold',
        marginTop: 4,
        textTransform: 'uppercase',
    },
    levelProgress: {
        backgroundColor: COLORS.surface,
        padding: SPACING.md,
        borderRadius: 8,
        marginBottom: SPACING.xl,
    },
    levelHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: SPACING.sm,
    },
    levelText: {
        color: COLORS.text,
        fontWeight: 'bold',
        marginLeft: 8,
    },
    progressBarBg: {
        height: 10,
        backgroundColor: COLORS.background,
        borderRadius: 5,
        overflow: 'hidden',
    },
    progressBarFill: {
        height: '100%',
        backgroundColor: COLORS.success,
    },
    sectionTitle: {
        color: COLORS.text,
        fontSize: 20,
        fontWeight: '900',
        marginBottom: SPACING.md,
        textTransform: 'uppercase',
    },
    medalRow: {
        flexDirection: 'row',
        marginBottom: SPACING.xl,
    },
    medalCircle: {
        width: 64,
        height: 64,
        borderRadius: 8,
        backgroundColor: COLORS.surface,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: SPACING.md,
        borderBottomWidth: 4,
        borderBottomColor: 'rgba(0,0,0,0.3)',
    },
    medalActive: {
        backgroundColor: COLORS.blocky,
    },
    medalInactive: {
        opacity: 0.3,
    },
    friendsSection: {
        marginTop: SPACING.md,
    },
    friendCard: {
        backgroundColor: COLORS.surface,
        borderRadius: 8,
        padding: SPACING.md,
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: SPACING.sm,
    },
    friendAvatar: {
        width: 44,
        height: 44,
        borderRadius: 4,
        backgroundColor: COLORS.background,
        marginRight: SPACING.md,
    },
    friendName: {
        color: COLORS.text,
        fontWeight: 'bold',
    },
    friendStatus: {
        color: COLORS.textMuted,
        fontSize: 12,
    },
    avatarContainer: {
        width: 120,
        height: 120,
        borderRadius: 60,
        borderWidth: 4,
        borderColor: COLORS.primary,
        marginBottom: SPACING.md,
        overflow: 'hidden',
        elevation: 10,
        shadowColor: COLORS.primary,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
    },
    avatarImage: {
        width: '100%',
        height: '100%',
    },
    usernameRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
    },
    usernameText: {
        fontSize: 24,
        fontWeight: 'bold',
        color: COLORS.text,
        textTransform: 'uppercase',
        letterSpacing: 1,
    },
    tapToEditText: {
        color: COLORS.textMuted,
        fontSize: 12,
        marginTop: 4,
    },
    itemsSection: {
        marginBottom: SPACING.xl,
    },
    itemsRow: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'center',
    },
    itemContainer: {
        width: 60,
        height: 60,
        borderRadius: 8,
        backgroundColor: COLORS.surface,
        margin: 6,
        padding: 4,
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.1)',
        alignItems: 'center',
        justifyContent: 'center',
    },
    itemImage: {
        width: '100%',
        height: '100%',
    },
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.8)',
        justifyContent: 'center',
        padding: SPACING.lg,
    },
    modalContent: {
        backgroundColor: COLORS.surface,
        borderRadius: 16,
        padding: SPACING.xl,
        borderWidth: 1,
        borderColor: COLORS.primary,
    },
    modalHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: SPACING.lg,
    },
    modalTitle: {
        color: COLORS.text,
        fontSize: 20,
        fontWeight: 'bold',
    },
    modalLabel: {
        color: COLORS.textMuted,
        marginBottom: SPACING.sm,
    },
    modalInput: {
        backgroundColor: COLORS.background,
        color: COLORS.text,
        padding: SPACING.md,
        borderRadius: 8,
        marginBottom: SPACING.lg,
        borderWidth: 1,
        borderColor: COLORS.textMuted,
    },
    modalBtn: {
        backgroundColor: COLORS.primary,
        padding: SPACING.md,
        borderRadius: 8,
        alignItems: 'center',
    },
    modalBtnText: {
        color: 'white',
        fontWeight: 'bold',
        fontSize: 16,
    },
    sectionHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: SPACING.md,
    }
});
