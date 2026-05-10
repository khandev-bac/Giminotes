import React, { useState } from "react";
import {
    View,
    Text,
    TouchableOpacity,
    ActivityIndicator,
    Alert,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { authService } from "@/service/auth/authService";
import { useRouter } from "expo-router";

export default function Authentication() {
    const [loading, setLoading] = useState(false);
    const router = useRouter();

    const handleGoogleLogin = async () => {
        setLoading(true);
        try {
            const result = await authService.loginWithGoogle();
            if (result.success) {
                router.replace("/");
            } else {
                Alert.alert("Login Failed", result.message || "Something went wrong");
            }
        } catch (error: any) {
            Alert.alert("Error", error.message || "An unexpected error occurred");
        } finally {
            setLoading(false);
        }
    };

    return (
        <View className="flex-1 bg-black px-6 justify-between py-20">
            {/* Top */}
            <View className="items-center mt-20">
                {/* Logo */}
                <View className="w-24 h-24 rounded-[32px] bg-zinc-900 border border-zinc-800 items-center justify-center">
                    <Ionicons
                        name="document-text"
                        size={42}
                        color="white"
                    />
                </View>

                {/* Title */}
                <Text className="text-white text-[38px] font-bold tracking-tight mt-8">
                    Giminotes
                </Text>

                {/* Subtitle */}
                <Text className="text-zinc-500 text-[15px] text-center mt-3 leading-6 px-6">
                    Capture thoughts, record ideas,
                    and organize your life beautifully.
                </Text>
            </View>

            {/* Bottom */}
            <View>
                {/* Google Button */}
                <TouchableOpacity
                    activeOpacity={0.9}
                    disabled={loading}
                    onPress={handleGoogleLogin}
                    className="h-[64px] rounded-full bg-white flex-row items-center justify-center"
                    style={{
                        shadowColor: "#000",
                        shadowOffset: {
                            width: 0,
                            height: 8,
                        },
                        shadowOpacity: 0.2,
                        shadowRadius: 12,
                        elevation: 10,
                    }}
                >
                    {loading ? (
                        <ActivityIndicator color="black" />
                    ) : (
                        <>
                            {/* Google Icon */}
                            <View className="w-9 h-9 rounded-full bg-zinc-100 items-center justify-center mr-3">
                                <Text className="text-black text-lg font-bold">
                                    G
                                </Text>
                            </View>

                            <Text className="text-black text-[16px] font-semibold tracking-tight">
                                Continue with Google
                            </Text>
                        </>
                    )}
                </TouchableOpacity>

                {/* Terms */}
                <Text className="text-zinc-600 text-[12px] text-center mt-5 leading-5 px-5">
                    By continuing you agree to our Terms
                    of Service and Privacy Policy.
                </Text>
            </View>
        </View>
    );
}
