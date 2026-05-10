import React, { useRef, useEffect } from "react";

import {
    View,
    Text,
    TouchableOpacity,
    Animated,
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
        const scaleAnim = useRef(new Animated.Value(1)).current;
        const pulseAnim = useRef(new Animated.Value(1)).current;
        const inputScaleAnim = useRef(new Animated.Value(1)).current;

        // Recording pulse animation
        useEffect(() => {
            if (isRecording) {
                Animated.loop(
                    Animated.sequence([
                        Animated.timing(pulseAnim, {
                            toValue: 1.1,
                            duration: 600,
                            useNativeDriver: true,
                        }),
                        Animated.timing(pulseAnim, {
                            toValue: 1,
                            duration: 600,
                            useNativeDriver: true,
                        }),
                    ])
                ).start();
            } else {
                pulseAnim.setValue(1);
            }
        }, [isRecording]);

        const handleRecordPressIn = () => {
            Animated.spring(scaleAnim, {
                toValue: 0.92,
                useNativeDriver: true,
                friction: 8,
                tension: 100,
            }).start();
        };

        const handleRecordPressOut = () => {
            Animated.spring(scaleAnim, {
                toValue: 1,
                useNativeDriver: true,
                friction: 8,
                tension: 100,
            }).start();
        };

        const handleInputPressIn = () => {
            Animated.spring(inputScaleAnim, {
                toValue: 0.96,
                useNativeDriver: true,
                friction: 8,
                tension: 100,
            }).start();
        };

        const handleInputPressOut = () => {
            Animated.spring(inputScaleAnim, {
                toValue: 1,
                useNativeDriver: true,
                friction: 8,
                tension: 100,
            }).start();
        };

        return (
            <View className="absolute bottom-6 left-4 right-4 flex-row items-center gap-3">
                {/* Ask Anything Input */}
                {showAskButton && (
                    <Animated.View
                        style={{
                            flex: 1,
                            transform: [{ scale: inputScaleAnim }],
                        }}
                    >
                        <TouchableOpacity
                            activeOpacity={0.95}
                            onPress={onPressInput}
                            onPressIn={handleInputPressIn}
                            onPressOut={handleInputPressOut}
                            className="overflow-hidden rounded-full"
                        >
                            <BlurView
                                intensity={60}
                                tint="dark"
                                style={{
                                    borderRadius: 999,
                                }}
                            >
                                <View className="h-14 border border-white/15 rounded-full px-5 py-3 flex-row items-center bg-white/[0.08]"
                                    style={{
                                        shadowColor: "#000",
                                        shadowOffset: { width: 0, height: 4 },
                                        shadowOpacity: 0.15,
                                        shadowRadius: 8,
                                        elevation: 6,
                                    }}
                                >
                                    {/* AI Icon */}
                                    <View className="w-9 h-9 rounded-full bg-white/15 items-center justify-center">
                                        <Ionicons
                                            name="sparkles"
                                            size={16}
                                            color="white"
                                        />
                                    </View>

                                    {/* Placeholder Text */}
                                    <Text className="text-white/70 text-base font-medium ml-3 tracking-tight flex-1">
                                        {placeholder}
                                    </Text>

                                    {/* Chevron Icon */}
                                    <Ionicons
                                        name="chevron-forward"
                                        size={14}
                                        color="rgba(255, 255, 255, 0.4)"
                                    />
                                </View>
                            </BlurView>
                        </TouchableOpacity>
                    </Animated.View>
                )}

                {/* Record Button */}
                <Animated.View
                    style={{
                        transform: [{ scale: scaleAnim }],
                    }}
                >
                    <TouchableOpacity
                        activeOpacity={0.9}
                        onPress={onPressRecord}
                        onPressIn={handleRecordPressIn}
                        onPressOut={handleRecordPressOut}
                        className="w-16 h-16 rounded-full bg-white items-center justify-center"
                        style={{
                            shadowColor: "#000",
                            shadowOffset: { width: 0, height: 6 },
                            shadowOpacity: 0.25,
                            shadowRadius: 12,
                            elevation: 10,
                        }}
                    >
                        {/* Pulse Ring - Only when recording */}
                        {isRecording && (
                            <Animated.View
                                style={{
                                    position: "absolute",
                                    width: 64,
                                    height: 64,
                                    borderRadius: 32,
                                    borderWidth: 2,
                                    borderColor: "rgba(255, 255, 255, 0.3)",
                                    transform: [{ scale: pulseAnim }],
                                    opacity: pulseAnim.interpolate({
                                        inputRange: [1, 1.1],
                                        outputRange: [0.8, 0],
                                    }),
                                }}
                            />
                        )}

                        {/* Inner Circle */}
                        <View
                            className={`w-12 h-12 rounded-full items-center justify-center ${isRecording
                                ? "bg-red-500"
                                : "bg-red-500"
                                }`}
                        >
                            {isRecording ? (
                                <View className="w-3.5 h-3.5 rounded-[6px] bg-white" />
                            ) : (
                                <Ionicons
                                    name="mic"
                                    size={22}
                                    color="white"
                                />
                            )}
                        </View>
                    </TouchableOpacity>
                </Animated.View>
            </View>
        );
    };

export default FloatingRecorder;