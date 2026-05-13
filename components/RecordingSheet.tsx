import React, {
    useEffect,
    useMemo,
    useRef,
    useState,
    useCallback,
    memo,
} from "react";

import {
    View,
    Text,
    Pressable,
    InteractionManager,
} from "react-native";

import Animated, {
    useSharedValue,
    useAnimatedStyle,
    withRepeat,
    withSequence,
    withTiming,
} from "react-native-reanimated";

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
    limit = 60 * 30,
    ProOrFreeLabel,
}) => {

        const recorder =
            useAudioRecorder(
                RecordingPresets.HIGH_QUALITY
            );

        const bottomSheetRef =
            useRef<BottomSheet>(null);

        const intervalRef =
            useRef<NodeJS.Timeout | null>(
                null
            );

        const mountedRef =
            useRef(true);

        const lockRef =
            useRef(false);

        const snapPoints =
            useMemo(
                () => ["48%"],
                []
            );

        const [seconds,
            setSeconds,
        ] = useState(0);

        const [isRecording,
            setIsRecording,
        ] = useState(false);

        const [loading,
            setLoading,
        ] = useState(false);

        // pulse
        const scale =
            useSharedValue(1);

        useEffect(() => {

            if (
                isRecording
            ) {

                scale.value =
                    withRepeat(
                        withSequence(
                            withTiming(
                                1.12,
                                {
                                    duration: 700,
                                }
                            ),

                            withTiming(
                                1,
                                {
                                    duration: 700,
                                }
                            )
                        ),
                        -1,
                        true
                    );

            } else {

                scale.value =
                    withTiming(1);
            }

        }, [isRecording]);

        const pulseStyle =
            useAnimatedStyle(
                () => ({
                    transform: [
                        {
                            scale:
                                scale.value,
                        },
                    ],
                })
            );

        // timer
        const stopTimer =
            useCallback(() => {

                if (
                    intervalRef.current
                ) {

                    clearInterval(
                        intervalRef.current
                    );

                    intervalRef.current =
                        null;
                }

            }, []);

        const startTimer =
            useCallback(() => {

                stopTimer();

                intervalRef.current =
                    setInterval(() => {

                        setSeconds(
                            (
                                prev
                            ) => {

                                if (
                                    prev >=
                                    limit
                                ) {

                                    handleSave();

                                    return limit;
                                }

                                return (
                                    prev +
                                    1
                                );
                            }
                        );

                    }, 1000);

            }, [limit]);

        // format
        const formatTime =
            (
                time: number
            ) => {

                const mins =
                    Math.floor(
                        time / 60
                    )
                        .toString()
                        .padStart(
                            2,
                            "0"
                        );

                const secs =
                    (
                        time % 60
                    )
                        .toString()
                        .padStart(
                            2,
                            "0"
                        );

                return `${mins}:${secs}`;
            };

        // start
        const handleStart =
            useCallback(
                async () => {

                    if (
                        lockRef.current
                    ) {
                        return;
                    }

                    try {

                        lockRef.current =
                            true;

                        setLoading(
                            true
                        );

                        const permission =
                            await AudioModule.requestRecordingPermissionsAsync();

                        if (
                            !permission.granted
                        ) {
                            onClose();
                            return;
                        }

                        setSeconds(0);

                        await recorder.prepareToRecordAsync();

                        await recorder.record();

                        if (
                            !mountedRef.current
                        ) {
                            return;
                        }

                        setIsRecording(
                            true
                        );

                        startTimer();

                    } catch (
                    error
                    ) {

                        console.log(
                            "Recording Start Error:",
                            error
                        );

                    } finally {

                        if (
                            mountedRef.current
                        ) {

                            setLoading(
                                false
                            );
                        }

                        setTimeout(
                            () => {

                                lockRef.current =
                                    false;

                            },
                            200
                        );
                    }
                },
                []
            );

        // pause / resume
        const handlePauseResume =
            useCallback(
                async () => {

                    if (
                        lockRef.current ||
                        loading
                    ) {
                        return;
                    }

                    try {

                        lockRef.current =
                            true;

                        if (
                            isRecording
                        ) {

                            await recorder.pause();

                            stopTimer();

                            setIsRecording(
                                false
                            );

                        } else {

                            await recorder.record();

                            startTimer();

                            setIsRecording(
                                true
                            );
                        }

                    } catch (
                    error
                    ) {

                        console.log(
                            "Pause Resume Error:",
                            error
                        );

                    } finally {

                        setTimeout(
                            () => {

                                lockRef.current =
                                    false;

                            },
                            180
                        );
                    }
                },
                [
                    isRecording,
                    loading,
                ]
            );

        // save
        const handleSave =
            useCallback(
                async () => {

                    if (
                        lockRef.current
                    ) {
                        return;
                    }

                    try {

                        lockRef.current =
                            true;

                        setLoading(
                            true
                        );

                        stopTimer();

                        setIsRecording(
                            false
                        );

                        try {

                            await recorder.stop();

                        } catch {
                            //
                        }

                        const uri =
                            recorder.uri;

                        if (
                            uri
                        ) {

                            InteractionManager.runAfterInteractions(
                                async () => {

                                    await onDone?.(
                                        uri,
                                        seconds
                                    );
                                }
                            );
                        }

                    } catch (
                    error
                    ) {

                        console.log(
                            "Save Error:",
                            error
                        );

                    } finally {

                        if (
                            mountedRef.current
                        ) {

                            setLoading(
                                false
                            );
                        }

                        setTimeout(
                            () => {

                                lockRef.current =
                                    false;

                            },
                            200
                        );
                    }
                },
                [seconds]
            );

        // mount
        useEffect(() => {

            mountedRef.current =
                true;

            handleStart();

            return () => {

                mountedRef.current =
                    false;

                stopTimer();

                try {

                    recorder.stop();

                } catch {
                    //
                }
            };

        }, []);

        // backdrop
        const renderBackdrop =
            useCallback(
                (
                    props: any
                ) => (
                    <BottomSheetBackdrop
                        {...props}
                        appearsOnIndex={0}
                        disappearsOnIndex={-1}
                        opacity={0.45}
                        pressBehavior="close"
                    />
                ),
                []
            );

        const progress =
            (seconds / limit) *
            100;

        return (
            <BottomSheet
                ref={
                    bottomSheetRef
                }
                index={0}
                snapPoints={
                    snapPoints
                }
                enablePanDownToClose
                onClose={
                    onClose
                }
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
                                style={
                                    pulseStyle
                                }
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

                        <View
                            style={{
                                width: `${progress}%`,
                            }}
                            className="h-full bg-white rounded-full"
                        />
                    </View>

                    {/* Controls */}
                    <View className="flex-row items-center justify-center gap-4 mt-10 mb-8">

                        {/* Pause */}
                        <Pressable
                            disabled={
                                loading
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
                        </Pressable>

                        {/* Close */}
                        <Pressable
                            disabled={
                                loading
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
                        </Pressable>
                    </View>

                    {/* Save */}
                    <Button
                        title={
                            loading
                                ? "Saving..."
                                : "Save Recording"
                        }
                        size="lg"
                        color="bg-white"
                        textColor="text-black"
                        disabled={
                            loading
                        }
                        onPress={
                            handleSave
                        }
                    />

                </BottomSheetView>
            </BottomSheet>
        );
    };

export default memo(
    RecordingSheet
);