import React from "react";
import {
    View,
    Text,
    TouchableOpacity,
    ScrollView,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";

const settingsApp = [
    {
        title: "Name",
        value: "Khan K",
    },
    {
        title: "About",
    },
    {
        title: "Theme",
        value: "Night",
    },
    {
        title: "Language",
        value: "Detect language",
    },
    {
        title: "Names to remember",
    },
    {
        title: "Notifications",
    },
    {
        title: "WhatsApp",
    },
    {
        title: "Calendar",
    },
    {
        title: "Cache",
        badge: "NEW",
    },
];

const settingsAccount = [
    {
        title: "Email",
        value: "khankore3@gmail.com",
    },
    {
        title: "Change password",
    },
    {
        title: "Your plan",
        value: "Free",
    },
];

const Row = ({
    title,
    value,
    badge,
}: {
    title: string;
    value?: string;
    badge?: string;
}) => {
    return (
        <TouchableOpacity
            activeOpacity={0.8}
            className="flex-row items-center justify-between py-5 border-b border-zinc-800"
        >
            {/* Left */}
            <View className="flex-row items-center">
                <Text className="text-white text-[18px] font-medium tracking-tight">
                    {title}
                </Text>

                {badge ? (
                    <View className="ml-3 bg-emerald-900/60 px-2 py-1 rounded-lg">
                        <Text className="text-emerald-300 text-[11px] font-bold">
                            {badge}
                        </Text>
                    </View>
                ) : null}
            </View>

            {/* Right */}
            <View className="flex-row items-center">
                {value ? (
                    <Text className="text-zinc-400 text-[18px] mr-2">
                        {value}
                    </Text>
                ) : null}

                <Ionicons
                    name="chevron-forward"
                    size={18}
                    color="#71717a"
                />
            </View>
        </TouchableOpacity>
    );
};

export default function SettingsScreen() {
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
            >
                {/* Top */}
                <View className="items-center pt-32">
                    {/* Avatar */}
                    <View className="w-40 h-40 rounded-[48px] bg-zinc-900 items-center justify-center">
                        <Ionicons
                            name="happy-outline"
                            size={90}
                            color="white"
                        />
                    </View>
                </View>

                {/* APP */}
                <View className="px-5 mt-14">
                    <Text className="text-zinc-500 text-[15px] font-semibold mb-4 tracking-wide">
                        APP
                    </Text>

                    <View className="bg-zinc-950 rounded-[30px] px-5">
                        {settingsApp.map((item, index) => (
                            <View
                                key={item.title}
                                className={
                                    index === settingsApp.length - 1
                                        ? ""
                                        : ""
                                }
                            >
                                <Row
                                    title={item.title}
                                    value={item.value}
                                    badge={item.badge}
                                />
                            </View>
                        ))}
                    </View>
                </View>

                {/* ACCOUNT */}
                <View className="px-5 mt-12">
                    <Text className="text-zinc-500 text-[15px] font-semibold mb-4 tracking-wide">
                        ACCOUNT
                    </Text>

                    <View className="bg-zinc-950 rounded-[30px] px-5">
                        {settingsAccount.map((item) => (
                            <Row
                                key={item.title}
                                title={item.title}
                                value={item.value}
                            />
                        ))}
                    </View>
                </View>
            </ScrollView>
        </View>
    );
}