import React from 'react';
import { Tabs } from 'expo-router';
import {
    BarChart3,
    CalendarCheck,
    CheckSquare,
    User,
    Wallet,
} from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../../src/context/ThemeContext';

export default function TabsLayout() {
    const { colors } = useTheme();
    const insets = useSafeAreaInsets();

    return (
        <Tabs
            screenOptions={{
                headerShown: false,
                tabBarActiveTintColor: colors.primary,
                tabBarInactiveTintColor: colors.textFaint,
                tabBarStyle: {
                    backgroundColor: colors.tabBar,
                    borderTopColor: colors.border,
                    borderTopWidth: 1,
                    height: 58 + Math.max(insets.bottom, 6),
                    paddingBottom: Math.max(insets.bottom, 6),
                    paddingTop: 6,
                },
                tabBarLabelStyle: {
                    fontSize: 10.5,
                    fontWeight: '700',
                },
            }}
        >
            <Tabs.Screen
                name="today"
                options={{
                    title: 'Hari Ini',
                    tabBarIcon: ({ color, size }) => (
                        <CalendarCheck size={size - 2} color={color} strokeWidth={2.2} />
                    ),
                }}
            />
            <Tabs.Screen
                name="tasks"
                options={{
                    title: 'Tugas',
                    tabBarIcon: ({ color, size }) => (
                        <CheckSquare size={size - 2} color={color} strokeWidth={2.2} />
                    ),
                }}
            />
            <Tabs.Screen
                name="finance"
                options={{
                    title: 'Keuangan',
                    tabBarIcon: ({ color, size }) => (
                        <Wallet size={size - 2} color={color} strokeWidth={2.2} />
                    ),
                }}
            />
            <Tabs.Screen
                name="stats"
                options={{
                    title: 'Statistik',
                    tabBarIcon: ({ color, size }) => (
                        <BarChart3 size={size - 2} color={color} strokeWidth={2.2} />
                    ),
                }}
            />
            <Tabs.Screen
                name="profile"
                options={{
                    title: 'Profil',
                    tabBarIcon: ({ color, size }) => (
                        <User size={size - 2} color={color} strokeWidth={2.2} />
                    ),
                }}
            />
            <Tabs.Screen
                name="habits"
                options={{
                    href: null,
                }}
            />
        </Tabs>
    );
}
