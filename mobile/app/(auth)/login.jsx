import React, { useEffect, useState } from 'react';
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
import { Server, Settings2 } from 'lucide-react-native';
import { AppLogo } from '../../src/components/AppLogo';
import { ThemeToggle } from '../../src/components/ThemeToggle';
import { useTheme } from '../../src/context/ThemeContext';
import { useAuth } from '../../src/context/AuthContext';
import {
    DEFAULT_API_BASE_URL,
    getApiBaseUrl,
    setApiBaseUrl,
} from '../../src/constants/config';

export default function LoginScreen() {
    const { colors } = useTheme();
    const { signIn } = useAuth();

    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const [showServerConfig, setShowServerConfig] = useState(false);
    const [apiUrl, setApiUrl] = useState(DEFAULT_API_BASE_URL);
    const [serverSavedMsg, setServerSavedMsg] = useState('');

    useEffect(() => {
        getApiBaseUrl().then(setApiUrl);
    }, []);

    const handleSaveServerUrl = async () => {
        const saved = await setApiBaseUrl(apiUrl);
        setApiUrl(saved);
        setServerSavedMsg('URL server disimpan.');
        setTimeout(() => setServerSavedMsg(''), 2500);
    };

    const handleLogin = async () => {
        if (!email.trim() || !password) {
            setError('Email dan kata sandi wajib diisi.');
            return;
        }
        setError('');
        setLoading(true);
        try {
            await signIn(email.trim(), password);
        } catch (err) {
            setError(err.message || 'Login gagal. Periksa kembali email dan kata sandi.');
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
                        <Pressable
                            onPress={() => setShowServerConfig((v) => !v)}
                            style={[
                                styles.iconBtn,
                                { backgroundColor: colors.surface, borderColor: colors.border },
                            ]}
                            accessibilityLabel="Pengaturan URL Server"
                        >
                            <Settings2 size={18} color={colors.textSecondary} />
                        </Pressable>
                        <ThemeToggle />
                    </View>

                    <View style={styles.logoWrap}>
                        <AppLogo size="lg" tagline="Bangun kebiasaan baik setiap hari" />
                    </View>

                    <View
                        style={[
                            styles.card,
                            { backgroundColor: colors.surface, borderColor: colors.border },
                        ]}
                    >
                        <Text style={[styles.heading, { color: colors.text }]}>Masuk ke Akun</Text>
                        <Text style={[styles.subhead, { color: colors.textMuted }]}>
                            Pantau konsistensi habit dan tugas Anda dari HP.
                        </Text>

                        {error ? (
                            <View style={[styles.alertBox, { backgroundColor: colors.roseSoft }]}>
                                <Text style={[styles.alertText, { color: colors.rose }]}>{error}</Text>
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
                            autoComplete="email"
                            style={[
                                styles.input,
                                {
                                    backgroundColor: colors.surfaceAlt,
                                    borderColor: colors.border,
                                    color: colors.text,
                                },
                            ]}
                        />

                        <View style={styles.passwordHeader}>
                            <Text style={[styles.label, { color: colors.textSecondary, marginTop: 12 }]}>
                                Kata Sandi
                            </Text>
                            <Link href="/(auth)/forgot-password" asChild>
                                <Pressable>
                                    <Text style={[styles.linkText, { color: colors.primary }]}>
                                        Lupa kata sandi?
                                    </Text>
                                </Pressable>
                            </Link>
                        </View>
                        <TextInput
                            value={password}
                            onChangeText={setPassword}
                            placeholder="••••••••"
                            placeholderTextColor={colors.textFaint}
                            secureTextEntry
                            autoComplete="password"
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
                            onPress={handleLogin}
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
                                    <Text style={styles.submitText}>Masuk</Text>
                                )}
                            </LinearGradient>
                        </Pressable>

                        <View style={[styles.footerRow, { borderTopColor: colors.borderLight }]}>
                            <Text style={[styles.footerText, { color: colors.textMuted }]}>
                                Belum punya akun?{' '}
                            </Text>
                            <Link href="/(auth)/register" asChild>
                                <Pressable>
                                    <Text style={[styles.linkText, { color: colors.primary }]}>
                                        Daftar sekarang
                                    </Text>
                                </Pressable>
                            </Link>
                        </View>
                    </View>

                    {showServerConfig && (
                        <View
                            style={[
                                styles.serverCard,
                                { backgroundColor: colors.surface, borderColor: colors.border },
                            ]}
                        >
                            <View style={styles.serverHeader}>
                                <Server size={15} color={colors.primary} />
                                <Text style={[styles.serverTitle, { color: colors.text }]}>
                                    Endpoint Server API
                                </Text>
                            </View>
                            <TextInput
                                value={apiUrl}
                                onChangeText={setApiUrl}
                                placeholder={DEFAULT_API_BASE_URL}
                                placeholderTextColor={colors.textFaint}
                                autoCapitalize="none"
                                style={[
                                    styles.input,
                                    {
                                        backgroundColor: colors.surfaceAlt,
                                        borderColor: colors.border,
                                        color: colors.text,
                                        fontSize: 12.5,
                                    },
                                ]}
                            />
                            <View style={styles.serverActions}>
                                <Pressable
                                    onPress={() => {
                                        setApiUrl(DEFAULT_API_BASE_URL);
                                        setApiBaseUrl(DEFAULT_API_BASE_URL);
                                        setServerSavedMsg('Direset ke produksi.');
                                    }}
                                >
                                    <Text style={{ fontSize: 12, color: colors.textMuted, fontWeight: '600' }}>
                                        Reset Default
                                    </Text>
                                </Pressable>
                                <Pressable
                                    onPress={handleSaveServerUrl}
                                    style={[styles.saveServerBtn, { backgroundColor: colors.primaryLight }]}
                                >
                                    <Text style={{ fontSize: 12, color: colors.primary, fontWeight: '700' }}>
                                        Simpan URL
                                    </Text>
                                </Pressable>
                            </View>
                            {serverSavedMsg ? (
                                <Text style={{ fontSize: 11.5, color: colors.emerald, marginTop: 6, fontWeight: '600' }}>
                                    {serverSavedMsg}
                                </Text>
                            ) : null}
                        </View>
                    )}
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
        gap: 8,
        marginBottom: 16,
    },
    iconBtn: {
        width: 40,
        height: 40,
        borderRadius: 14,
        borderWidth: 1,
        alignItems: 'center',
        justifyContent: 'center',
    },
    logoWrap: {
        alignItems: 'center',
        marginBottom: 22,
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
        marginBottom: 12,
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
        marginTop: 6,
    },
    passwordHeader: {
        flexDirection: 'row',
        alignItems: 'flex-end',
        justifyContent: 'space-between',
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
    serverCard: {
        marginTop: 14,
        borderRadius: 18,
        borderWidth: 1,
        padding: 14,
    },
    serverHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        marginBottom: 8,
    },
    serverTitle: {
        fontSize: 12.5,
        fontWeight: '800',
    },
    serverActions: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginTop: 10,
    },
    saveServerBtn: {
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 10,
    },
});
