import { useState, useCallback } from 'react';
import { fetchRoblox } from '../utils/api';

/**
 * Hook para manejar la integración con Roblox.
 * Usa endpoints públicos para traer datos del avatar.
 */
export const useRoblox = () => {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const getAvatarData = useCallback(async (username) => {
        setLoading(true);
        setError(null);
        try {
            // 1. Obtener UserId mediante Username
            const userResponse = await fetchRoblox(`https://users.roblox.com/v1/users/search?keyword=${username}&limit=10`);
            const userData = await userResponse.json();

            if (!userData.data || userData.data.length === 0) {
                throw new Error('Usuario no encontrado');
            }

            const userId = userData.data[0].id;

            // 2. Obtener miniatura del avatar
            const thumbResponse = await fetchRoblox(`https://thumbnails.roblox.com/v1/users/avatar?userIds=${userId}&size=420x420&format=Png&isCircular=false`);
            const thumbData = await thumbResponse.json();

            // 3. Obtener info básica (opcional extra)
            const infoResponse = await fetchRoblox(`https://users.roblox.com/v1/users/${userId}`);
            const infoData = await infoResponse.json();

            return {
                userId,
                username: userData.data[0].name,
                displayName: userData.data[0].displayName,
                avatarUrl: thumbData.data[0].imageUrl,
                createdAt: infoData.created
            };
        } catch (err) {
            setError(err.message);
            // Mock data si falla (para desarrollo)
            return {
                userId: '000',
                username: username,
                displayName: 'Xoblor Explorer',
                avatarUrl: 'https://tr.rbxcdn.com/30day-avatar/420/420/Avatar/Png', // Placeholder
                isMock: true
            };
        } finally {
            setLoading(false);
        }
    }, []);

    return { getAvatarData, loading, error };
};
