import React, { useState, useCallback } from "react";
import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    KeyboardAvoidingView,
    Platform,
    Alert,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { useAuthStore } from "@/store/useAuthStore";
import { authService } from "@/service/auth/authService";
import { useApi } from "@/hooks/useApi";
import Main from "@/components/Main";

export default function EditNameScreen() {
    const { user } = useAuthStore();
    const [name, setName] = useState(user?.name || "");

    const onSuccess = useCallback(() => {
        router.back();
    }, []);

    const { loading, execute: updateName } = useApi(authService.updateProfile, {
        successMessage: "Name updated successfully",
        onSuccess: onSuccess,
    });

    const handleSave = async () => {
        if (!name.trim()) {
            Alert.alert("Invalid", "Please enter a valid name");
            return;
        }
        await updateName({ name: name.trim() });
    };

    return (
        <Main>
            {/* Header */}
            <View className="px-5 pt-8 pb-5 border-b border-zinc-900">
                <View className="flex-row items-center justify-between">
                    <TouchableOpacity
                        activeOpacity={0.8}
                        onPress={() => router.back()}
                    >
                        <Text className="text-zinc-400 text-[18px] font-medium">
                            Cancel
                        </Text>
                    </TouchableOpacity>

                    <Text className="text-white text-[18px] font-semibold">
                        Edit Name
                    </Text>

                    <TouchableOpacity
                        activeOpacity={0.8}
                        onPress={handleSave}
                        disabled={loading}
                    >
                        <Text className={`text-[18px] font-semibold ${loading ? 'text-zinc-600' : 'text-blue-500'}`}>
                            {loading ? "Saving..." : "Save"}
                        </Text>
                    </TouchableOpacity>
                </View>
            </View>

            {/* Input */}
            <View className="px-5 pt-8">
                <TextInput
                    value={name}
                    onChangeText={setName}
                    placeholder="Your name"
                    placeholderTextColor="#52525b"
                    autoFocus
                    className="text-white text-[22px] font-bold tracking-tight border-b border-zinc-800 pb-3"
                    style={{ padding: 0 }}
                />
                <Text className="text-zinc-500 text-[14px] mt-3">
                    This is the name displayed on your profile.
                </Text>
            </View>
        </Main>
    );
}
