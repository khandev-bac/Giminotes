import React, { memo, useCallback } from "react";

import {
    View,
    Text,
    TouchableOpacity,
} from "react-native";

import IconButton from "./IconButton";

import { Ionicons } from "@expo/vector-icons";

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
    id,
    date,
    title,
    description,
    duration = "00:10",
    extraCount,
    onPress,
    onAudioPress,
    onRefresh,
    onMorePress,
}) => {

        // play
        const handlePlayPress =
            useCallback(
                (e: any) => {

                    e.stopPropagation();

                    onAudioPress?.();

                },
                [onAudioPress]
            );

        // more
        const handleMorePress =
            useCallback(
                (e: any) => {

                    e.stopPropagation();

                    onMorePress?.();

                },
                [onMorePress]
            );

        // formatted date
        const formattedDate =
            date
                ? new Date(
                    date
                ).toLocaleDateString(
                    "en-US",
                    {
                        month: "short",

                        day: "numeric",

                        year:
                            new Date(
                                date
                            ).getFullYear() !==
                                new Date().getFullYear()
                                ? "numeric"
                                : undefined,

                        hour: "numeric",

                        minute: "2-digit",
                    }
                )
                : "Recently";

        return (
            <TouchableOpacity
                activeOpacity={0.7}
                onPress={onPress}
                className="px-4 py-5"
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
                    {title}
                </Text>

                {/* Description */}
                <Text
                    numberOfLines={3}
                    className="text-zinc-400 text-[15px] leading-7 mt-2"
                >
                    {description}
                </Text>

                {/* Bottom */}
                <View className="flex-row items-center justify-between mt-5">

                    {/* Left */}
                    <View className="flex-row items-center">

                        {/* Play */}
                        <TouchableOpacity
                            activeOpacity={0.85}
                            onPress={handlePlayPress}
                            className="flex-row items-center bg-white rounded-full pr-4"
                        >

                            <IconButton
                                size="sm"
                                color="bg-white"
                                icon={
                                    <Ionicons
                                        name="play"
                                        size={13}
                                        color="black"
                                    />
                                }
                            />

                            <Text className="text-black text-sm font-semibold -ml-1">
                                {duration}
                            </Text>
                        </TouchableOpacity>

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
                        onPressIn={handleMorePress}
                    />
                </View>
            </TouchableOpacity>
        );
    };

const NoteCard = memo(
    NoteCardComponent
);

export default NoteCard;