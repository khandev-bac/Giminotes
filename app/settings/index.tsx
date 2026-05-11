import React, { useEffect, useState, useCallback } from "react";
import {
    View,
    Text,
    TouchableOpacity,
    ScrollView,
    RefreshControl,
    ActivityIndicator,
    Image,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { useAuthStore } from "@/store/useAuthStore";
import { authService } from "@/service/auth/authService";

const Row = ({
    title,
    value,
    badge,
    onPress,
}: {
    title: string;
    value?: string;
    badge?: string;
    onPress?: () => void;
}) => {
    return (
        <TouchableOpacity
            activeOpacity={0.82}
            onPress={onPress}
            className="flex-row items-center justify-between py-5 border-b border-zinc-800"
        >
            {/* Left */}
            <View className="flex-row items-center">
                <Text className="text-white text-[17px] font-medium tracking-tight">
                    {title}
                </Text>

                {badge ? (
                    <View className="ml-3 bg-emerald-900/60 px-2 py-1 rounded-lg">
                        <Text className="text-emerald-300 text-[10px] font-bold">
                            {badge}
                        </Text>
                    </View>
                ) : null}
            </View>

            {/* Right */}
            <View className="flex-row items-center">
                {value ? (
                    <Text className="text-zinc-400 text-[17px] mr-2">
                        {value}
                    </Text>
                ) : null}

                <Ionicons
                    name="chevron-forward"
                    size={17}
                    color="#71717a"
                />
            </View>
        </TouchableOpacity>
    );
};

const SettingsScreen = () => {
    const { user, logout: storeLogout } = useAuthStore();
    const [refreshing, setRefreshing] = useState(false);
    const [loading, setLoading] = useState(false);

    const fetchProfile = useCallback(async () => {
        try {
            await authService.getProfile();
        } catch (error) {
            console.error("Failed to fetch profile:", error);
        } finally {
            setRefreshing(false);
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        if (!user) {
            setLoading(true);
            fetchProfile();
        }
    }, [user, fetchProfile]);

    const onRefresh = useCallback(() => {
        setRefreshing(true);
        fetchProfile();
    }, [fetchProfile]);

    const handleLogout = async () => {
        await authService.logout();
        router.replace("/auth");
    };

    const settingsApp = [
        {
            title: "Name",
            value: user?.name || "Not set",
        },
        {
            title: "Theme",
            value: "Night",
        },
        {
            title: "Language",
            value: user?.language || "Detect language",
        },
        {
            title: "Notifications",
        },
    ];

    const settingsAccount = [
        {
            title: "Email",
            value: user?.email || "Not set",
        },
        {
            title: "Your plan",
            value: user?.isPro ? "Pro" : "Free",
        },
        {
            title: "Logout",
            onPress: handleLogout,
        },
    ];

    return (
        <View className="flex-1 bg-black">
            {/* Close */}
            <TouchableOpacity
                activeOpacity={0.8}
                onPress={() => router.back()}
                className="absolute top-14 right-6 z-50 w-14 h-14 rounded-full bg-zinc-800/80 items-center justify-center"
            >
                <Ionicons
                    name="close"
                    size={28}
                    color="white"
                />
            </TouchableOpacity>

            <ScrollView
                showsVerticalScrollIndicator={false}
                contentContainerStyle={{
                    paddingBottom: 80,
                }}
                refreshControl={
                    <RefreshControl
                        refreshing={refreshing}
                        onRefresh={onRefresh}
                        tintColor="white"
                    />
                }
            >
                {/* Avatar */}
                <View className="items-center pt-32">
                    <View className="w-40 h-40 rounded-[48px] bg-zinc-900 items-center justify-center overflow-hidden">
                        {user?.picture ? (
                            <Image 
                                source={{ uri: user.picture }} 
                                className="w-full h-full"
                                resizeMode="cover"
                            />
                        ) : (
                            <Ionicons
                                name="person-outline"
                                size={90}
                                color="white"
                            />
                        )}
                    </View>
                    {loading && (
                        <ActivityIndicator style={{ marginTop: 20 }} color="white" />
                    )}
                </View>

                {/* APP */}
                <View className="px-5 mt-14">
                    <Text className="text-zinc-500 text-[14px] font-semibold mb-4 tracking-wide">
                        APP
                    </Text>

                    <View className="bg-zinc-950 rounded-[30px] px-5">
                        {settingsApp.map((item) => (
                            <Row
                                key={item.title}
                                title={item.title}
                                value={item.value}
                            />
                        ))}
                    </View>
                </View>

                {/* ACCOUNT */}
                <View className="px-5 mt-12">
                    <Text className="text-zinc-500 text-[14px] font-semibold mb-4 tracking-wide">
                        ACCOUNT
                    </Text>

                    <View className="bg-zinc-950 rounded-[30px] px-5">
                        {settingsAccount.map((item) => (
                            <Row
                                key={item.title}
                                title={item.title}
                                value={item.value}
                                onPress={item.onPress}
                            />
                        ))}
                    </View>
                </View>
            </ScrollView>
        </View>
    );
};

export default SettingsScreen;
