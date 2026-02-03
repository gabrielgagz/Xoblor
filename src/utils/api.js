import { Platform } from 'react-native';

/**
 * Helper to fetch data from Roblox API, handling CORS on web.
 * @param {string} url - The Roblox API URL
 * @returns {Promise<Response>}
 */
export const fetchRoblox = async (url) => {
    let finalUrl = url;
    
    // Si estamos en Web, usamos un proxy par evitar CORS
    if (Platform.OS === 'web') {
        finalUrl = `https://corsproxy.io/?${encodeURIComponent(url)}`;
    }

    return fetch(finalUrl);
};
