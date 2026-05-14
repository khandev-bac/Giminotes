import React, {
    memo,
    useEffect,
    useMemo,
    useCallback,
    useState,
    useRef,
} from "react";

import {
    View,
    Text,
    TouchableOpacity,
    ScrollView,
    RefreshControl,
    ActivityIndicator,
    Image,
    Alert,
} from "react-native";

import { Ionicons } from "@expo/vector-icons";

import { router } from "expo-router";

import { useAuthStore } from "@/store/useAuthStore";

import { authService } from "@/service/auth/authService";

import { dictionaryService } from "@/service/dictionary/dictionaryService";


// Row
const Row = memo(
    ({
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

                    <Text className="text-white text-[16px] font-medium tracking-tight">
                        {title}
                    </Text>

                    {!!badge && (

                        <View className="ml-3 bg-emerald-900/60 px-2 py-1 rounded-lg">

                            <Text className="text-emerald-300 text-[10px] font-bold">
                                {badge}
                            </Text>
                        </View>
                    )}
                </View>

                {/* Right */}
                <View className="flex-row items-center">

                    {!!value && (

                        <Text className="text-zinc-400 text-[15px] mr-2">
                            {value}
                        </Text>
                    )}

                    <Ionicons
                        name="chevron-forward"
                        size={16}
                        color="#71717a"
                    />
                </View>
            </TouchableOpacity>
        );
    }
);

