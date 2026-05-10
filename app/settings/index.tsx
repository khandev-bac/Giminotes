import React from "react";
import {
    View,
    Text,
    TouchableOpacity,
    ScrollView,
    Alert,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { useAuthStore } from "@/store/useAuthStore";
import { authService } from "@/service/auth/authService";

const SettingsScreen = () => {
    const { user } = useAuthStore();

    const handleLogout = () => {
        Alert.alert(
            "Logout",
            "Are you sure you want to log out?",
            [
                { text: "Cancel", style: "cancel" },
                {
                    text: "Logout",
                    style: "destructive",
                    onPress: async () => {
                        await authService.logout();
                        router.replace("/auth");
                    },
                },
            ]
        );
    };

    const settings = [
        {
            section: "General",
            items: [
                {
                    title: "Appearance",
                    value: "Dark",
                    icon: "moon-outline",
                },
                {
                    title: "Notifications",
                    icon: "notifications-outline",
                },
                {
                    title: "Language",
                    value: "English",
                    icon: "language-outline",
                },
            ],
        },
        {
            section: "Workspace",
            items: [
                {
                    title: "AI Assistant",
                    value: "Enabled",
                    icon: "sparkles-outline",
                },
                {
                    title: "Recording Limit",
                    value: "Free Plan",
                    icon: "mic-outline",
                },
                {
                    title: "Storage",
                    value: "1.2 GB",
                    icon: "folder-outline",
                },
            ],
        },
        {
            section: "Account",
            items: [
                {
                    title: "Manage Subscription",
                    value: "Free",
                    icon: "diamond-outline",
                },
                {
                    title: "Privacy",
                    icon: "shield-checkmark-outline",
                },
                {
                    title: "Logout",
                    icon: "log-out-outline",
                    danger: true,
                    onPress: handleLogout,
                },
            ],
        },
    ];

    const Row = ({ item }: { item: any }) => {
        return (
            <TouchableOpacity
                activeOpacity={0.85}
                onPress={item.onPress}
                className={`flex-row items-center px-4 py-4 rounded-[24px] mb-3 ${item.danger
                    ? "bg-red-500/5 border border-red-500/10"
                    : "bg-zinc-900 border border-zinc-800"
                    }`}
            >
                {/* Icon */}
                <View
                    className={`w-11 h-11 rounded-2xl items-center justify-center ${item.danger
                        ? "bg-red-500/10"
                        : "bg-zinc-800"
                        }`}
                >
                    <Ionicons
                        name={item.icon}
                        size={18}
                        color={item.danger ? "#ef4444" : "white"}
                    />
                </View>

                {/* Content */}
                <View className="flex-1 ml-4">
                    <Text
                        className={`text-[15px] font-semibold tracking-tight ${item.danger ? "text-red-400" : "text-white"
                            }`}
                    >
                        {item.title}
                    </Text>

                    {item.value && (
                        <Text className="text-zinc-500 text-[13px] mt-0.5">
                            {item.value}
                        </Text>
                    )}
                </View>

                {/* Arrow */}
                <View className="w-8 h-8 rounded-full bg-zinc-800 items-center justify-center">
                    <Ionicons
                        name="chevron-forward"
                        size={14}
                        color="#71717a"
                    />
                </View>
            </TouchableOpacity>
        );
    };

    return (
        <View className="flex-1 bg-black">
            {/* Header */}
            <View className="px-6 pt-16 pb-8 flex-row items-center justify-between">
                <Text className="text-white text-[34px] font-bold tracking-tight">
                    Settings
                </Text>

                <TouchableOpacity
                    activeOpacity={0.8}
                    onPress={() => router.back()}
                    className="w-11 h-11 rounded-full bg-zinc-900 border border-zinc-800 items-center justify-center"
                >
                    <Ionicons
                        name="close"
                        size={20}
                        color="white"
                    />
                </TouchableOpacity>
            </View>

            <ScrollView
                showsVerticalScrollIndicator={false}
                contentContainerStyle={{
                    paddingHorizontal: 20,
                    paddingBottom: 140,
                }}
            >
                {/* Profile */}
                <View className="bg-zinc-900 border border-zinc-800 rounded-[32px] p-5 mb-10">
                    <View className="flex-row items-center">
                        {/* Avatar */}
                        <View className="w-16 h-16 rounded-[22px] bg-zinc-800 items-center justify-center">
                            <Ionicons
                                name="person"
                                size={28}
                                color="white"
                            />
                        </View>

                        {/* User */}
                        <View className="ml-4 flex-1">
                            <Text className="text-white text-[18px] font-semibold tracking-tight">
                                {user?.name || "Guest"}
                            </Text>

                            <Text className="text-zinc-500 text-[13px] mt-1">
                                {user?.email || "No email provided"}
                            </Text>
                        </View>

                        {/* Plan */}
                        <View className="px-3 py-2 rounded-full bg-yellow-500/10 border border-yellow-500/20">
                            <Text className="text-yellow-400 text-[12px] font-semibold">
                                FREE
                            </Text>
                        </View>
                    </View>
                </View>

                {/* Sections */}
                {settings.map((section) => (
                    <View
                        key={section.section}
                        className="mb-8"
                    >
                        {/* Title */}
                        <Text className="text-zinc-500 text-[13px] font-semibold uppercase tracking-widest mb-4 px-1">
                            {section.section}
                        </Text>

                        {/* Items */}
                        <View>
                            {section.items.map((item) => (
                                <Row
                                    key={item.title}
                                    item={item}
                                />
                            ))}
                        </View>
                    </View>
                ))}
            </ScrollView>
        </View>
    );
};

export default SettingsScreen;