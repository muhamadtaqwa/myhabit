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
import { Link } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { AppLogo } from '../../src/components/AppLogo';
import { ThemeToggle } from '../../src/components/ThemeToggle';
import { useTheme } from '../../src/context/ThemeContext';
import { useAuth } from '../../src/context/AuthContext';

export default function RegisterScreen() {
    const { colors } = useTheme();
    const { signUp } = useAuth();

    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [passwordConfirmation, setPasswordConfirmation] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handleRegister = async () => {
        if (!name.trim() || !email.trim() || !password) {
            setError('Semua kolom wajib diisi.');
            return;
        }
        if (password !== passwordConfirmation) {
            setError('Konfirmasi kata sandi tidak cocok.');
            return;
        }
        setError('');
        setLoading(true);
        try {
            await signUp(name.trim(), email.trim(), password, passwordConfirmation);
        } catch (err) {
            setError(err.message || 'Pendaftaran gagal.');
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
                    showsVerticalScrollIndicator={false}
                >
                    <View style={styles.topActions}>
                        <ThemeToggle />
                    </View>

                    <View style={styles.logoWrap}>
                        <AppLogo size="lg" tagline="Mulai perjalanan konsistensi Anda" />
                    </View>

                    <View
                        style={[
                            styles.card,
                            { backgroundColor: colors.surface, borderColor: colors.border },
                        ]}
                    >
                        <Text style={[styles.heading, { color: colors.text }]}>Buat Akun Baru</Text>
                        <Text style={[styles.subhead, { color: colors.textMuted }]}>
                            Satu akun tersinkronisasi untuk Web, PWA, dan APK.
                        </Text>

                        {error ? (
                            <View style={[styles.alertBox, { backgroundColor: colors.roseSoft }]}>
                                <Text style={[styles.alertText, { color: colors.rose }]}>{error}</Text>
                            </View>
                        ) : null}

                        <Text style={[styles.label, { color: colors.textSecondary }]}>Nama Lengkap</Text>
                        <TextInput
                            value={name}
                            onChangeText={setName}
                            placeholder="Nama Anda"
                            placeholderTextColor={colors.textFaint}
                            style={[
                                styles.input,
                                {
                                    backgroundColor: colors.surfaceAlt,
                                    borderColor: colors.border,
                                    color: colors.text,
                                },
                            ]}
                        />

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

                        <Text style={[styles.label, { color: colors.textSecondary }]}>Kata Sandi</Text>
                        <TextInput
                            value={password}
                            onChangeText={setPassword}
                            placeholder="Minimal 8 karakter"
                            placeholderTextColor={colors.textFaint}
                            secureTextEntry
                            style={[
                                styles.input,
                                {
                                    backgroundColor: colors.surfaceAlt,
                                    borderColor: colors.border,
                                    color: colors.text,
                                },
                            ]}
                        />

                        <Text style={[styles.label, { color: colors.textSecondary }]}>
                            Konfirmasi Kata Sandi
                        </Text>
                        <TextInput
                            value={passwordConfirmation}
                            onChangeText={setPasswordConfirmation}
                            placeholder="Ulangi kata sandi"
                            placeholderTextColor={colors.textFaint}
                            secureTextEntry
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
                            onPress={handleRegister}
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
                                    <Text style={styles.submitText}>Daftar</Text>
                                )}
                            </LinearGradient>
                        </Pressable>

                        <View style={[styles.footerRow, { borderTopColor: colors.borderLight }]}>
                            <Text style={[styles.footerText, { color: colors.textMuted }]}>
                                Sudah punya akun?{' '}
                            </Text>
                            <Link href="/(auth)/login" asChild>
                                <Pressable>
                                    <Text style={[styles.linkText, { color: colors.primary }]}>
                                        Masuk di sini
                                    </Text>
                                </Pressable>
                            </Link>
                        </View>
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
    topActions: {
        flexDirection: 'row',
        justifyContent: 'flex-end',
        marginBottom: 14,
    },
    logoWrap: {
        alignItems: 'center',
        marginBottom: 18,
    },
    card: {
        borderRadius: 24,
        borderWidth: 1,
        padding: 20,
    },
    heading: {
        fontSize: 20,
        fontWeight: '900',
        letterSpacing: -0.4,
    },
    subhead: {
        fontSize: 12.5,
        marginTop: 4,
        marginBottom: 10,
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
        marginBottom: 5,
        marginTop: 10,
    },
    input: {
        borderWidth: 1,
        borderRadius: 14,
        paddingHorizontal: 14,
        paddingVertical: 11,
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
        fontSize: 14.5,
        fontWeight: '800',
    },
    footerRow: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        marginTop: 18,
        paddingTop: 14,
        borderTopWidth: 1,
    },
    footerText: {
        fontSize: 12.5,
        fontWeight: '500',
    },
    linkText: {
        fontSize: 12.5,
        fontWeight: '800',
    },
});
