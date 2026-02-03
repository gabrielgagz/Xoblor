import React, { useState, useEffect } from 'react';
import { StyleSheet, View, Text, TouchableOpacity, Platform, Image } from 'react-native';
import MapViewComponent, { Marker, UrlTile, Region } from 'react-native-maps';
import { COLORS } from '../theme/constants';
import { MapPin, Navigation } from 'lucide-react-native';
import { MapController } from '../controllers/MapController';

export default function MapView() {
    const [controller] = useState(() => new MapController());
    const [location, setLocation] = useState(controller.location);
    const [avatarUrl, setAvatarUrl] = useState(controller.avatarUrl);
    // Use local state for region to avoid stuttering, but sync initially
    const [region, setRegion] = useState(controller.mapRegion);

    useEffect(() => {
        const unsubscribe = controller.subscribe(() => {
            setLocation(controller.location);
            setAvatarUrl(controller.avatarUrl);
            // Verify if we should sync region (e.g. only on specific events like centerMap)
            // simplified: if controller region changes significantly or is forced
            setRegion(controller.mapRegion);
        });

        controller.init();
        return unsubscribe;
    }, [controller]);

    if (Platform.OS === 'web') {
        return (
            <View style={[styles.container, { backgroundColor: COLORS.background, justifyContent: 'center', alignItems: 'center' }]}>
                <Text style={{ color: COLORS.text, fontSize: 18, textAlign: 'center', padding: 20 }}>
                    📍 Modo Mapa Desactivado en Web
                </Text>
                {avatarUrl && (
                    <Image source={{ uri: avatarUrl }} style={{ width: 100, height: 100, borderRadius: 50, marginVertical: 20 }} />
                )}
                <Text style={{ color: COLORS.textMuted, textAlign: 'center', paddingHorizontal: 40 }}>
                    Tu avatar está listo para explorar tu ciudad en la app móvil.
                </Text>
            </View>
        );
    }

    return (
        <View style={styles.container}>
            <MapViewComponent
                style={styles.map}
                region={region}
                onRegionChangeComplete={(r) => {
                    setRegion(r);
                    controller.updateRegion(r);
                }}
                mapType="none"
            >
                <UrlTile
                    urlTemplate="https://c.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png"
                    maximumZ={19}
                    flipY={false}
                />

                {/* User Avatar Marker */}
                {location && (
                    <Marker
                        key={`user-marker-${avatarUrl || 'default'}`}
                        coordinate={{ latitude: location.latitude, longitude: location.longitude }}
                        title="TÚ"
                        anchor={{ x: 0.5, y: 0.5 }}
                    >
                        <View style={styles.avatarMarkerContainer}>
                            {avatarUrl ? (
                                <Image
                                    source={{ uri: avatarUrl }}
                                    style={styles.avatarMarker}
                                    resizeMode="cover"
                                    width={60}
                                    height={60}
                                />
                            ) : (
                                <View style={[styles.avatarMarker, { backgroundColor: COLORS.primary }]} />
                            )}
                            <View style={styles.arrowIndicator} />
                        </View>
                    </Marker>
                )}
            </MapViewComponent>

            <View style={styles.overlay}>
                <Text style={styles.title}>Explorá tu Mundo</Text>
                <Text style={styles.subtitle}>Encuentra Studs y Misiones</Text>
            </View>

            <View style={styles.attribution}>
                <Text style={styles.attributionText}>© OpenStreetMap contributors</Text>
            </View>

            <TouchableOpacity style={styles.locateBtn} onPress={() => controller.centerMap()}>
                <Navigation color="white" size={24} />
            </TouchableOpacity>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    map: {
        width: '100%',
        height: '100%',
    },
    overlay: {
        position: 'absolute',
        top: 60,
        left: 20,
        backgroundColor: COLORS.surface,
        padding: 12,
        borderRadius: 8,
        borderWidth: 4,
        borderColor: 'rgba(0,0,0,0.2)',
        borderBottomWidth: 8,
    },
    title: {
        color: COLORS.text,
        fontSize: 18,
        fontWeight: '900',
        textTransform: 'uppercase',
    },
    subtitle: {
        color: COLORS.accent,
        fontSize: 12,
        fontWeight: 'bold',
    },
    avatarMarkerContainer: {
        alignItems: 'center',
        justifyContent: 'center',
        width: 60,
        height: 60,
    },
    avatarMarker: {
        width: 60,
        height: 60,
        zIndex: 5,
    },
    arrowIndicator: {
        position: 'absolute',
        bottom: 0,
        width: 0,
        height: 0,
        borderLeftWidth: 8,
        borderRightWidth: 8,
        borderTopWidth: 12,
        borderStyle: 'solid',
        backgroundColor: 'transparent',
        borderLeftColor: 'transparent',
        borderRightColor: 'transparent',
        borderTopColor: 'white',
        zIndex: 4,
    },
    locateBtn: {
        position: 'absolute',
        bottom: 100,
        right: 20,
        backgroundColor: COLORS.primary,
        width: 56,
        height: 56,
        borderRadius: 12,
        justifyContent: 'center',
        alignItems: 'center',
        borderBottomWidth: 6,
        borderBottomColor: '#007ACC', // Darker blue
        elevation: 5,
    },
    attribution: {
        position: 'absolute',
        bottom: 20,
        left: 20,
        backgroundColor: 'rgba(0,0,0,0.5)',
        padding: 4,
        borderRadius: 4,
    },
    attributionText: {
        fontSize: 10,
        color: 'white',
    }
});
