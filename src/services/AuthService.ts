import { supabase } from './supabase';
import { User } from '../models/User';
import { Session } from '@supabase/supabase-js';

class AuthService {
    private static instance: AuthService;
    private _session: Session | null = null;
    private _user: User | null = null;

    listeners: (() => void)[] = [];

    private constructor() { }

    public subscribe(listener: () => void) {
        this.listeners.push(listener);
        return () => {
            this.listeners = this.listeners.filter(l => l !== listener);
        };
    }

    private notify() {
        this.listeners.forEach(l => l());
    }

    public static getInstance(): AuthService {
        if (!AuthService.instance) {
            AuthService.instance = new AuthService();
        }
        return AuthService.instance;
    }

    get session() {
        return this._session;
    }

    get currentUser() {
        return this._user;
    }

    async initialize() {
        const { data: { session } } = await supabase.auth.getSession();
        this._session = session;
        this.notify();
        if (session) {
            await this.fetchUserProfile(session.user.id);
        }

        supabase.auth.onAuthStateChange(async (_event, session) => {
            this._session = session;
            if (session) {
                await this.fetchUserProfile(session.user.id);
            } else {
                this._user = null;
            }
            this.notify();
        });
    }

    async fetchUserProfile(userId: string) {
        try {
            const { data, error } = await supabase
                .from('profiles')
                .select('*')
                .eq('id', userId)
                .single();

            if (error) throw error;
            if (data) {
                this._user = new User({ ...data, id: userId, email: this._session?.user.email });
                this.notify();
            }
        } catch (error) {
            console.error('Error fetching user profile:', error);
        }
    }

    async signOut() {
        await supabase.auth.signOut();
        this._session = null;
        this._user = null;
    }
}

export const authService = AuthService.getInstance();
