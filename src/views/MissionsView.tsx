import React, { useState, useEffect } from 'react';
import { StyleSheet, View, Text, ScrollView, TouchableOpacity, Alert, ActivityIndicator } from 'react-native';
import { COLORS, SPACING } from '../theme/constants';
import { CheckCircle2, Hexagon } from 'lucide-react-native';
import { MissionsController, Mission } from '../controllers/MissionsController';

export default function MissionsView() {
    const [controller] = useState(() => new MissionsController());

    const [loading, setLoading] = useState(controller.isLoading);
    const [missions, setMissions] = useState<Mission[]>(controller.missions);
    const [completedIds, setCompletedIds] = useState(controller.completedIds);
    const [actionLoading, setActionLoading] = useState(controller.actionLoadingId);

    useEffect(() => {
        const unsubscribe = controller.subscribe(() => {
            setLoading(controller.isLoading);
            setMissions(controller.missions);
            setCompletedIds(controller.completedIds);
            setActionLoading(controller.actionLoadingId);

            if (controller.error) {
                Alert.alert('Error', controller.error);
                controller.clearState();
            }
            if (controller.notification) {
                Alert.alert('¡Misión Completada!', controller.notification);
                controller.clearState();
            }
        });

        controller.init();
        return unsubscribe;
    }, [controller]);


    const handleCompleteMission = (mission: Mission) => {
        controller.completeMission(mission);
    };

    if (loading && missions.length === 0) {
        return (
            <View style={[styles.container, { justifyContent: 'center' }]}>
                <ActivityIndicator size="large" color={COLORS.primary} />
            </View>
        );
    }

    return (
        <ScrollView style={styles.container} contentContainerStyle={styles.content}>
            <Text style={styles.header}>Game Passes & Misiones</Text>

            {missions.map(mission => {
                const isCompleted = completedIds.includes(mission.id);
                return (
                    <TouchableOpacity
                        key={mission.id}
                        style={[styles.card, isCompleted && styles.cardCompleted, { borderColor: isCompleted ? COLORS.success : mission.color }]}
                        onPress={() => handleCompleteMission(mission)}
                        disabled={actionLoading === mission.id}
                    >
                        {/* Fake "Studs" on top for lego look */}
                        <View style={styles.studsRow}>
                            <View style={[styles.stud, { backgroundColor: isCompleted ? COLORS.success : mission.color }]} />
                            <View style={[styles.stud, { backgroundColor: isCompleted ? COLORS.success : mission.color }]} />
                        </View>

                        <View style={[styles.iconBox, { backgroundColor: isCompleted ? COLORS.success : mission.color }]}>
                            {actionLoading === mission.id ? (
                                <ActivityIndicator color="white" />
                            ) : (
                                <mission.icon color="white" size={32} />
                            )}
                        </View>

                        <View style={styles.info}>
                            <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                                <Text style={[styles.title, isCompleted && styles.textCompleted]}>{mission.type}</Text>
                                {isCompleted && <CheckCircle2 color={COLORS.success} size={18} />}
                            </View>

                            <Text style={styles.missionName}>{mission.title}</Text>
                            <Text style={styles.desc}>{mission.description}</Text>

                            <View style={[styles.priceTag, { backgroundColor: COLORS.surface }]}>
                                <Hexagon size={14} color={COLORS.accent} fill={COLORS.accent} />
                                <Text style={styles.points}> +{mission.points}</Text>
                            </View>
                        </View>

                        {!isCompleted && (
                            <View style={[styles.equipBtn, { backgroundColor: mission.color }]}>
                                <Text style={styles.equipText}>START</Text>
                            </View>
                        )}
                    </TouchableOpacity>
                );
            })}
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
        fontSize: 28,
        fontWeight: '900',
        color: COLORS.text,
        marginBottom: SPACING.xl,
        textTransform: 'uppercase',
        letterSpacing: 1,
        textAlign: 'center',
    },
    card: {
        backgroundColor: COLORS.surface,
        borderRadius: 12,
        padding: SPACING.md,
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: SPACING.xl,
        borderWidth: 4,
        borderBottomWidth: 8, // 3D effect
        position: 'relative',
        marginTop: 10,
    },
    studsRow: {
        position: 'absolute',
        top: -10,
        left: 20,
        flexDirection: 'row',
    },
    stud: {
        width: 24,
        height: 8,
        borderRadius: 4,
        marginRight: 8,
    },
    cardCompleted: {
        opacity: 0.6,
        borderBottomWidth: 4,
        borderColor: COLORS.success,
    },
    textCompleted: {
        textDecorationLine: 'line-through',
        color: COLORS.textMuted,
    },
    iconBox: {
        width: 70,
        height: 70,
        borderRadius: 8,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: SPACING.md,
        borderWidth: 2,
        borderColor: 'rgba(255,255,255,0.2)',
    },
    info: {
        flex: 1,
        marginRight: 8,
    },
    title: {
        color: COLORS.textMuted,
        fontSize: 12,
        fontWeight: 'bold',
        textTransform: 'uppercase',
        marginBottom: 2,
    },
    missionName: {
        color: COLORS.text,
        fontSize: 18,
        fontWeight: '900',
        marginBottom: 4,
    },
    desc: {
        color: COLORS.textMuted,
        fontSize: 12,
        marginBottom: 8,
    },
    priceTag: {
        flexDirection: 'row',
        alignItems: 'center',
        alignSelf: 'flex-start',
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 12,
        backgroundColor: 'rgba(0,0,0,0.3)',
    },
    points: {
        color: COLORS.text,
        fontSize: 14,
        fontWeight: 'bold',
        marginLeft: 4,
    },
    equipBtn: {
        paddingVertical: 12,
        paddingHorizontal: 8,
        borderRadius: 8,
        justifyContent: 'center',
        alignItems: 'center',
        borderBottomWidth: 4,
        borderBottomColor: 'rgba(0,0,0,0.2)',
    },
    equipText: {
        color: 'white',
        fontWeight: '900',
        fontSize: 12,
    }
});
