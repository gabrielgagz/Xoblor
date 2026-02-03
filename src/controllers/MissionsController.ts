import { BaseController } from './BaseController';
import { supabase } from '../services/supabase';
import { authService } from '../services/AuthService';
import { BookOpen, Zap, Coins, Search, User, LucideIcon, MapPin, Compass, Flag } from 'lucide-react-native';
import * as Location from 'expo-location';

export interface Mission {
    id: string;
    title: string;
    description: string;
    type: string;
    points: number;
    icon: LucideIcon;
    color: string;
}

export class MissionsController extends BaseController {
    completedIds: string[] = [];
    actionLoadingId: string | null = null;
    missions: Mission[] = [];
    currentCity: string = 'Tu Ubicación';

    async init() {
        await this.generateMissions();
        await this.fetchCompletedMissions();
    }

    async generateMissions() {
        this.setLoading(true);
        try {
            // 1. Get Location & City
            const { status } = await Location.requestForegroundPermissionsAsync();
            if (status === 'granted') {
                const location = await Location.getCurrentPositionAsync({});
                const reverseGeocode = await Location.reverseGeocodeAsync(location.coords);
                if (reverseGeocode && reverseGeocode.length > 0) {
                    this.currentCity = reverseGeocode[0].city || reverseGeocode[0].region || 'Tu Ciudad';
                }
            }

            // 2. Generate Dynamic Missions
            this.missions = [
                {
                    id: 'walk_500',
                    title: 'Caminata Mañanera',
                    description: `Camina 500 pasos por ${this.currentCity} para estirar las piernas.`,
                    type: 'Exploración',
                    points: 150,
                    icon: MapPin,
                    color: '#FF5555'
                },
                {
                    id: 'visit_new_place',
                    title: 'Nuevo Horizonte',
                    description: 'Visita un lugar nuevo a más de 1km de distancia.',
                    type: 'Aventura',
                    points: 300,
                    icon: Compass,
                    color: '#00A2FF'
                },
                {
                    id: 'find_player',
                    title: 'Encuentro Blox',
                    description: 'Encuentra a otro explorador cerca de ti.',
                    type: 'Social',
                    points: 200,
                    icon: User,
                    color: '#A020F0'
                },
                {
                    id: 'city_hero',
                    title: `Héroe de ${this.currentCity}`,
                    description: 'Completa 3 tareas en tu ciudad hoy.',
                    type: 'Épico',
                    points: 500,
                    icon: Flag,
                    color: '#FFA000'
                },
                {
                    id: 'daily_quiz',
                    title: 'Trivia del Día',
                    description: 'Responde la pregunta sobre historia de Roblox.',
                    type: 'Intelecto',
                    points: 100,
                    icon: BookOpen,
                    color: '#00E676'
                },
                {
                    id: 'collect_studs',
                    title: 'Coleccionista',
                    description: 'Encuentra 10 Studs virtuales en el mapa.',
                    type: 'Colección',
                    points: 250,
                    icon: Coins,
                    color: '#FF0055'
                }
            ];

            this.notify();

        } catch (e: any) {
            console.error("Error generating missions:", e);
            // Fallback missions
            this.missions = [
                { id: 'daily_login', title: 'Login Diario', description: '¡Gracias por volver!', type: 'Diario', points: 50, icon: Zap, color: '#FF5555' }
            ];
            this.notify();
        } finally {
            this.setLoading(false);
        }
    }

    async fetchCompletedMissions() {
        try {
            await authService.initialize();
            const user = authService.currentUser;
            if (!user) return;

            const { data, error } = await supabase
                .from('completed_missions')
                .select('mission_id')
                .eq('user_id', user.id);

            if (error) throw error;
            this.completedIds = data.map((m: any) => m.mission_id);
            this.notify();
        } catch (error: any) {
            console.error('Error fetching missions:', error.message);
        }
    }

    async completeMission(mission: Mission) {
        if (this.completedIds.includes(mission.id)) {
            this.setNotification('¡Ya reclamaste los puntos de esta misión Blox!');
            return;
        }

        this.actionLoadingId = mission.id;
        this.notify();

        try {
            const { data: { user }, error: authError } = await supabase.auth.getUser();
            if (authError || !user) {
                throw new Error('No se pudo verificar tu sesión. Por favor, reintenta.');
            }

            // 0. Asegurar que existe el perfil (Logic copied and adapted)
            let { data: profile, error: fetchError } = await supabase
                .from('profiles')
                .select('points')
                .eq('id', user.id)
                .single();

            if (fetchError && fetchError.code === 'PGRST116') {
                console.log('Profile missing, creating one now...');
                const { error: createError } = await supabase
                    .from('profiles')
                    .insert([{
                        id: user.id,
                        points: 0,
                        roblox_username: user.user_metadata?.roblox_username || 'Explorador',
                        roblox_id: user.user_metadata?.roblox_id || ''
                    }]);

                if (createError) throw new Error('Error al restaurar tu perfil.');
                profile = { points: 0 };
            } else if (fetchError) {
                throw new Error('Error al verificar tu perfil.');
            }

            // 1. Registrar misión completada check
            const { data: existingMission, error: checkError } = await supabase
                .from('completed_missions')
                .select('id')
                .eq('user_id', user.id)
                .eq('mission_id', mission.id)
                .maybeSingle();

            if (checkError) throw new Error('Error al verificar el estado de la misión.');

            if (!existingMission) {
                const { error: insertError } = await supabase
                    .from('completed_missions')
                    .insert([{ user_id: user.id, mission_id: mission.id }]);

                if (insertError) throw new Error('Error al registrar la misión.');
            }

            // 2. Actualizar puntos
            const newPoints = (profile?.points || 0) + mission.points;

            const { error: updateError } = await supabase
                .from('profiles')
                .upsert({
                    id: user.id,
                    points: newPoints,
                    roblox_username: user.user_metadata?.roblox_username || 'Explorador',
                    roblox_id: user.user_metadata?.roblox_id || ''
                });

            if (updateError) throw new Error('Error al actualizar tus puntos.');

            this.completedIds = [...this.completedIds, mission.id];
            this.setNotification(`¡Misión Completada! Ganaste ${mission.points} XP. ¡Tu avatar Blox sube de nivel!`);

        } catch (error: any) {
            this.setError(error.message || 'No pudimos guardar tu progreso.');
        } finally {
            this.actionLoadingId = null;
            this.notify();
        }
    }
}
