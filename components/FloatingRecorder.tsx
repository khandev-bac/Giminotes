import React, { memo } from "react";

import {
    View,
    Text,
    Pressable,
} from "react-native";

import { BlurView } from "expo-blur";

import { Ionicons } from "@expo/vector-icons";

interface FloatingRecorderProps {
    onPressInput?: () => void;

    onPressRecord?: () => void;

    placeholder?: string;

    isRecording?: boolean;

    showAskButton?: boolean;

    hidden?: boolean;
}

const FloatingRecorderComponent: React.FC<
    FloatingRecorderProps
> = ({
    onPressInput,
    onPressRecord,
    placeholder = "Ask anything",
    isRecording = false,
    showAskButton = true,
    hidden = false,
}) => {

        // hide completely
        if (hidden) {
            return null;
        }

        return (
            <View
                pointerEvents="box-none"
                style={{
                    position: "absolute",
                    bottom: 24,
                    left: 16,
                    right: 16,
                    zIndex: 9999,
                    elevation: 999,
                }}
                className="flex-row items-center justify-end"
            >
                {/* Ask */}
                {showAskButton && (
                    <Pressable
                        onPress={onPressInput}
                        style={{
                            flex: 1,
                            marginRight: 12,
                            borderRadius: 999,
                            overflow: "hidden",
                        }}
                    >
                        <BlurView
                            intensity={25}
                            tint="dark"
                            className="h-[58px] rounded-full border border-white/10 px-5 flex-row items-center bg-black/40"
                        >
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
                    </Pressable>
                )}

                {/* Record */}
                <Pressable
                    onPress={onPressRecord}
                    style={{
                        width: 68,
                        height: 68,
                        borderRadius: 999,
                        justifyContent:
                            "center",
                        alignItems:
                            "center",
                        backgroundColor:
                            "white",
                    }}
                >
                    <View className="w-[58px] h-[58px] rounded-full bg-red-500 items-center justify-center">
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
                </Pressable>
            </View>
        );
    };

const FloatingRecorder = memo(
    FloatingRecorderComponent
);

export default FloatingRecorder;