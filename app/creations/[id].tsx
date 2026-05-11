import React from "react";

import {
    View,
    Text,
    TouchableOpacity,
    ScrollView,
} from "react-native";

import {
    Ionicons,
} from "@expo/vector-icons";

import * as Clipboard from "expo-clipboard";

import {
    router,
    useLocalSearchParams,
} from "expo-router";

import Button from "@/components/button";

const CreationReadScreen = () => {
    const {
        content,
        title,
    } = useLocalSearchParams();

    const handleCopy = async () => {
        await Clipboard.setStringAsync(
            content as string
        );
    };

    return (
        <View className="flex-1 bg-black">
            {/* Header */}
            <View className="px-5 pt-16 flex-row items-center justify-between">
                <Text className="text-zinc-500 text-[15px]">
                    AI creation
                </Text>

                <TouchableOpacity
                    activeOpacity={0.8}
                    onPress={() =>
                        router.back()
                    }
                    className="w-12 h-12 rounded-full bg-zinc-900 items-center justify-center"
                >
                    <Ionicons
                        name="close"
                        size={22}
                        color="white"
                    />
                </TouchableOpacity>
            </View>

            {/* Content */}
            <ScrollView
                showsVerticalScrollIndicator={
                    false
                }
                contentContainerStyle={{
                    paddingHorizontal: 20,
                    paddingTop: 26,
                    paddingBottom: 180,
                }}
            >
                {/* Title */}
                <Text className="text-white text-[22px] font-bold tracking-tight mb-8">
                    {title}
                </Text>

                {/* Body */}
                <Text className="text-white text-[18px] leading-[38px] tracking-tight">
                    {content}
                </Text>
            </ScrollView>

            {/* Copy Button */}
            <View className="absolute bottom-8 left-5 right-5">
                <Button
                    title="Copy Creation"
                    onPress={handleCopy}
                    color="bg-white"
                    textColor="text-black"
                    size="lg"
                    rightIcon={
                        <Ionicons
                            name="copy-outline"
                            size={18}
                            color="black"
                        />
                    }
                />
            </View>
        </View>
    );
};

export default CreationReadScreen;