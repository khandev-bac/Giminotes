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
    Alert,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useAudioRecorder, AudioModule, RecordingPresets } from 'expo-audio';
import Button from "./button";

interface RecordingSheetProps {
    visible: boolean;
    limit?: number;
    onClose: () => void;
    ProOrFreeLabel?: string;
    onDone?: (uri: string, duration: number) => void;
}

const RecordingSheet: React.FC<RecordingSheetProps> = ({
    visible,
    limit = 60,
    onClose,
    onDone,
    ProOrFreeLabel
}) => {
    const slideAnim = useRef(new Animated.Value(500)).current;
    const fadeAnim = useRef(new Animated.Value(0)).current;
    const pulseAnim = useRef(new Animated.Value(1)).current;
    const intervalRef = useRef<NodeJS.Timeout | null>(null);

    const [seconds, setSeconds] = useState(0);
    const [isRecordingState, setIsRecordingState] = useState(false);
    const [isInitialized, setIsInitialized] = useState(false);

    const audioRecorder = useAudioRecorder(RecordingPresets.HIGH_QUALITY);

    // format time
    const formatTime = (time: number) => {
        const mins = Math.floor(time / 60).toString().padStart(2, "0");
        const secs = (time % 60).toString().padStart(2, "0");
        return `${mins}:${secs}`;
    };

    const startRecording = async () => {
        try {
            const status = await AudioModule.requestRecordingPermissionsAsync();
            if (!status.granted) {
                Alert.alert('Permission Required', 'Microphone access is needed to record audio.');
                onClose();
                return;
            }

            // Wait for preparation to complete before recording
            await audioRecorder.prepareToRecordAsync();
            await audioRecorder.record();
            setIsRecordingState(true);
            setIsInitialized(true);

            intervalRef.current = setInterval(() => {
                setSeconds((prev) => {
                    if (prev >= limit) {
                        handleStop();
                        return limit;
                    }
                    return prev + 1;
                });
            }, 1000);

            // Pulse animation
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
        } catch (err) {
            console.error('Failed to start recording', err);
            Alert.alert('Error', 'Could not start recording');
            setIsInitialized(false);
        }
    };

    const handleStop = async () => {
        setIsRecordingState(false);
        if (intervalRef.current) {
            clearInterval(intervalRef.current);
        }
        pulseAnim.stopAnimation();

        if (!isInitialized) return;

        try {
            await audioRecorder.stop();
            setIsInitialized(false);
        } catch (error) {
            console.error('Failed to stop recording', error);
        }
    };

    const handleSave = async () => {
        const duration = seconds;
        await handleStop();

        const uri = audioRecorder.uri;
        if (uri) {
            onDone?.(uri, duration);
        }
        onClose();
    };

    const handlePauseResume = async () => {
        if (!isInitialized) {
            console.warn('Recording not initialized');
            return;
        }

        try {
            // PAUSE
            if (isRecordingState) {
                await audioRecorder.pause();
                setIsRecordingState(false);

                if (intervalRef.current) {
                    clearInterval(intervalRef.current);
                    intervalRef.current = null;
                }

                pulseAnim.stopAnimation();
                return;
            }

            // RESUME
            await audioRecorder.pause();
            setIsRecordingState(true);

            // prevent duplicate intervals
            if (intervalRef.current) {
                clearInterval(intervalRef.current);
            }

            intervalRef.current = setInterval(() => {
                setSeconds((prev) => {
                    if (prev >= limit) {
                        handleStop();
                        return limit;
                    }

                    return prev + 1;
                });
            }, 1000);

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

        } catch (error) {
            console.error('Pause/Resume error:', error);
            Alert.alert('Error', 'Could not pause/resume recording');
        }
    };

    useEffect(() => {
        if (visible) {
            setSeconds(0);
            setIsInitialized(false);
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
            handleStop();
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
            if (intervalRef.current) clearInterval(intervalRef.current);
        };
    }, [visible]);

    const progress = (seconds / limit) * 100;

    if (!visible) return null;

    return (
        <Modal
            visible={visible}
            transparent
            animationType="none"
            onRequestClose={onClose}
        >
            <Animated.View
                style={{ opacity: fadeAnim }}
                className="flex-1 bg-black/40 justify-end"
            >
                <TouchableOpacity
                    activeOpacity={1}
                    onPress={onClose}
                    className="flex-1"
                />
            </Animated.View>

            <Animated.View
                style={{
                    transform: [{ translateY: slideAnim }],
                }}
                className="absolute bottom-0 left-0 right-0 bg-black rounded-t-[32px] px-6 pt-6 pb-10"
            >
                <View className="items-center mb-8">
                    <View className="w-12 h-1 bg-zinc-700 rounded-full mb-6" />
                    <View className="flex-row items-center gap-2.5">
                        <Animated.View
                            style={{
                                transform: [{ scale: pulseAnim }],
                            }}
                            className={`w-3 h-3 rounded-full ${isRecordingState ? 'bg-red-500' : 'bg-zinc-500'}`}
                        />
                        <Text className="text-zinc-400 text-xs font-semibold uppercase tracking-wider">
                            {isRecordingState ? "Recording" : "Paused"}
                        </Text>
                    </View>
                </View>

                <View className="mb-8">
                    <View className="items-center mb-2">
                        <Text className="text-white text-7xl font-bold tracking-tighter leading-none">
                            {formatTime(seconds)}
                        </Text>
                    </View>
                    <View className="items-center">
                        <Text className="text-zinc-500 text-sm font-medium">
                            Limit: {ProOrFreeLabel}{formatTime(limit)}
                        </Text>
                    </View>
                    <View className="mt-6 h-2 bg-zinc-900 rounded-full overflow-hidden">
                        <Animated.View
                            style={{ width: `${progress}%` }}
                            className="h-full bg-white rounded-full"
                        />
                    </View>
                </View>

                <View className="flex-row items-center justify-center gap-4 mb-8">
                    <TouchableOpacity
                        activeOpacity={0.75}
                        onPress={handlePauseResume}
                        disabled={!isInitialized}
                        className="w-20 h-20 rounded-full bg-white items-center justify-center"
                    >
                        <Ionicons
                            name={isRecordingState ? "pause" : "play"}
                            size={28}
                            color="black"
                        />
                    </TouchableOpacity>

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

                <Button
                    title="Save Recording"
                    size="lg"
                    color="bg-white"
                    textColor="text-black"
                    onPress={handleSave}
                />
            </Animated.View>
        </Modal>
    );
};

export default RecordingSheet;