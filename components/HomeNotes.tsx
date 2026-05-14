import React, {
    memo,
    useMemo,
    useCallback,
    useState,
} from "react";

import {
    View,
    Text,
    Pressable,
} from "react-native";

import { Ionicons } from "@expo/vector-icons";

import IconButton from "./IconButton";

interface NoteCardProps {
    id: string;

    date: string;

    title: string;

    description: string;

    duration?: string;

    extraCount?: number;

    onPress?: () => void;

    onAudioPress?: () => void;

    onRefresh?: () => void;

    onMorePress?: () => void;
}

const NoteCardComponent: React.FC<
    NoteCardProps
> = ({
    date,
    title,
    description,
    extraCount,
    onPress,
    onAudioPress,
    onMorePress,
}) => {

        // instant ui play state
        const [isPlaying,
            setIsPlaying,
        ] = useState(false);

        // formatted date
        const formattedDate =
            useMemo(() => {

                if (!date) {
                    return "Recently";
                }

                const parsed =
                    new Date(date);

                const isCurrentYear =
                    parsed.getFullYear() ===
                    new Date().getFullYear();

                return parsed.toLocaleDateString(
                    "en-US",
                    {
                        month: "short",

                        day: "numeric",

                        year:
                            isCurrentYear
                                ? undefined
                                : "numeric",

                        hour: "numeric",

                        minute: "2-digit",
                    }
                );

            }, [date]);

        const handlePlayPress =
            useCallback(
                async () => {

                    try {

                        // STOP
                        if (
                            isPlaying
                        ) {

                            await audioService.stopAudio();

                            setIsPlaying(
                                false
                            );

                            return;
                        }

                        // PLAY
                        setIsPlaying(
                            true
                        );

                        await onAudioPress?.();

                    } catch (
                    error
                    ) {

                        console.log(
                            "Play Error:",
                            error
                        );

                        setIsPlaying(
                            false
                        );
                    }

                },
                [
                    isPlaying,
                    onAudioPress,
                ]
            );

        // more
        const handleMorePress =
            useCallback(() => {

                onMorePress?.();

            }, [onMorePress]);

        return (
            <Pressable
                onPress={onPress}
                android_ripple={{
                    color: "#18181b",
                }}
                className="px-4 py-5 bg-black"
            >

                {/* Date */}
                <Text className="text-zinc-500 text-[12px] font-medium tracking-tight">
                    {formattedDate}
                </Text>

                {/* Title */}
                <Text
                    numberOfLines={2}
                    className="text-white text-[22px] font-bold mt-2 tracking-tight"
                >
                    {title?.trim() ||
                        "Untitled Note"}
                </Text>

                {/* Description */}
                <Text
                    numberOfLines={2}
                    className="text-zinc-400 text-[15px] leading-6 mt-2"
                >
                    {description?.trim() ||
                        "No transcript available"}
                </Text>

                {/* Bottom */}
                <View className="flex-row items-center justify-between mt-5">

                    {/* Left */}
                    <View className="flex-row items-center">

                        {/* Play */}
                        <Pressable
                            onPress={handlePlayPress}
                            android_ripple={{
                                color: "#d4d4d8",
                                radius: 24,
                            }}
                            className="w-11 h-11 rounded-full bg-white items-center justify-center overflow-hidden"
                        >

                            <Ionicons
                                name={
                                    isPlaying
                                        ? "pause"
                                        : "play"
                                }
                                size={16}
                                color="black"
                            />
                        </Pressable>

                        {/* Extra */}
                        {!!extraCount && (

                            <View className="flex-row items-center ml-3">

                                <Ionicons
                                    name="albums-outline"
                                    size={16}
                                    color="#71717a"
                                />

                                <Text className="text-zinc-400 text-sm font-medium ml-1.5">
                                    +{extraCount}
                                </Text>
                            </View>
                        )}
                    </View>

                    {/* More */}
                    <IconButton
                        size="sm"
                        rounded="full"
                        color="bg-zinc-900"
                        icon={
                            <Ionicons
                                name="ellipsis-horizontal"
                                size={18}
                                color="white"
                            />
                        }
                        onPress={
                            handleMorePress
                        }
                    />
                </View>
            </Pressable>
        );
    };

const NoteCard = memo(
    NoteCardComponent
);

export default NoteCard;