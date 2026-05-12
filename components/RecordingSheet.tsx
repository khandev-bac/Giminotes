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

        const [isPreparing,
            setIsPreparing,
        ] = useState(false);

        const [isStopping,
            setIsStopping,
        ] = useState(false);

        // refs
        const actionLockRef =
            useRef(false);

        const mountedRef =
            useRef(true);

        // format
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

        // pulse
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

        // start
        const handleStart =
            async () => {

                if (
                    actionLockRef.current
                ) {
                    return;
                }

                try {

                    actionLockRef.current =
                        true;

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

                    if (
                        !mountedRef.current
                    ) {
                        return;
                    }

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

                    if (
                        mountedRef.current
                    ) {

                        setIsPreparing(
                            false
                        );
                    }

                    setTimeout(
                        () => {

                            actionLockRef.current =
                                false;

                        },
                        300
                    );
                }
            };

        // pause / resume
        const handlePauseResume =
            async () => {

                if (
                    actionLockRef.current ||
                    isPreparing ||
                    isStopping
                ) {
                    return;
                }

                try {

                    actionLockRef.current =
                        true;

                    // pause
                    if (
                        isRecording
                    ) {

                        await recorder.pause();

                        if (
                            !mountedRef.current
                        ) {
                            return;
                        }

                        setIsRecording(
                            false
                        );

                        stopTimer();

                        stopPulse();

                    } else {

                        // resume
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

                        startPulse();
                    }

                } catch (error) {

                    console.log(
                        "Pause Resume Error:",
                        error
                    );

                } finally {

                    setTimeout(
                        () => {

                            actionLockRef.current =
                                false;

                        },
                        250
                    );
                }
            };

        // stop
        const handleStop =
            async () => {

                if (
                    actionLockRef.current
                ) {
                    return;
                }

                try {

                    actionLockRef.current =
                        true;

                    setIsStopping(
                        true
                    );

                    stopTimer();

                    stopPulse();

                    setIsRecording(
                        false
                    );

                    try {

                        await recorder.stop();

                    } catch {
                        // ignore
                    }

                } catch (error) {

                    console.log(
                        "Stop Recording Error:",
                        error
                    );

                } finally {

                    if (
                        mountedRef.current
                    ) {

                        setIsStopping(
                            false
                        );
                    }

                    setTimeout(
                        () => {

                            actionLockRef.current =
                                false;

                        },
                        250
                    );
                }
            };

        // save
        const handleSave =
            async () => {

                if (
                    actionLockRef.current ||
                    isStopping
                ) {
                    return;
                }

                try {

                    actionLockRef.current =
                        true;

                    setIsStopping(
                        true
                    );

                    stopTimer();

                    stopPulse();

                    setIsRecording(
                        false
                    );

                    try {

                        await recorder.stop();

                    } catch {
                        // ignore
                    }

                    const uri =
                        recorder.uri;

                    if (uri) {

                        await onDone?.(
                            uri,
                            seconds
                        );
                    }

                } catch (error) {

                    console.log(
                        "Save Recording Error:",
                        error
                    );

                } finally {

                    if (
                        mountedRef.current
                    ) {

                        setIsStopping(
                            false
                        );
                    }

                    setTimeout(
                        () => {

                            actionLockRef.current =
                                false;

                        },
                        300
                    );
                }
            };

        // mount
        useEffect(() => {

            mountedRef.current =
                true;

            if (visible) {

                handleStart();
            }

            return () => {

                mountedRef.current =
                    false;

                stopTimer();

                stopPulse();

                try {

                    recorder.stop();

                } catch {
                    // ignore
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
                activeOffsetY={
                    [
                        -10,
                        10,
                    ]
                }
                failOffsetX={
                    [
                        -100,
                        100,
                    ]
                }
                enableHandlePanningGesture={
                    true
                }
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
                            disabled={
                                isPreparing ||
                                isStopping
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
                            disabled={
                                isStopping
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
                        disabled={
                            isPreparing ||
                            isStopping
                        }
                        onPress={
                            handleSave
                        }
                    />
                </BottomSheetView>
            </BottomSheet>
        );
    };

export default RecordingSheet;