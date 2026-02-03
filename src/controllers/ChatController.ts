import { BaseController } from './BaseController';
import { supabase } from '../services/supabase';
import { authService } from '../services/AuthService';
import { RealtimeChannel } from '@supabase/supabase-js';

export interface ChatMessage {
    id: string;
    content: string;
    created_at: string;
    user_id: string;
    profiles?: {
        roblox_username: string;
    };
}

export class ChatController extends BaseController {
    messages: ChatMessage[] = [];
    sending: boolean = false;
    private channel: RealtimeChannel | null = null;

    async init() {
        await this.fetchMessages();
        this.subscribeToMessages();
    }

    async fetchMessages() {
        this.setLoading(true);
        try {
            const { data, error } = await supabase
                .from('messages')
                .select('*, profiles(roblox_username)')
                .order('created_at', { ascending: false })
                .limit(50);

            if (error) throw error;
            this.messages = data || [];
            this.notify();
        } catch (error: any) {
            console.error('Error fetching messages:', error.message);
        } finally {
            this.setLoading(false);
        }
    }

    subscribeToMessages() {
        if (this.channel) return;

        this.channel = supabase
            .channel('public_messages')
            .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'messages' }, async (payload) => {
                // Fetch user data for the new message if needed, or optimistically add. 
                // Since payload.new doesn't have the joined 'profiles' data, we might show a placeholder or fetch the single row.
                // For simplicity, we just add it and maybe the UI handles missing username or we trigger a re-fetch if precise.
                // Actually, let's just re-fetch to keep it simple and correct with joins.
                // Or better: manual fetch of the single new message with join.

                const { data } = await supabase
                    .from('messages')
                    .select('*, profiles(roblox_username)')
                    .eq('id', payload.new.id)
                    .single();

                if (data) {
                    this.messages = [data, ...this.messages];
                    this.notify();
                }
            })
            .subscribe();
    }

    unsubscribe() {
        if (this.channel) {
            supabase.removeChannel(this.channel);
            this.channel = null;
        }
    }

    async sendMessage(content: string) {
        if (!content.trim()) return;

        this.sending = true;
        this.notify();

        try {
            await authService.initialize();
            const user = authService.currentUser;
            if (!user) return;

            const { error } = await supabase
                .from('messages')
                .insert([{
                    user_id: user.id,
                    content: content.trim()
                }]);

            if (error) throw error;
            // The subscription will handle adding the message to the list
        } catch (error: any) {
            console.error('Error sending message:', error.message);
            this.setError('Error al enviar mensaje');
        } finally {
            this.sending = false;
            this.notify();
        }
    }
}
