import React, { useState } from 'react';
import {
    ActivityIndicator,
    KeyboardAvoidingView,
    Platform,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { ArrowLeft } from 'lucide-react-native';
import { AppLogo } from '../../src/components/AppLogo';
import { useTheme } from '../../src/context/ThemeContext';
import { authApi } from '../../src/api/endpoints';

export default function ForgotPasswordScreen() {
    const { colors } = useTheme();
    const router = useRouter();

    const [email, setEmail] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    const handleSubmit = async () => {
        if (!email.trim()) {
            setError('Masukkan alamat email akun Anda.');
            return;
        }
        setError('');
        setSuccess('');
        setLoading(true);
        try {
            const res = await authApi.forgotPassword(email.trim());
            setSuccess(res.message || 'Tautan reset kata sandi telah dikirim ke email Anda.');
        } catch (err) {
            setError(err.message || 'Gagal mengirim tautan reset kata sandi.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]}>
            <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                style={styles.flex}
            >
                <ScrollView
                    contentContainerStyle={styles.scrollContent}
                    keyboardShouldPersistTaps="handled"
                >
                    <Pressable onPress={() => router.back()} style={styles.backRow}>
                        <ArrowLeft size={18} color={colors.textSecondary} />
                        <Text style={[styles.backText, { color: colors.textSecondary }]}>
                            Kembali ke Login
                        </Text>
                    </Pressable>

                    <View style={styles.logoWrap}>
                        <AppLogo size="md" />
                    </View>

                    <View
                        style={[
                            styles.card,
                            { backgroundColor: colors.surface, borderColor: colors.border },
                        ]}
                    >
                        <Text style={[styles.heading, { color: colors.text }]}>Lupa Kata Sandi</Text>
                        <Text style={[styles.subhead, { color: colors.textMuted }]}>
                            Masukkan email terdaftar untuk menerima tautan reset kata sandi.
                        </Text>

                        {error ? (
                            <View style={[styles.alertBox, { backgroundColor: colors.roseSoft }]}>
                                <Text style={[styles.alertText, { color: colors.rose }]}>{error}</Text>
                            </View>
                        ) : null}

                        {success ? (
                            <View style={[styles.alertBox, { backgroundColor: colors.emeraldSoft }]}>
                                <Text style={[styles.alertText, { color: colors.emerald }]}>
                                    {success}
                                </Text>
                            </View>
                        ) : null}

                        <Text style={[styles.label, { color: colors.textSecondary }]}>Email</Text>
                        <TextInput
                            value={email}
                            onChangeText={setEmail}
                            placeholder="nama@email.com"
                            placeholderTextColor={colors.textFaint}
                            keyboardType="email-address"
                            autoCapitalize="none"
                            style={[
                                styles.input,
                                {
                                    backgroundColor: colors.surfaceAlt,
                                    borderColor: colors.border,
                                    color: colors.text,
                                },
                            ]}
                        />

                        <Pressable
                            onPress={handleSubmit}
                            disabled={loading}
                            style={({ pressed }) => [
                                styles.submitWrap,
                                { opacity: loading || pressed ? 0.88 : 1 },
                            ]}
                        >
                            <LinearGradient
                                colors={['#2563eb', '#0ea5e9']}
                                start={{ x: 0, y: 0 }}
                                end={{ x: 1, y: 0 }}
                                style={styles.submitBtn}
                            >
                                {loading ? (
                                    <ActivityIndicator color="#ffffff" size="small" />
                                ) : (
                                    <Text style={styles.submitText}>Kirim Tautan Reset</Text>
                                )}
                            </LinearGradient>
                        </Pressable>
                    </View>
                </ScrollView>
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    safe: { flex: 1 },
    flex: { flex: 1 },
    scrollContent: {
        flexGrow: 1,
        justifyContent: 'center',
        paddingHorizontal: 20,
        paddingVertical: 16,
    },
    backRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        marginBottom: 16,
    },
    backText: {
        fontSize: 13,
        fontWeight: '700',
    },
    logoWrap: {
        alignItems: 'center',
        marginBottom: 20,
    },
    card: {
        borderRadius: 24,
        borderWidth: 1,
        padding: 20,
    },
    heading: {
        fontSize: 20,
        fontWeight: '900',
    },
    subhead: {
        fontSize: 12.5,
        marginTop: 4,
        marginBottom: 14,
        lineHeight: 18,
    },
    alertBox: {
        padding: 11,
        borderRadius: 12,
        marginBottom: 10,
    },
    alertText: {
        fontSize: 12.5,
        fontWeight: '700',
    },
    label: {
        fontSize: 12,
        fontWeight: '700',
        marginBottom: 6,
    },
    input: {
        borderWidth: 1,
        borderRadius: 14,
        paddingHorizontal: 14,
        paddingVertical: 12,
        fontSize: 14,
        fontWeight: '500',
    },
    submitWrap: {
        marginTop: 18,
    },
    submitBtn: {
        paddingVertical: 14,
        borderRadius: 16,
        alignItems: 'center',
    },
    submitText: {
        color: '#ffffff',
        fontSize: 14,
        fontWeight: '800',
    },
});
