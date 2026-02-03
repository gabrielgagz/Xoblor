import { Platform } from 'react-native';

class RobloxService {
    private static instance: RobloxService;

    private constructor() { }

    public static getInstance(): RobloxService {
        if (!RobloxService.instance) {
            RobloxService.instance = new RobloxService();
        }
        return RobloxService.instance;
    }

    /**
     * Helper to fetch data from Roblox API, handling CORS on web.
     */
    async fetch(url: string): Promise<Response> {
        let finalUrl = url;

        // Si estamos en Web, usamos un proxy par evitar CORS
        if (Platform.OS === 'web') {
            finalUrl = `https://corsproxy.io/?${encodeURIComponent(url)}`;
        }

        return fetch(finalUrl);
    }
}

export const robloxService = RobloxService.getInstance();
