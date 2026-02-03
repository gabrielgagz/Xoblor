export interface UserProps {
    id: string;
    email?: string;
    roblox_username?: string;
    roblox_id?: string;
    points: number;
    avatar_url?: string;
}

export class User {
    id: string;
    email: string;
    robloxUsername: string | null;
    robloxId: string | null;
    points: number;
    avatarUrl: string | null;

    constructor(data: UserProps) {
        this.id = data.id;
        this.email = data.email || '';
        this.robloxUsername = data.roblox_username || null;
        this.robloxId = data.roblox_id || null;
        this.points = data.points || 0;
        this.avatarUrl = data.avatar_url || null;
    }

    get displayName(): string {
        return this.robloxUsername || this.email.split('@')[0] || 'Explorador';
    }

    get isRobloxLinked(): boolean {
        return !!this.robloxId;
    }
}
