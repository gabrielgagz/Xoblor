import { BaseController } from './BaseController';
import * as Location from 'expo-location';
import { authService } from '../services/AuthService';
import { robloxService } from '../services/RobloxService';
import { Alert } from 'react-native';

export interface Region {
    latitude: number;
    longitude: number;
    latitudeDelta: number;
    longitudeDelta: number;
}

export class MapController extends BaseController {
    location: Location.LocationObjectCoords | null = null;
    avatarUrl: string | null = null;
    // Default to 0,0 if location not yet found, but we will try to get it immediately
    mapRegion: Region = {
        latitude: 0,
        longitude: 0,
        latitudeDelta: 100,
        longitudeDelta: 100,
    };

    async init() {
        await this.getLocation();
        await this.getAvatar();
    }

    async getLocation() {
        try {
            let { status } = await Location.requestForegroundPermissionsAsync();
            if (status !== 'granted') {
                Alert.alert('Permiso denegado', 'Necesitamos tu ubicación para mostrarte en el mapa.');
                return;
            }

            let location = await Location.getCurrentPositionAsync({});
            this.location = location.coords;
            this.mapRegion = {
                latitude: location.coords.latitude,
                longitude: location.coords.longitude,
                latitudeDelta: 0.01,
                longitudeDelta: 0.01,
            };
            this.notify();
        } catch (error: any) {
            console.error("Error getting location:", error);
        }
    }

    async getAvatar() {
        try {
            await authService.initialize();
            const user = authService.currentUser;

            if (user && user.robloxId) {
                const resp = await robloxService.fetch(`https://thumbnails.roblox.com/v1/users/avatar-headshot?userIds=${user.robloxId}&size=150x150&format=Png&isCircular=true`);
                const data = await resp.json();
                if (data.data && data.data.length > 0) {
                    this.avatarUrl = data.data[0].imageUrl;
                    this.notify();
                }
            }
        } catch (e) {
            console.error("Error fetching avatar for map:", e);
        }
    }

    centerMap() {
        if (this.location) {
            this.mapRegion = {
                latitude: this.location.latitude,
                longitude: this.location.longitude,
                latitudeDelta: 0.01,
                longitudeDelta: 0.01,
            };
            this.notify();
        } else {
            this.getLocation();
        }
    }

    updateRegion(region: Region) {
        this.mapRegion = region;
        // Optimization: Don't notify on every drag frame unless needed for other UI
        // this.notify(); 
    }
}
