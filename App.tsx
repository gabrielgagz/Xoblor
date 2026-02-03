import React, { useState, useEffect } from 'react';
import { View } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { StatusBar } from 'expo-status-bar';
import { Map, User, Trophy, LayoutGrid, MessageSquare } from 'lucide-react-native';
import { authService } from './src/services/AuthService';
import { COLORS } from './src/theme/constants';

// Views
import AuthView from './src/views/AuthView';
import MapView from './src/views/MapView';
import MissionsView from './src/views/MissionsView';
import ProfileView from './src/views/ProfileView';
import ChatView from './src/views/ChatView';

const Tab = createBottomTabNavigator();

export default function App() {
    const [session, setSession] = useState(authService.session);
    const [ready, setReady] = useState(false);

    useEffect(() => {
        // Initialize Auth Service
        authService.initialize().then(() => setReady(true));

        // Subscribe to changes
        const unsubscribe = authService.subscribe(() => {
            setSession(authService.session);
        });

        return unsubscribe;
    }, []);

    if (!ready) {
        return <View style={{ flex: 1, backgroundColor: COLORS.background }} />; // Splash could go here
    }

    if (!session) {
        return (
            <View style={{ flex: 1 }}>
                <StatusBar style="light" />
                <AuthView />
            </View>
        );
    }

    return (
        <NavigationContainer>
            <StatusBar style="light" />
            <Tab.Navigator
                screenOptions={({ route }) => ({
                    headerShown: false,
                    tabBarStyle: {
                        backgroundColor: COLORS.surface,
                        borderTopColor: 'rgba(255,255,255,0.1)',
                        height: 70,
                        paddingBottom: 10,
                    },
                    tabBarActiveTintColor: COLORS.primary,
                    tabBarInactiveTintColor: COLORS.textMuted,
                    tabBarIcon: ({ color, size }) => {
                        if (route.name === 'Mapa') return <Map color={color} size={size} />;
                        if (route.name === 'Chat') return <MessageSquare color={color} size={size} />;
                        if (route.name === 'Misiones') return <LayoutGrid color={color} size={size} />;
                        if (route.name === 'Mi Usuario') return <User color={color} size={size} />;
                        return null;
                    },
                })}
            >
                <Tab.Screen name="Mapa" component={MapView} />
                <Tab.Screen name="Misiones" component={MissionsView} />
                <Tab.Screen name="Chat" component={ChatView} />
                <Tab.Screen name="Mi Usuario" component={ProfileView} />
            </Tab.Navigator>
        </NavigationContainer>
    );
}
