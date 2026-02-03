import React, { useState, useEffect, useRef } from 'react';
import { StyleSheet, View, Text, TextInput, TouchableOpacity, FlatList, KeyboardAvoidingView, Platform, ActivityIndicator } from 'react-native';
import { COLORS, SPACING } from '../theme/constants';
import { Send, User } from 'lucide-react-native';
import { ChatController, ChatMessage } from '../controllers/ChatController';

export default function ChatView() {
    const [controller] = useState(() => new ChatController());

    const [messages, setMessages] = useState<ChatMessage[]>(controller.messages);
    const [loading, setLoading] = useState(controller.isLoading);
    const [sending, setSending] = useState(controller.sending);
    const [newMessage, setNewMessage] = useState('');

    const flatListRef = useRef<FlatList>(null);

    useEffect(() => {
        const unsubscribe = controller.subscribe(() => {
            setMessages(controller.messages);
            setLoading(controller.isLoading);
            setSending(controller.sending);
        });

        controller.init();

        return () => {
            controller.unsubscribe();
            unsubscribe();
        };
    }, [controller]);

    const handleSendMessage = async () => {
        if (!newMessage.trim()) return;

        await controller.sendMessage(newMessage);
        setNewMessage('');
    };

    const renderItem = ({ item }: { item: ChatMessage }) => (
        <View style={styles.messageBubble}>
            <View style={styles.userRow}>
                <User size={12} color={COLORS.primary} />
                <Text style={styles.username}>
                    {item.profiles?.roblox_username || 'Explorador'}
                </Text>
            </View>
            <Text style={styles.messageText}>{item.content}</Text>
        </View>
    );

    return (
        <KeyboardAvoidingView
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            style={styles.container}
            keyboardVerticalOffset={Platform.OS === 'ios' ? 100 : 0}
        >
            <View style={styles.header}>
                <Text style={styles.headerText}>CHAT BLOX</Text>
            </View>

            {loading ? (
                <View style={styles.loader}>
                    <ActivityIndicator size="large" color={COLORS.primary} />
                </View>
            ) : (
                <FlatList
                    ref={flatListRef}
                    data={messages}
                    renderItem={renderItem}
                    keyExtractor={item => item.id}
                    inverted
                    contentContainerStyle={styles.listContent}
                />
            )}

            <View style={styles.inputContainer}>
                <TextInput
                    style={styles.input}
                    placeholder="Escribe un mensaje..."
                    placeholderTextColor={COLORS.textMuted}
                    value={newMessage}
                    onChangeText={setNewMessage}
                    multiline
                />
                <TouchableOpacity
                    style={[styles.sendBtn, (!newMessage.trim() || sending) && styles.sendBtnDisabled]}
                    onPress={handleSendMessage}
                    disabled={sending || !newMessage.trim()}
                >
                    {sending ? <ActivityIndicator size="small" color="white" /> : <Send color="white" size={20} />}
                </TouchableOpacity>
            </View>
        </KeyboardAvoidingView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.background,
    },
    header: {
        paddingTop: 60,
        paddingBottom: 20,
        backgroundColor: COLORS.surface,
        alignItems: 'center',
        borderBottomWidth: 4,
        borderBottomColor: 'rgba(0,0,0,0.3)',
    },
    headerText: {
        color: COLORS.text,
        fontSize: 20,
        fontWeight: '900',
        letterSpacing: 2,
    },
    loader: {
        flex: 1,
        justifyContent: 'center',
    },
    listContent: {
        padding: SPACING.md,
    },
    messageBubble: {
        backgroundColor: COLORS.surface,
        padding: SPACING.md,
        borderRadius: 8,
        marginBottom: SPACING.sm,
        alignSelf: 'flex-start',
        maxWidth: '85%',
        borderLeftWidth: 4,
        borderLeftColor: COLORS.primary,
    },
    userRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 4,
    },
    username: {
        color: COLORS.primary,
        fontSize: 12,
        fontWeight: 'bold',
        marginLeft: 4,
    },
    messageText: {
        color: COLORS.text,
        fontSize: 15,
    },
    inputContainer: {
        flexDirection: 'row',
        padding: SPACING.md,
        backgroundColor: COLORS.surface,
        alignItems: 'center',
    },
    input: {
        flex: 1,
        backgroundColor: COLORS.background,
        color: COLORS.text,
        paddingHorizontal: SPACING.md,
        paddingVertical: 10,
        borderRadius: 8,
        marginRight: SPACING.sm,
        maxHeight: 100,
    },
    sendBtn: {
        backgroundColor: COLORS.primary,
        padding: 12,
        borderRadius: 8,
    },
    sendBtnDisabled: {
        opacity: 0.5,
    }
});
