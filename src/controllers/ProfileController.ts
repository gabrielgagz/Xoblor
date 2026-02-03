import { BaseController } from './BaseController';
import { supabase } from '../services/supabase';
import { robloxService } from '../services/RobloxService';
import { authService } from '../services/AuthService';
import { User, UserProps } from '../models/User';

export interface ProfileStats {
    points: number;
    missions: number;
    rank: string;
}

export interface RobloxItem {
    id: number;
    imageUrl: string;
}

export class ProfileController extends BaseController {
    user: User | null = null;
    stats: ProfileStats = { points: 0, missions: 0, rank: 'N/A' };
    items: RobloxItem[] = [];

    async fetchProfile() {
        this.setLoading(true);
        this.setError(null);
        try {
            await authService.initialize(); // Ensure session
            const currentUser = authService.currentUser;

            if (!currentUser) return; // Should navigate away or handle loading

            this.user = currentUser;

            // 1. Fetch Roblox Details (Avatar & Items)
            if (this.user.robloxId) {
                await this.fetchRobloxData(this.user.robloxId);
            }

            // 2. Count Missions
            const { count: missionCount } = await supabase
                .from('completed_missions')
                .select('*', { count: 'exact', head: true })
                .eq('user_id', this.user.id);

            this.stats.missions = missionCount || 0;

            // 3. Calc Rank
            const { count: rankCount } = await supabase
                .from('profiles')
                .select('*', { count: 'exact', head: true })
                .gt('points', this.user.points);

            this.stats.rank = rankCount !== null ? `#${rankCount + 1}` : 'N/A';
            this.stats.points = this.user.points;

            this.notify();

        } catch (e: any) {
            this.setError(e.message || 'Error cargando perfil');
        } finally {
            this.setLoading(false);
        }
    }

    private async fetchRobloxData(robloxId: string) {
        try {
            // Avatar (Already in User model usually, but refreshing here or checking items)
            // Items
            const wearingResp = await robloxService.fetch(`https://avatar.roblox.com/v1/users/${robloxId}/currently-wearing`);
            const wearingData = await wearingResp.json();

            if (wearingData.assetIds && wearingData.assetIds.length > 0) {
                const assetIds = wearingData.assetIds.slice(0, 5);
                const thumbsResp = await robloxService.fetch(`https://thumbnails.roblox.com/v1/assets?assetIds=${assetIds.join(',')}&size=150x150&format=Png`);
                const thumbsData = await thumbsResp.json();

                if (thumbsData.data) {
                    this.items = thumbsData.data.map((item: any) => ({
                        id: item.targetId,
                        imageUrl: item.imageUrl
                    }));
                }
            }
        } catch (e) {
            console.error("Error fetching Roblox extra data", e);
        }
    }

    async updateRobloxUser(username: string): Promise<boolean> {
        if (!username.trim()) {
            this.setError('Ingresa un usuario válido');
            return false;
        }

        this.setLoading(true);
        try {
            // 1. Search Roblox
            const searchResp = await robloxService.fetch(`https://users.roblox.com/v1/users/search?keyword=${username}&limit=10`);
            const searchData = await searchResp.json();

            if (!searchData.data || searchData.data.length === 0) {
                throw new Error('Usuario de Roblox no encontrado');
            }

            const targetUser = searchData.data.find((u: any) => u.name.toLowerCase() === username.toLowerCase()) || searchData.data[0];
            const newId = targetUser.id.toString();
            const realUsername = targetUser.name;

            // 2. Check Unique
            const { data: existingProfile } = await supabase
                .from('profiles')
                .select('id')
                .eq('roblox_id', newId)
                .neq('id', this.user?.id)
                .maybeSingle();

            if (existingProfile) {
                throw new Error(`La cuenta ${realUsername} ya está vinculada a otro usuario.`);
            }

            // 3. Update DB
            const { error } = await supabase
                .from('profiles')
                .update({
                    roblox_username: realUsername,
                    roblox_id: newId
                })
                .eq('id', this.user?.id);

            if (error) throw error;

            // 4. Refresh
            await authService.fetchUserProfile(this.user!.id); // Update singleton
            await this.fetchProfile(); // Update local controller state

            this.setNotification('Perfil actualizado');
            return true;

        } catch (e: any) {
            this.setError(e.message);
            return false;
        } finally {
            this.setLoading(false);
        }
    }
}
