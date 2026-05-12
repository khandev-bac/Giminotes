import React, {
    useEffect,
    useMemo,
    useRef,
    useState,
    useCallback,
} from "react";

import {
    View,
    Text,
    TouchableOpacity,
    Animated,
    Alert,
} from "react-native";

import BottomSheet, {
    BottomSheetBackdrop,
    BottomSheetView,
} from "@gorhom/bottom-sheet";

import { Ionicons } from "@expo/vector-icons";

import {
    AudioModule,
    RecordingPresets,
    useAudioRecorder,
} from "expo-audio";

import Button from "./button";

interface RecordingSheetProps {
    visible: boolean;

    onClose: () => void;

    onDone?: (
        uri: string,
        duration: number
    ) => void;

    limit?: number;

    ProOrFreeLabel?: string;
}

const RecordingSheet: React.FC<
    RecordingSheetProps
> = ({
    visible,
    onClose,
    onDone,
    limit = 60,
    ProOrFreeLabel,
}) => {
        const bottomSheetRef =
            useRef<BottomSheet>(null);

        const intervalRef =
            useRef<ReturnType<typeof setInterval> | null>(
                null
            );

        const pulseAnim = useRef(
            new Animated.Value(1)
        ).current;

        const recorder =
            useAudioRecorder(
                RecordingPresets.HIGH_QUALITY
            );

        const snapPoints = useMemo(
            () => ["48%"],
            []
        );

        const [seconds, setSeconds] =
            useState(0);

        const [isRecording,
            setIsRecording,
        ] = useState(false);

        const [isPreparing,
            setIsPreparing,
        ] = useState(false);

        const [isStopping,
            setIsStopping,
        ] = useState(false);

        // format time
        const formatTime = (
            time: number
        ) => {
            const mins = Math.floor(
                time / 60
            )
                .toString()
                .padStart(2, "0");

            const secs = (
                time % 60
            )
                .toString()
                .padStart(2, "0");

            return `${mins}:${secs}`;
        };

        // pulse animation
        const startPulse = () => {
            Animated.loop(
                Animated.sequence([
                    Animated.timing(
                        pulseAnim,
                        {
                            toValue: 1.12,
                            duration: 700,
                            useNativeDriver: true,
                        }
                    ),

                    Animated.timing(
                        pulseAnim,
                        {
                            toValue: 1,
                            duration: 700,
                            useNativeDriver: true,
                        }
                    ),
                ])
            ).start();
        };

        const stopPulse = () => {
            pulseAnim.stopAnimation();

            pulseAnim.setValue(1);
        };

        // timer
        const startTimer = () => {
            stopTimer();

            intervalRef.current =
                setInterval(() => {
                    setSeconds((prev) => {
                        if (
                            prev >= limit
                        ) {
                            handleStop();

                            return limit;
                        }

                        return prev + 1;
                    });
                }, 1000);
        };

        const stopTimer = () => {
            if (
                intervalRef.current
            ) {
                clearInterval(
                    intervalRef.current
                );

                intervalRef.current =
                    null;
            }
        };

        // start recording
        const handleStart =
            async () => {
                try {
                    if (
                        isPreparing
                    ) {
                        return;
                    }

                    setIsPreparing(
                        true
                    );

                    const permission =
                        await AudioModule.requestRecordingPermissionsAsync();

                    if (
                        !permission.granted
                    ) {
                        Alert.alert(
                            "Permission Required",
                            "Microphone access is required."
                        );

                        onClose();

                        return;
                    }

                    setSeconds(0);

                    await recorder.prepareToRecordAsync();

                    await recorder.record();

                    setIsRecording(
                        true
                    );

                    startTimer();

                    startPulse();
                } catch (error) {
                    console.log(
                        "Start Recording Error:",
                        error
                    );
                } finally {
                    setIsPreparing(
                        false
                    );
                }
            };

        // stop recording
        const handleStop =
            async () => {
                try {
                    if (
                        isStopping
                    ) {
                        return;
                    }

                    setIsStopping(
                        true
                    );

                    stopTimer();

                    stopPulse();

                    setIsRecording(
                        false
                    );

                    if (
                        recorder.isRecording
                    ) {
                        await recorder.stop();
                    }
                } catch (error) {
                    console.log(
                        "Stop Recording Error:",
                        error
                    );
                } finally {
                    setIsStopping(
                        false
                    );
                }
            };

        // pause/resume
        const handlePauseResume =
            async () => {
                try {
                    if (
                        !recorder
                    ) {
                        return;
                    }

                    // pause
                    if (
                        isRecording
                    ) {
                        await recorder.pause();

                        setIsRecording(
                            false
                        );

                        stopTimer();

                        stopPulse();

                        return;
                    }

                    // resume
                    await recorder.record();

                    setIsRecording(
                        true
                    );

                    startTimer();

                    startPulse();
                } catch (error) {
                    console.log(
                        "Pause Resume Error:",
                        error
                    );
                }
            };

        // save
        const handleSave =
            async () => {
                try {
                    stopTimer();

                    stopPulse();

                    setIsRecording(
                        false
                    );

                    if (
                        recorder.isRecording
                    ) {
                        await recorder.stop();
                    }

                    const uri =
                        recorder.uri;

                    if (uri) {
                        onDone?.(
                            uri,
                            seconds
                        );
                    }
                } catch (error) {
                    console.log(
                        "Save Recording Error:",
                        error
                    );
                }
            };

        // open / close
        useEffect(() => {
            if (visible) {
                bottomSheetRef.current?.snapToIndex(
                    0
                );

                handleStart();
            } else {
                bottomSheetRef.current?.close();

                handleStop();
            }
        }, [visible]);

        // cleanup
        useEffect(() => {
            return () => {
                stopTimer();
                stopPulse();
                
                // Stop recorder if our state says we're recording
                // Guard against double-stop by using try/catch
                if (isRecording) {
                    try {
                        recorder?.stop?.().catch(() => {});
                    } catch {
                        // Recorder already released, ignore
                    }
                }
            };
        }, [recorder, isRecording]);

        // backdrop
        const renderBackdrop =
            useCallback(
                (props: any) => (
                    <BottomSheetBackdrop
                        {...props}
                        appearsOnIndex={0}
                        disappearsOnIndex={-1}
                        opacity={0.45}
                    />
                ),
                []
            );

        const progress =
            (seconds / limit) * 100;

        return (
            <BottomSheet
                ref={bottomSheetRef}
                index={-1}
                snapPoints={snapPoints}
                enablePanDownToClose
                onClose={onClose}
                backdropComponent={
                    renderBackdrop
                }
                backgroundStyle={{
                    backgroundColor:
                        "#000",
                    borderTopLeftRadius: 32,
                    borderTopRightRadius: 32,
                }}
                handleIndicatorStyle={{
                    backgroundColor:
                        "#3f3f46",
                    width: 44,
                    height: 4,
                }}
            >
                <BottomSheetView className="flex-1 bg-black px-6 pt-4 pb-10">
                    {/* Status */}
                    <View className="items-center mb-8">
                        <View className="flex-row items-center">
                            <Animated.View
                                style={{
                                    transform:
                                        [
                                            {
                                                scale:
                                                    pulseAnim,
                                            },
                                        ],
                                }}
                                className={`w-3 h-3 rounded-full mr-2 ${isRecording
                                    ? "bg-red-500"
                                    : "bg-zinc-500"
                                    }`}
                            />

                            <Text className="text-zinc-400 text-xs font-semibold uppercase tracking-wider">
                                {isRecording
                                    ? "Recording"
                                    : "Paused"}
                            </Text>
                        </View>
                    </View>

                    {/* Time */}
                    <View className="items-center">
                        <Text className="text-white text-7xl font-bold tracking-tighter">
                            {formatTime(
                                seconds
                            )}
                        </Text>

                        <Text className="text-zinc-500 text-sm mt-2">
                            Limit:{" "}
                            {
                                ProOrFreeLabel
                            }
                            {formatTime(
                                limit
                            )}
                        </Text>
                    </View>

                    {/* Progress */}
                    <View className="mt-8 h-2 bg-zinc-900 rounded-full overflow-hidden">
                        <Animated.View
                            style={{
                                width: `${progress}%`,
                            }}
                            className="h-full bg-white rounded-full"
                        />
                    </View>

                    {/* Controls */}
                    <View className="flex-row items-center justify-center gap-4 mt-10 mb-8">
                        {/* Pause / Play */}
                        <TouchableOpacity
                            activeOpacity={
                                0.85
                            }
                            onPress={
                                handlePauseResume
                            }
                            className="w-20 h-20 rounded-full bg-white items-center justify-center"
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

                        {/* Close */}
                        <TouchableOpacity
                            activeOpacity={
                                0.85
                            }
                            onPress={
                                onClose
                            }
                            className="w-16 h-16 rounded-full bg-zinc-900 items-center justify-center"
                        >
                            <Ionicons
                                name="close"
                                size={22}
                                color="white"
                            />
                        </TouchableOpacity>
                    </View>

                    {/* Save */}
                    <Button
                        title="Save Recording"
                        size="lg"
                        color="bg-white"
                        textColor="text-black"
                        onPress={
                            handleSave
                        }
                    />
                </BottomSheetView>
            </BottomSheet>
        );
    };

export default RecordingSheet;