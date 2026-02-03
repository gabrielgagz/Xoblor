import { BaseController } from './BaseController';
import { authService } from '../services/AuthService';
import { robloxService } from '../services/RobloxService';
import { supabase } from '../services/supabase';

export class AuthController extends BaseController {

    async login(email: string, password: string): Promise<boolean> {
        this.setLoading(true);
        this.setError(null);
        try {
            const { error } = await supabase.auth.signInWithPassword({ email, password });
            if (error) throw error;
            return true;
        } catch (e: any) {
            this.setError(e.message || 'Error al iniciar sesión');
            return false;
        } finally {
            this.setLoading(false);
        }
    }

    async signUp(email: string, password: string, robloxUsername: string): Promise<boolean> {
        this.setLoading(true);
        this.setError(null);
        try {
            // 1. Validate Roblox User
            const robloxResp = await robloxService.fetch(`https://users.roblox.com/v1/users/search?keyword=${robloxUsername}&limit=10`);
            const robloxData = await robloxResp.json();

            if (!robloxData.data || robloxData.data.length === 0) {
                throw new Error('Ese usuario de Roblox no existe.');
            }

            const robloxId = robloxData.data[0].id.toString();

            // 2. Register in Supabase
            const { data, error } = await supabase.auth.signUp({
                email,
                password,
                options: {
                    data: {
                        roblox_username: robloxUsername,
                        roblox_id: robloxId
                    }
                }
            });

            if (error) throw error;

            // 3. Create Profile
            if (data.user) {
                const { error: profileError } = await supabase
                    .from('profiles')
                    .insert([
                        {
                            id: data.user.id,
                            roblox_username: robloxUsername,
                            roblox_id: robloxId,
                            points: 0,
                            level: 1
                        }
                    ]);
                if (profileError) console.error("Error creando perfil:", profileError.message);
            }

            this.setNotification('¡Bienvenido! Tu cuenta ha sido vinculada con Roblox.');
            return true;

        } catch (e: any) {
            this.setError(e.message || 'Error al registrarse');
            return false;
        } finally {
            this.setLoading(false);
        }
    }
}