const SettingsScreen = () => {

    const {
        user,
        setUser,
        usage,
    } = useAuthStore();

    const [loading,
        setLoading,
    ] = useState(false);

    const [refreshing,
        setRefreshing,
    ] = useState(false);

    const [dictCount,
        setDictCount,
    ] = useState(0);

    // prevent request loop
    const initialized =
        useRef(false);

    // load once
    const loadData =
        useCallback(
            async (
                force = false
            ) => {

                try {

                    if (
                        !force &&
                        initialized.current
                    ) {
                        return;
                    }

                    setLoading(
                        true
                    );

                    initialized.current =
                        true;

                    // parallel
                    const [
                        profile,
                        words,
                        sub,
                        usageData,
                    ] =
                        await Promise.all([
                            authService.getProfile(),
                            dictionaryService.listWords(),
                            authService.getSubscription(),
                            authService.getUsage(),
                        ]);

                    // user
                    if (
                        profile
                    ) {

                        const userData = { ...profile, isPro: sub };
                        setUser(
                            userData
                        );
                    }

                    // dictionary
                    if (
                        Array.isArray(
                            words
                        )
                    ) {

                        setDictCount(
                            words.length
                        );
                    }

                    // usage
                    if (
                        usageData
                    ) {
                        useAuthStore.getState().setUsage(usageData);
                    }

                } catch (
                error
                ) {

                    console.log(
                        "Settings Load Error:",
                        error
                    );

                } finally {

                    setLoading(
                        false
                    );

                    setRefreshing(
                        false
                    );
                }
            },
            [setUser]
        );

    // initial
    useEffect(() => {

        loadData();

    }, []);

    // refresh
    const onRefresh =
        useCallback(
            async () => {

                setRefreshing(
                    true
                );

                initialized.current =
                    false;

                await loadData(
                    true
                );

            },
            []
        );

    // logout
    const handleLogout =
        useCallback(
            async () => {

                try {

                    await authService.logout();

                    router.replace(
                        "/auth"
                    );

                } catch (
                error
                ) {

                    console.log(
                        "Logout Error:",
                        error
                    );
                }

            },
            []
        );

    // back
    const handleBack =
        useCallback(
            () => {

                router.back();

            },
            []
        );

    // app settings
    const settingsApp =
        useMemo(
            () => [

                {
                    title:
                        "Name",

                    value:
                        user?.name ||
                        "Not set",

                    onPress:
                        () =>
                            router.push(
                                "/settings/edit-name"
                            ),
                },

                {
                    title:
                        "Theme",

                    value:
                        "Night",

                    onPress:
                        () => {

                            Alert.alert(
                                "Theme",
                                "Dark mode is active."
                            );
                        },
                },

                {
                    title:
                        "Language",

                    value:
                        user?.language ||
                        "English",

                    onPress:
                        () =>
                            router.push(
                                "/settings/language"
                            ),
                },

                {
                    title:
                        "Dictionary",

                    value:
                        `${dictCount} words`,

                    onPress:
                        () =>
                            router.push(
                                "/dictionary"
                            ),
                },

                {
                    title:
                        "Notifications",

                    value:
                        "Enabled",

                    onPress:
                        () => {

                            Alert.alert(
                                "Notifications",
                                "Coming soon"
                            );
                        },
                },
            ],
            [
                user,
                dictCount,
            ]
        );

    // account settings
    const settingsAccount =
        useMemo(
            () => [

                {
                    title:
                        "Email",

                    value:
                        user?.email ||
                        "Not set",
                },

                {
                    title:
                        "Your plan",

                    value:
                        user?.isPro
                            ? "Pro"
                            : "Free",

                    badge:
                        user?.isPro
                            ? "PRO"
                            : undefined,
                },

                {
                    title:
                        "Usage",

                    value:
                        usage
                            ? `${usage.recordingCount}/4 recordings • ${usage.aiAskCount}/5 AI asks`
                            : "Loading...",

                    onPress:
                        () => {
                            Alert.alert(
                                "Usage Stats",
                                `Recordings: ${usage?.recordingCount || 0} / ${user?.isPro ? "∞" : "4"}\nMinutes: ${usage?.recordingMinutesUsed || 0}\nAI Searches: ${usage?.aiSearchCount || 0} / ${user?.isPro ? "∞" : "10"}\nAI Asks: ${usage?.aiAskCount || 0} / ${user?.isPro ? "∞" : "5"}`
                            );
                        },
                },

                {
                    title:
                        "Logout",

                    onPress:
                        handleLogout,
                },
            ],
            [
                user,
                usage,
            ]
        );

    return (
        <View className="flex-1 bg-black">

            {/* Close */}
            <TouchableOpacity
                activeOpacity={0.85}
                onPress={handleBack}
                className="absolute top-14 right-6 z-50 w-12 h-12 rounded-full bg-zinc-900 items-center justify-center"
            >

                <Ionicons
                    name="close"
                    size={22}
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
                <View className="items-center pt-28">

                    <View className="w-32 h-32 rounded-[38px] bg-zinc-900 overflow-hidden items-center justify-center">

                        {user?.picture ? (

                            <Image
                                source={{
                                    uri: user.picture,
                                }}
                                className="w-full h-full"
                                resizeMode="cover"
                            />

                        ) : (

                            <Ionicons
                                name="person-outline"
                                size={70}
                                color="white"
                            />
                        )}
                    </View>

                    {/* Loading */}
                    {loading && (

                        <ActivityIndicator
                            style={{
                                marginTop: 16,
                            }}
                            color="white"
                        />
                    )}

                    {/* Name */}
                    <Text className="text-white text-[28px] font-bold mt-6 tracking-tight">

                        {user?.name ||
                            "User"}
                    </Text>

                    {/* Email */}
                    <Text className="text-zinc-500 text-[15px] mt-2">

                        {user?.email ||
                            "No email"}
                    </Text>
                </View>

                {/* APP */}
                <View className="px-5 mt-14">

                    <Text className="text-zinc-500 text-[13px] font-semibold mb-4 tracking-[1px]">
                        APP
                    </Text>

                    <View className="bg-zinc-950 rounded-[28px] px-5">

                        {settingsApp.map(
                            (
                                item
                            ) => (

                                <Row
                                    key={
                                        item.title
                                    }
                                    title={
                                        item.title
                                    }
                                    value={
                                        item.value
                                    }
                                    badge={
                                        item.badge
                                    }
                                    onPress={
                                        item.onPress
                                    }
                                />
                            )
                        )}
                    </View>
                </View>

                {/* ACCOUNT */}
                <View className="px-5 mt-12">

                    <Text className="text-zinc-500 text-[13px] font-semibold mb-4 tracking-[1px]">
                        ACCOUNT
                    </Text>

                    <View className="bg-zinc-950 rounded-[28px] px-5">

                        {settingsAccount.map(
                            (
                                item
                            ) => (

                                <Row
                                    key={
                                        item.title
                                    }
                                    title={
                                        item.title
                                    }
                                    value={
                                        item.value
                                    }
                                    badge={
                                        item.badge
                                    }
                                    onPress={
                                        item.onPress
                                    }
                                />
                            )
                        )}
                    </View>
                </View>
            </ScrollView>
        </View>
    );
};

export default memo(
    SettingsScreen
);