import React, { useEffect, useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { LogOut, Moon, Server, SlidersHorizontal, Sun, User as UserIcon } from 'lucide-react-native';
import { profileApi } from '../../src/api/endpoints';
import { useAuth } from '../../src/context/AuthContext';
import { useTheme } from '../../src/context/ThemeContext';
import {
    DEFAULT_API_BASE_URL,
    getApiBaseUrl,
    setApiBaseUrl,
} from '../../src/constants/config';

export default function ProfileScreen() {
    const router = useRouter();
    const { user, setUser, signOut } = useAuth();
    const { colors, isDark, toggleTheme } = useTheme();

    const [name, setName] = useState(user?.name || '');
    const [email, setEmail] = useState(user?.email || '');
    const [savingProfile, setSavingProfile] = useState(false);

    const [currentPassword, setCurrentPassword] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [savingPassword, setSavingPassword] = useState(false);

    const [apiUrl, setApiUrl] = useState(DEFAULT_API_BASE_URL);

    useEffect(() => {
        setName(user?.name || '');
        setEmail(user?.email || '');
        getApiBaseUrl().then(setApiUrl);
    }, [user]);

    const handleSaveProfile = async () => {
        if (!name.trim() || !email.trim()) {
            Alert.alert('Validasi', 'Nama dan email wajib diisi.');
            return;
        }
        setSavingProfile(true);
        try {
            const res = await profileApi.updateProfile({ name: name.trim(), email: email.trim() });
            setUser(res.user);
            Alert.alert('Berhasil', res.message || 'Profil diperbarui.');
        } catch (err) {
            Alert.alert('Gagal', err.message || 'Tidak dapat memperbarui profil.');
        } finally {
            setSavingProfile(false);
        }
    };

    const handleChangePassword = async () => {
        if (!currentPassword || !newPassword || !confirmPassword) {
            Alert.alert('Validasi', 'Semua kolom kata sandi wajib diisi.');
            return;
        }
        setSavingPassword(true);
        try {
            const res = await profileApi.updatePassword({
                current_password: currentPassword,
                password: newPassword,
                password_confirmation: confirmPassword,
            });
            setCurrentPassword('');
            setNewPassword('');
            setConfirmPassword('');
            Alert.alert('Berhasil', res.message || 'Kata sandi diperbarui.');
        } catch (err) {
            Alert.alert('Gagal', err.message || 'Gagal mengganti kata sandi.');
        } finally {
            setSavingPassword(false);
        }
    };

    const handleSaveApiUrl = async () => {
        const saved = await setApiBaseUrl(apiUrl);
        setApiUrl(saved);
        Alert.alert('Server API Disimpan', `Endpoint aktif: ${saved}`);
    };

    const handleLogout = () => {
        Alert.alert('Keluar Akun', 'Yakin ingin keluar dari akun ini?', [
            { text: 'Batal', style: 'cancel' },
            { text: 'Keluar', style: 'destructive', onPress: signOut },
        ]);
    };

    return (
        <SafeAreaView edges={['top']} style={[styles.safe, { backgroundColor: colors.background }]}>
            <View style={styles.header}>
                <LinearGradient colors={['#2563eb', '#0ea5e9']} style={styles.headerIcon}>
                    <UserIcon size={20} color="#ffffff" strokeWidth={2.4} />
                </LinearGradient>
                <View>
                    <Text style={[styles.title, { color: colors.text }]}>Profil & Pengaturan</Text>
                    <Text style={[styles.subtitle, { color: colors.textMuted }]}>
                        Kelola akun, tema aplikasi, dan koneksi server
                    </Text>
                </View>
            </View>

            <ScrollView contentContainerStyle={styles.scrollBody} showsVerticalScrollIndicator={false}>
                {/* Theme Switch Card */}
                <Pressable
                    onPress={toggleTheme}
                    style={[
                        styles.themeCard,
                        { backgroundColor: colors.surface, borderColor: colors.border },
                    ]}
                >
                    <View style={styles.themeLeft}>
                        <View
                            style={[
                                styles.themeIconBox,
                                { backgroundColor: isDark ? colors.amberSoft : colors.primaryLight },
                            ]}
                        >
                            {isDark ? (
                                <Sun size={18} color={colors.amber} />
                            ) : (
                                <Moon size={18} color={colors.primary} />
                            )}
                        </View>
                        <View>
                            <Text style={[styles.cardTitle, { color: colors.text }]}>
                                Tema Tampilan
                            </Text>
                            <Text style={{ fontSize: 12, color: colors.textMuted }}>
                                Mode aktif: {isDark ? 'Gelap (Dark Mode)' : 'Terang (Light Mode)'}
                            </Text>
                        </View>
                    </View>
                    <Text style={{ fontSize: 12.5, fontWeight: '800', color: colors.primary }}>
                        Ganti
                    </Text>
                </Pressable>

                {/* Quick Access: Kelola Kebiasaan */}
                <Pressable
                    onPress={() => router.push('/(tabs)/habits')}
                    style={[
                        styles.themeCard,
                        { backgroundColor: colors.surface, borderColor: colors.border },
                    ]}
                >
                    <View style={styles.themeLeft}>
                        <View
                            style={[
                                styles.themeIconBox,
                                { backgroundColor: colors.primaryLight },
                            ]}
                        >
                            <SlidersHorizontal size={18} color={colors.primary} />
                        </View>
                        <View>
                            <Text style={[styles.cardTitle, { color: colors.text }]}>
                                Kelola Kebiasaan
                            </Text>
                            <Text style={{ fontSize: 12, color: colors.textMuted }}>
                                Atur habit aktif, edit, dan lihat arsip
                            </Text>
                        </View>
                    </View>
                    <Text style={{ fontSize: 12.5, fontWeight: '800', color: colors.primary }}>
                        Buka
                    </Text>
                </Pressable>

                {/* Edit Profile */}
                <View
                    style={[
                        styles.card,
                        { backgroundColor: colors.surface, borderColor: colors.border },
                    ]}
                >
                    <Text style={[styles.cardTitle, { color: colors.text, marginBottom: 10 }]}>
                        Informasi Profil
                    </Text>
                    <Text style={[styles.label, { color: colors.textSecondary }]}>Nama</Text>
                    <TextInput
                        value={name}
                        onChangeText={setName}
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
                        autoCapitalize="none"
                        keyboardType="email-address"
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
                        onPress={handleSaveProfile}
                        disabled={savingProfile}
                        style={{ marginTop: 14 }}
                    >
                        <LinearGradient colors={['#2563eb', '#0ea5e9']} style={styles.primaryBtn}>
                            {savingProfile ? (
                                <ActivityIndicator color="#ffffff" size="small" />
                            ) : (
                                <Text style={styles.primaryBtnText}>Simpan Profil</Text>
                            )}
                        </LinearGradient>
                    </Pressable>
                </View>

                {/* Change Password */}
                <View
                    style={[
                        styles.card,
                        { backgroundColor: colors.surface, borderColor: colors.border },
                    ]}
                >
                    <Text style={[styles.cardTitle, { color: colors.text, marginBottom: 10 }]}>
                        Ubah Kata Sandi
                    </Text>
                    <Text style={[styles.label, { color: colors.textSecondary }]}>
                        Kata Sandi Saat Ini
                    </Text>
                    <TextInput
                        value={currentPassword}
                        onChangeText={setCurrentPassword}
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
                        Kata Sandi Baru
                    </Text>
                    <TextInput
                        value={newPassword}
                        onChangeText={setNewPassword}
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
                        Konfirmasi Kata Sandi Baru
                    </Text>
                    <TextInput
                        value={confirmPassword}
                        onChangeText={setConfirmPassword}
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
                        onPress={handleChangePassword}
                        disabled={savingPassword}
                        style={{ marginTop: 14 }}
                    >
                        <LinearGradient colors={['#2563eb', '#0ea5e9']} style={styles.primaryBtn}>
                            {savingPassword ? (
                                <ActivityIndicator color="#ffffff" size="small" />
                            ) : (
                                <Text style={styles.primaryBtnText}>Perbarui Kata Sandi</Text>
                            )}
                        </LinearGradient>
                    </Pressable>
                </View>

                {/* Server Endpoint Setting */}
                <View
                    style={[
                        styles.card,
                        { backgroundColor: colors.surface, borderColor: colors.border },
                    ]}
                >
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 8 }}>
                        <Server size={15} color={colors.primary} />
                        <Text style={[styles.cardTitle, { color: colors.text }]}>
                            Server API Backend
                        </Text>
                    </View>
                    <TextInput
                        value={apiUrl}
                        onChangeText={setApiUrl}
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
                            }}
                        >
                            <Text style={{ fontSize: 12, color: colors.textMuted, fontWeight: '600' }}>
                                Reset ke Produksi
                            </Text>
                        </Pressable>
                        <Pressable
                            onPress={handleSaveApiUrl}
                            style={[styles.secondaryBtn, { backgroundColor: colors.primaryLight }]}
                        >
                            <Text style={{ fontSize: 12, color: colors.primary, fontWeight: '700' }}>
                                Simpan URL
                            </Text>
                        </Pressable>
                    </View>
                </View>

                {/* Logout */}
                <Pressable
                    onPress={handleLogout}
                    style={[styles.logoutBtn, { backgroundColor: colors.roseSoft }]}
                >
                    <LogOut size={17} color={colors.rose} />
                    <Text style={[styles.logoutText, { color: colors.rose }]}>Keluar dari Akun</Text>
                </Pressable>
            </ScrollView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    safe: { flex: 1 },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
        paddingHorizontal: 16,
        paddingTop: 10,
        paddingBottom: 12,
    },
    headerIcon: {
        width: 40,
        height: 40,
        borderRadius: 14,
        alignItems: 'center',
        justifyContent: 'center',
    },
    title: { fontSize: 18, fontWeight: '900', letterSpacing: -0.4 },
    subtitle: { fontSize: 12, marginTop: 1 },
    scrollBody: { paddingHorizontal: 16, paddingBottom: 28, gap: 14 },
    themeCard: {
        borderRadius: 18,
        borderWidth: 1,
        padding: 14,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
    },
    themeLeft: { flexDirection: 'row', alignItems: 'center', gap: 12 },
    themeIconBox: {
        width: 38,
        height: 38,
        borderRadius: 12,
        alignItems: 'center',
        justifyContent: 'center',
    },
    card: {
        borderRadius: 20,
        borderWidth: 1,
        padding: 16,
    },
    cardTitle: { fontSize: 14.5, fontWeight: '800' },
    label: { fontSize: 12, fontWeight: '700', marginBottom: 5, marginTop: 8 },
    input: {
        borderWidth: 1,
        borderRadius: 13,
        paddingHorizontal: 13,
        paddingVertical: 10,
        fontSize: 14,
        fontWeight: '500',
    },
    primaryBtn: {
        paddingVertical: 13,
        borderRadius: 14,
        alignItems: 'center',
    },
    primaryBtnText: { color: '#ffffff', fontSize: 13.5, fontWeight: '800' },
    serverActions: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginTop: 10,
    },
    secondaryBtn: {
        paddingHorizontal: 12,
        paddingVertical: 7,
        borderRadius: 10,
    },
    logoutBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8,
        paddingVertical: 14,
        borderRadius: 16,
    },
    logoutText: { fontSize: 14, fontWeight: '800' },
});
