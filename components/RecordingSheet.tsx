import React, {
    useEffect,
    useRef,
    useState,
} from "react";

import {
    Modal,
    View,
    Text,
    TouchableOpacity,
    Animated,
} from "react-native";

import { Ionicons } from "@expo/vector-icons";
import Button from "./button";

interface RecordingSheetProps {
    visible: boolean;
    limit?: number;

    onClose: () => void;
    ProOrFreeLabel?: string;
    onDone?: (duration: number) => void;
}

const RecordingSheet: React.FC<
    RecordingSheetProps
> = ({
    visible,
    limit = 60,
    onClose,
    onDone,
    ProOrFreeLabel
}) => {
        const slideAnim = useRef(
            new Animated.Value(500)
        ).current;

        const fadeAnim = useRef(
            new Animated.Value(0)
        ).current;

        const pulseAnim = useRef(
            new Animated.Value(1)
        ).current;

        const intervalRef = useRef<NodeJS.Timeout | null>(
            null
        );

        const [seconds, setSeconds] = useState(0);

        const [isRecording, setIsRecording] =
            useState(false);

        // format time
        const formatTime = (time: number) => {
            const mins = Math.floor(time / 60)
                .toString()
                .padStart(2, "0");

            const secs = (time % 60)
                .toString()
                .padStart(2, "0");

            return `${mins}:${secs}`;
        };

        // start timer
        const startRecording = () => {
            setIsRecording(true);

            intervalRef.current = setInterval(() => {
                setSeconds((prev) => {
                    if (prev >= limit) {
                        stopRecording();
                        return limit;
                    }

                    return prev + 1;
                });
            }, 1000);

            // Pulse animation for recording indicator
            Animated.loop(
                Animated.sequence([
                    Animated.timing(pulseAnim, {
                        toValue: 1.2,
                        duration: 800,
                        useNativeDriver: true,
                    }),
                    Animated.timing(pulseAnim, {
                        toValue: 1,
                        duration: 800,
                        useNativeDriver: true,
                    }),
                ])
            ).start();
        };

        // stop timer
        const stopRecording = () => {
            setIsRecording(false);

            if (intervalRef.current) {
                clearInterval(intervalRef.current);
            }
        };

        // animations
        useEffect(() => {
            if (visible) {
                setSeconds(0);
                pulseAnim.setValue(1);

                Animated.parallel([
                    Animated.spring(slideAnim, {
                        toValue: 0,
                        useNativeDriver: true,
                        damping: 20,
                        stiffness: 160,
                    }),

                    Animated.timing(fadeAnim, {
                        toValue: 1,
                        duration: 250,
                        useNativeDriver: true,
                    }),
                ]).start();

                startRecording();
            } else {
                stopRecording();

                Animated.parallel([
                    Animated.timing(slideAnim, {
                        toValue: 500,
                        duration: 200,
                        useNativeDriver: true,
                    }),

                    Animated.timing(fadeAnim, {
                        toValue: 0,
                        duration: 200,
                        useNativeDriver: true,
                    }),
                ]).start();
            }

            return () => {
                stopRecording();
            };
        }, [visible]);

        // Calculate progress percentage
        const progress = (seconds / limit) * 100;

        if (!visible) return null;

        return (
            <Modal
                visible={visible}
                transparent
                animationType="none"
                onRequestClose={onClose}
            >
                {/* Overlay */}
                <Animated.View
                    style={{
                        opacity: fadeAnim,
                    }}
                    className="flex-1 bg-black/40 justify-end"
                >
                    <TouchableOpacity
                        activeOpacity={1}
                        onPress={onClose}
                        className="flex-1"
                    />
                </Animated.View>

                {/* Sheet */}
                <Animated.View
                    style={{
                        transform: [
                            {
                                translateY: slideAnim,
                            },
                        ],
                    }}
                    className="absolute bottom-0 left-0 right-0 bg-black rounded-t-[32px] px-6 pt-6 pb-10"
                >
                    {/* Top Bar with Handle */}
                    <View className="items-center mb-8">
                        <View className="w-12 h-1 bg-zinc-700 rounded-full mb-6" />

                        {/* Recording Status */}
                        <View className="flex-row items-center gap-2.5">
                            <Animated.View
                                style={{
                                    transform: [
                                        { scale: pulseAnim },
                                    ],
                                }}
                                className="w-3 h-3 rounded-full bg-red-500"
                            />
                            <Text className="text-zinc-400 text-xs font-semibold uppercase tracking-wider">
                                {isRecording ? "Recording" : "Paused"}
                            </Text>
                        </View>
                    </View>

                    {/* Main Timer Display */}
                    <View className="mb-8">
                        {/* Time */}
                        <View className="items-center mb-2">
                            <Text className="text-white text-7xl font-bold tracking-tighter leading-none">
                                {formatTime(seconds)}
                            </Text>
                        </View>

                        {/* Limit Info */}
                        <View className="items-center">
                            <Text className="text-zinc-500 text-sm font-medium">
                                Limit: {ProOrFreeLabel}{formatTime(limit)}
                            </Text>
                        </View>

                        {/* Progress Bar */}
                        <View className="mt-6 h-2 bg-zinc-900 rounded-full overflow-hidden">
                            <Animated.View
                                style={{
                                    width: `${progress}%`,
                                }}
                                className="h-full bg-gradient-to-r from-white to-zinc-400 rounded-full"
                            />
                        </View>
                    </View>

                    {/* Controls */}
                    <View className="flex-row items-center justify-center gap-4 mb-8">
                        {/* Pause/Play Button */}
                        <TouchableOpacity
                            activeOpacity={0.75}
                            onPress={() => {
                                if (isRecording) {
                                    stopRecording();
                                } else {
                                    startRecording();
                                }
                            }}
                            className="w-20 h-20 rounded-full bg-white items-center justify-center"
                            style={{
                                shadowColor: "#000",
                                shadowOffset: { width: 0, height: 8 },
                                shadowOpacity: 0.25,
                                shadowRadius: 12,
                                elevation: 12,
                            }}
                        >
                            <Ionicons
                                name={
                                    isRecording
                                        ? "pause"
                                        : "play"
                                }
                                size={28}
                                color="black"
                            />
                        </TouchableOpacity>

                        {/* Close Button */}
                        <TouchableOpacity
                            activeOpacity={0.8}
                            onPress={onClose}
                            className="w-16 h-16 rounded-full bg-zinc-900 items-center justify-center"
                        >
                            <Ionicons
                                name="close"
                                size={22}
                                color="white"
                            />
                        </TouchableOpacity>
                    </View>

                    {/* Done Button */}
                    <Button
                        title="Save Recording"
                        size="lg"
                        color="bg-white"
                        textColor="text-black"
                        onPress={() => {
                            stopRecording();
                            onDone?.(seconds);
                            onClose();
                        }}
                    />
                </Animated.View>
            </Modal>
        );
    };

export default RecordingSheet;