import React from "react";

import {
    View,
    Text,
    TouchableOpacity,
} from "react-native";

import { BlurView } from "expo-blur";

import { Ionicons } from "@expo/vector-icons";

interface FloatingRecorderProps {
    onPressInput?: () => void;
    onPressRecord?: () => void;

    placeholder?: string;

    isRecording?: boolean;

    showAskButton?: boolean;
}

const FloatingRecorder: React.FC<
    FloatingRecorderProps
> = ({
    onPressInput,
    onPressRecord,
    placeholder = "Ask anything",
    isRecording = false,

    showAskButton = true,
}) => {
        return (
            <View className="absolute bottom-6 left-4 right-4 flex-row items-center justify-end">
                {/* Ask Anything */}
                {showAskButton && (
                    <TouchableOpacity
                        activeOpacity={0.9}
                        onPress={onPressInput}
                        className="flex-1 mr-3 overflow-hidden rounded-full"
                    >
                        <BlurView
                            intensity={40}
                            tint="dark"
                            className="h-[58px] border border-white/10 rounded-full px-5 flex-row items-center bg-white/5"
                        >
                            {/* AI Icon */}
                            <View className="w-8 h-8 rounded-full bg-white/10 items-center justify-center">
                                <Ionicons
                                    name="sparkles"
                                    size={15}
                                    color="white"
                                />
                            </View>


                            <Text className="text-zinc-300 text-[16px] font-medium ml-3 tracking-tight">
                                {placeholder}
                            </Text>
                        </BlurView>
                    </TouchableOpacity>
                )}


                <TouchableOpacity
                    activeOpacity={0.9}
                    onPress={onPressRecord}
                    className="w-[68px] h-[68px] rounded-full bg-white items-center justify-center"
                >
                    s
                    <View
                        className={`w-[58px] h-[58px] rounded-full items-center justify-center ${isRecording
                            ? "bg-red-500"
                            : "bg-red-500"
                            }`}
                    >
                        {isRecording ? (
                            <View className="w-4 h-4 rounded-[5px] bg-white" />
                        ) : (
                            <Ionicons
                                name="mic"
                                size={20}
                                color="white"
                            />
                        )}
                    </View>
                </TouchableOpacity>
            </View>
        );
    };

export default FloatingRecorder;