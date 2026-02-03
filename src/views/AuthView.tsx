import React, { useState, useEffect } from 'react';
import { StyleSheet, View, Text, TextInput, TouchableOpacity, Alert, ScrollView } from 'react-native';
import { COLORS, SPACING } from '../theme/constants';
import { LogIn, UserPlus, ShieldAlert, CheckSquare, Square } from 'lucide-react-native';
import { AuthController } from '../controllers/AuthController';

export default function AuthView() {
    const [controller] = useState(() => new AuthController());
    const [loading, setLoading] = useState(controller.isLoading);

    // Form State
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [robloxUsername, setRobloxUsername] = useState('');

    // UI State
    const [isSignUp, setIsSignUp] = useState(false);
    const [isOver13, setIsOver13] = useState(false);

    // Subscribe to Controller
    useEffect(() => {
        const unsubscribe = controller.subscribe(() => {
            setLoading(controller.isLoading);
            if (controller.error) {
                Alert.alert('Error', controller.error);
                controller.clearState(); // Clear after showing
            }
            if (controller.notification) {
                Alert.alert('Éxito', controller.notification);
                controller.clearState();
            }
        });
        return unsubscribe;
    }, [controller]);

    const handleAuth = async () => {
        if (!email || !password || (isSignUp && !robloxUsername)) {
            Alert.alert('Error', 'Por favor completa todos los campos.');
            return;
        }

        if (isSignUp && !isOver13) {
            Alert.alert('Aviso de Edad', 'Debes tener más de 13 años para registrarte.');
            return;
        }

        if (isSignUp) {
            await controller.signUp(email, password, robloxUsername);
        } else {
            await controller.login(email, password);
        }
    };

    return (
        <ScrollView style={styles.container} contentContainerStyle={styles.content}>
            <View style={styles.headerContainer}>
                <Text style={styles.logo}>XOBLOR</Text>
                <Text style={styles.subtitle}>EXPLORA TU MUNDO</Text>
            </View>

            <View style={styles.card}>
                <Text style={styles.cardTitle}>{isSignUp ? 'Crear Cuenta' : 'Iniciar Sesión'}</Text>

                {isSignUp && (
                    <TextInput
                        style={styles.input}
                        placeholder="Usuario de Roblox"
                        placeholderTextColor={COLORS.textMuted}
                        value={robloxUsername}
                        onChangeText={setRobloxUsername}
                        autoCapitalize="none"
                    />
                )}

                <TextInput
                    style={styles.input}
                    placeholder="Email"
                    placeholderTextColor={COLORS.textMuted}
                    value={email}
                    onChangeText={setEmail}
                    autoCapitalize="none"
                    keyboardType="email-address"
                />

                <TextInput
                    style={styles.input}
                    placeholder="Contraseña"
                    placeholderTextColor={COLORS.textMuted}
                    value={password}
                    onChangeText={setPassword}
                    secureTextEntry
                />

                {isSignUp && (
                    <TouchableOpacity
                        style={styles.checkboxContainer}
                        onPress={() => setIsOver13(!isOver13)}
                    >
                        {isOver13 ? <CheckSquare color={COLORS.primary} size={20} /> : <Square color={COLORS.textMuted} size={20} />}
                        <Text style={styles.checkboxLabel}>Tengo más de 13 años</Text>
                    </TouchableOpacity>
                )}

                <TouchableOpacity style={styles.mainBtn} onPress={handleAuth} disabled={loading}>
                    {isSignUp ? <UserPlus color="white" size={20} /> : <LogIn color="white" size={20} />}
                    <Text style={styles.mainBtnText}>{loading ? 'Cargando...' : (isSignUp ? 'Registrarse' : 'Entrar')}</Text>
                </TouchableOpacity>

                <TouchableOpacity style={styles.switchBtn} onPress={() => setIsSignUp(!isSignUp)}>
                    <Text style={styles.switchText}>
                        {isSignUp ? '¿Ya tienes cuenta? Inicia sesión' : '¿No tienes cuenta? Regístrate'}
                    </Text>
                </TouchableOpacity>
            </View>

            <View style={styles.warningBox}>
                <ShieldAlert color={COLORS.warning} size={20} />
                <Text style={styles.warningText}>
                    Esta app está diseñada para mayores de 13 años. Los datos se almacenan de forma segura.
                </Text>
            </View>
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.background,
    },
    content: {
        padding: SPACING.xl,
        justifyContent: 'center',
        flexGrow: 1,
    },
    headerContainer: {
        alignItems: 'center',
        marginBottom: SPACING.xl * 2,
    },
    logo: {
        fontSize: 48,
        fontWeight: 'bold',
        color: COLORS.primary,
        letterSpacing: 2,
    },
    subtitle: {
        fontSize: 18,
        color: COLORS.text,
        letterSpacing: 4,
        marginTop: -10,
    },
    card: {
        backgroundColor: COLORS.surface,
        padding: SPACING.xl,
        borderRadius: 24,
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.1)',
        elevation: 10,
    },
    cardTitle: {
        fontSize: 24,
        color: COLORS.text,
        fontWeight: 'bold',
        marginBottom: SPACING.lg,
        textAlign: 'center',
    },
    input: {
        backgroundColor: COLORS.background,
        color: COLORS.text,
        padding: SPACING.md,
        borderRadius: 12,
        marginBottom: SPACING.md,
        fontSize: 16,
    },
    checkboxContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: SPACING.lg,
        paddingHorizontal: SPACING.xs,
    },
    checkboxLabel: {
        color: COLORS.textMuted,
        marginLeft: 10,
        fontSize: 14,
    },
    mainBtn: {
        backgroundColor: COLORS.primary,
        flexDirection: 'row',
        padding: SPACING.md,
        borderRadius: 12,
        justifyContent: 'center',
        alignItems: 'center',
        marginTop: SPACING.sm,
    },
    mainBtnText: {
        color: 'white',
        fontWeight: 'bold',
        fontSize: 18,
        marginLeft: 10,
    },
    switchBtn: {
        marginTop: SPACING.lg,
        alignItems: 'center',
    },
    switchText: {
        color: COLORS.accent,
        fontSize: 14,
        fontWeight: '500',
    },
    warningBox: {
        flexDirection: 'row',
        backgroundColor: 'rgba(245, 158, 11, 0.1)',
        padding: SPACING.md,
        borderRadius: 12,
        marginTop: SPACING.xl,
        alignItems: 'center',
    },
    warningText: {
        color: COLORS.warning,
        fontSize: 12,
        marginLeft: 10,
        flex: 1,
    }
});
