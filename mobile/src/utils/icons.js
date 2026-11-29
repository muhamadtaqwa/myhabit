import React from 'react';
import {
    Activity,
    Apple,
    Bike,
    BookOpen,
    Brain,
    Briefcase,
    Calendar,
    Check,
    CheckCircle2,
    Clock,
    Code,
    Coffee,
    Compass,
    Droplets,
    Dumbbell,
    Flame,
    Folder,
    Footprints,
    Heart,
    HeartPulse,
    Laptop,
    Moon,
    Pencil,
    Smile,
    Sparkles,
    Sun,
    SunMedium,
    Target,
    Utensils,
    Wallet,
    Zap,
} from 'lucide-react-native';

export const HABIT_ICONS = [
    { name: 'Check', label: 'Centang', icon: Check },
    { name: 'Dumbbell', label: 'Olahraga', icon: Dumbbell },
    { name: 'Footprints', label: 'Jalan Kaki', icon: Footprints },
    { name: 'Bike', label: 'Bersepeda', icon: Bike },
    { name: 'Droplets', label: 'Minum Air', icon: Droplets },
    { name: 'BookOpen', label: 'Membaca', icon: BookOpen },
    { name: 'Pencil', label: 'Menulis', icon: Pencil },
    { name: 'Code', label: 'Coding', icon: Code },
    { name: 'Laptop', label: 'Belajar', icon: Laptop },
    { name: 'Brain', label: 'Fokus', icon: Brain },
    { name: 'Heart', label: 'Kesehatan', icon: Heart },
    { name: 'HeartPulse', label: 'Kebugaran', icon: HeartPulse },
    { name: 'Apple', label: 'Nutrisi', icon: Apple },
    { name: 'Utensils', label: 'Makan', icon: Utensils },
    { name: 'Coffee', label: 'Istirahat', icon: Coffee },
    { name: 'Moon', label: 'Tidur', icon: Moon },
    { name: 'Sun', label: 'Pagi', icon: Sun },
    { name: 'Wallet', label: 'Finansial', icon: Wallet },
    { name: 'Target', label: 'Target', icon: Target },
    { name: 'Zap', label: 'Energi', icon: Zap },
    { name: 'Sparkles', label: 'Kebersihan', icon: Sparkles },
    { name: 'Compass', label: 'Spiritual', icon: Compass },
];

export const ICON_MAP = HABIT_ICONS.reduce((acc, curr) => {
    acc[curr.name] = curr.icon;
    return acc;
}, {
    CheckCircle2,
    Calendar,
    Clock,
    SunMedium,
    Folder,
    Flame,
    Activity,
    Briefcase,
    Smile,
});

export const COLOR_PALETTE = [
    { name: 'Sky', value: '#0284c7' },
    { name: 'Blue', value: '#2563eb' },
    { name: 'Emerald', value: '#10b981' },
    { name: 'Purple', value: '#8b5cf6' },
    { name: 'Amber', value: '#f59e0b' },
    { name: 'Rose', value: '#f43f5e' },
    { name: 'Cyan', value: '#06b6d4' },
    { name: 'Slate', value: '#64748b' },
];

export const TIME_OPTIONS = [
    { id: 'anytime', label: 'Kapan Saja', icon: Clock },
    { id: 'morning', label: 'Pagi', icon: Sun },
    { id: 'afternoon', label: 'Siang', icon: SunMedium },
    { id: 'evening', label: 'Malam', icon: Moon },
];

export function HabitIcon({ name, size = 18, color = '#0284c7', strokeWidth = 2.2 }) {
    const Component = ICON_MAP[name] || Check;
    return <Component size={size} color={color} strokeWidth={strokeWidth} />;
}
