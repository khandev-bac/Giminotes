import React, { useState, useCallback } from "react";
import {
    View,
    Text,
    TouchableOpacity,
    FlatList,
    Alert,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { useAuthStore } from "@/store/useAuthStore";
import { authService } from "@/service/auth/authService";
import { useApi } from "@/hooks/useApi";
import Main from "@/components/Main";

const LANGUAGES = [
    { code: "en", name: "English" },
    { code: "es", name: "Spanish" },
    { code: "fr", name: "French" },
    { code: "de", name: "German" },
    { code: "it", name: "Italian" },
    { code: "pt", name: "Portuguese" },
    { code: "zh", name: "Chinese (Simplified)" },
    { code: "zh-TW", name: "Chinese (Traditional)" },
    { code: "ja", name: "Japanese" },
    { code: "ko", name: "Korean" },
    { code: "hi", name: "Hindi" },
    { code: "ar", name: "Arabic" },
    { code: "ru", name: "Russian" },
    { code: "nl", name: "Dutch" },
    { code: "sv", name: "Swedish" },
    { code: "pl", name: "Polish" },
    { code: "tr", name: "Turkish" },
    { code: "vi", name: "Vietnamese" },
    { code: "th", name: "Thai" },
    { code: "id", name: "Indonesian" },
];

export default function LanguageScreen() {
    const { user } = useAuthStore();
    const [selected, setSelected] = useState<string>(user?.language || "en");

    const onSuccess = useCallback(() => {
        router.back();
    }, []);

    const { loading, execute: updateLanguage } = useApi(authService.updateProfile, {
        successMessage: "Language updated",
        onSuccess: onSuccess,
    });

    const handleSelect = async (code: string) => {
        setSelected(code);
        await updateLanguage({ language: code });
    };

    const renderItem = useCallback(({ item }: { item: typeof LANGUAGES[0] }) => {
        const isSelected = selected === item.code;
        return (
            <TouchableOpacity
                activeOpacity={0.7}
                onPress={() => handleSelect(item.code)}
                className="flex-row items-center justify-between py-5 border-b border-zinc-800 px-2"
            >
                <View className="flex-row items-center flex-1">
                    <Text className="text-white text-[17px] font-medium">
                        {item.name}
                    </Text>
                </View>

                {isSelected && (
                    <Ionicons name="checkmark" size={22} color="white" />
                )}
            </TouchableOpacity>
        );
    }, [selected]);

    return (
        <Main>
            {/* Header */}
            <View className="px-5 pt-8 pb-6 border-b border-zinc-900">
                <Text className="text-white text-[28px] font-bold tracking-tight">
                    Language
                </Text>
                <Text className="text-zinc-500 text-[15px] mt-2">
                    Choose your preferred language for transcriptions.
                </Text>
            </View>

            {/* List */}
            <FlatList
                data={LANGUAGES}
                renderItem={renderItem}
                keyExtractor={(item) => item.code}
                showsVerticalScrollIndicator={false}
                contentContainerStyle={{
                    paddingBottom: 140,
                }}
                ListEmptyComponent={
                    loading ? (
                        <View className="flex-1 items-center justify-center pt-20">
                            <ActivityIndicator size="small" color="white" />
                        </View>
                    ) : null
                }
            />
        </Main>
    );
}
