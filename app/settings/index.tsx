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
        const scaleAnim = useRef(
            new Animated.Value(1)
        ).current;

        const pulseAnim = useRef(
            new Animated.Value(1)
        ).current;

        const inputScaleAnim = useRef(
            new Animated.Value(1)
        ).current;

        // Recording pulse animation
        useEffect(() => {
            if (isRecording) {
                Animated.loop(
                    Animated.sequence([
                        Animated.timing(pulseAnim, {
                            toValue: 1.1,
                            duration: 700,
                            useNativeDriver: true,
                        }),

                        Animated.timing(pulseAnim, {
                            toValue: 1,
                            duration: 700,
                            useNativeDriver: true,
                        }),
                    ])
                ).start();
            } else {
                pulseAnim.setValue(1);
            }
        }, [isRecording]);

        // Record Animation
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

        // Input Animation
        const handleInputPressIn = () => {
            Animated.spring(inputScaleAnim, {
                toValue: 0.97,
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
                        className="w-[72px] h-[72px] rounded-full bg-[#1A0A0A] border border-red-950 items-center justify-center"
                        style={{
                            shadowColor: "#000",
                            shadowOffset: {
                                width: 0,
                                height: 8,
                            },
                            shadowOpacity: 0.28,
                            shadowRadius: 14,
                            elevation: 12,
                        }}
                    >
                        {/* Pulse Ring */}
                        {isRecording && (
                            <Animated.View
                                style={{
                                    position: "absolute",
                                    width: 72,
                                    height: 72,
                                    borderRadius: 36,
                                    borderWidth: 2,
                                    borderColor:
                                        "rgba(239, 68, 68, 0.25)",
                                    transform: [
                                        { scale: pulseAnim },
                                    ],
                                    opacity:
                                        pulseAnim.interpolate({
                                            inputRange: [1, 1.1],
                                            outputRange: [0.8, 0],
                                        }),
                                }}
                            />
                        )}

                        {/* Inner Circle */}
                        <View
                            className={`w-[56px] h-[56px] rounded-full items-center justify-center ${isRecording
                                ? "bg-red-500"
                                : "bg-[#7F1D1D]"
                                }`}
                        >
                            {isRecording ? (
                                <View className="w-4 h-4 rounded-[6px] bg-white" />
                            ) : (
                                <Ionicons
                                    name="mic"
                                    size={24}
                                    color="white"
                                />
                            )}
                        </View>
                    </TouchableOpacity>
                </Animated.View>

                {/* Ask Anything */}
                {showAskButton && (
                    <Animated.View
                        style={{
                            flex: 1,
                            transform: [
                                { scale: inputScaleAnim },
                            ],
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
                                <View
                                    className="h-[58px] border border-white/10 rounded-full px-5 flex-row items-center bg-white/[0.08]"
                                    style={{
                                        shadowColor: "#000",
                                        shadowOffset: {
                                            width: 0,
                                            height: 4,
                                        },
                                        shadowOpacity: 0.15,
                                        shadowRadius: 8,
                                        elevation: 6,
                                    }}
                                >
                                    {/* AI Icon */}
                                    <View className="w-8 h-8 rounded-full bg-white/10 items-center justify-center">
                                        <Ionicons
                                            name="sparkles"
                                            size={14}
                                            color="white"
                                        />
                                    </View>

                                    {/* Placeholder */}
                                    <Text className="text-white/65 text-[14px] font-medium ml-3 tracking-tight flex-1">
                                        {placeholder}
                                    </Text>

                                    {/* Arrow */}
                                    <Ionicons
                                        name="chevron-forward"
                                        size={13}
                                        color="rgba(255,255,255,0.35)"
                                    />
                                </View>
                            </BlurView>
                        </TouchableOpacity>
                    </Animated.View>
                )}
            </View>
        );
    };

export default FloatingRecorder;