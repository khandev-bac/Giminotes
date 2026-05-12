import React, {
    memo,
    useCallback,
    useMemo,
    useState,
} from "react";

import {
    View,
    Text,
    TouchableOpacity,
    Alert,
    Share,
} from "react-native";

import * as Clipboard from "expo-clipboard";

import IconButton from "./IconButton";
import PopupMenu from "./PopupMenu";

import { notesService } from "@/service/notes/notesService";

import { router } from "expo-router";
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
}) => {
        const [menuVisible, setMenuVisible] =
            useState(false);

        // copy
        const handleCopyTranscript =
            useCallback(async () => {
                try {
                    await Clipboard.setStringAsync(
                        description
                    );

                    setMenuVisible(
                        false
                    );

                    Alert.alert(
                        "Copied",
                        "Transcript copied to clipboard"
                    );
                } catch (error) {
                    console.log(error);
                }
            }, [description]);

        // share
        const handleShare =
            useCallback(async () => {
                try {
                    await Share.share({
                        message: `${title}\n\n${description}`,
                    });

                    setMenuVisible(
                        false
                    );
                } catch (error) {
                    console.log(error);
                }
            }, [title, description]);

        // edit
        const handleEdit = useCallback(() => {
            router.push(`/noteEdit/${id}`);
            setMenuVisible(false);
        }, [id]);

        // delete
        const handleDelete =
            useCallback(() => {
                Alert.alert(
                    "Delete Note",
                    "Are you sure you want to delete this note?",
                    [
                        {
                            text: "Cancel",
                            style: "cancel",
                        },

                        {
                            text: "Delete",

                            style:
                                "destructive",

                            onPress:
                                async () => {
                                    try {
                                        await notesService.deleteNote(
                                            id
                                        );

                                        setMenuVisible(
                                            false
                                        );

                                        onRefresh?.();
                                    } catch (error) {
                                        Alert.alert(
                                            "Error",
                                            "Failed to delete note"
                                        );
                                    }
                                },
                        },
                    ]
                );
            }, [id, onRefresh]);

        // menu items
        const menuItems =
            useMemo(
                () => [
                    {
                        id: "copy",

                        label:
                            "Copy transcript",

                        icon: "copy-outline" as const,

                        onPress:
                            handleCopyTranscript,
                    },

                    {
                        id: "share",

                        label:
                            "Share Note",

                        icon:
                            "share-social-outline" as const,

                        onPress:
                            handleShare,
                    },

                    {
                        id: "edit",

                        label:
                            "Edit Note",

                        icon:
                            "create-outline" as const,

                        onPress:
                            handleEdit,
                    },

                    {
                        id: "delete",

                        label:
                            "Delete Note",

                        icon:
                            "trash-outline" as const,

                        danger: true,

                        onPress:
                            handleDelete,
                    },
                ],
                [
                    handleCopyTranscript,
                    handleShare,
                    handleEdit,
                    handleDelete,
                ]
            );

        // play
        const handlePlayPress =
            useCallback(
                (e: any) => {
                    e.stopPropagation();

                    onAudioPress?.();
                },
                [onAudioPress]
            );

        // open menu
        const handleOpenMenu =
            useCallback(() => {
                setMenuVisible(true);
            }, []);

        // close menu
        const handleCloseMenu =
            useCallback(() => {
                setMenuVisible(false);
            }, []);

        return (
            <>
                <TouchableOpacity
                    activeOpacity={
                        0.7
                    }
                    onPress={onPress}
                    className="px-4 py-5"
                >
                    {/* Date */}
                    <Text className="text-zinc-500 text-[11px] font-medium tracking-[1px] uppercase">
                        {date}
                    </Text>

                    {/* Title */}
                    <Text className="text-white text-xl font-bold mt-2 tracking-tight">
                        {title}
                    </Text>

                    {/* Description */}
                    <Text
                        numberOfLines={
                            3
                        }
                        className="text-zinc-400 text-[15px] leading-7 mt-2 font-regular"
                    >
                        {description}
                    </Text>

                    {/* Bottom */}
                    <View className="flex-row items-center justify-between mt-5">
                        {/* Left */}
                        <View className="flex-row items-center">
                            {/* Play */}
                            <TouchableOpacity
                                activeOpacity={
                                    0.85
                                }
                                onPress={
                                    handlePlayPress
                                }
                                className="flex-row items-center bg-white rounded-full pr-4"
                            >
                                <IconButton
                                    size="sm"
                                    color="bg-white"
                                    icon={
                                        <Ionicons
                                            name="play"
                                            size={
                                                13
                                            }
                                            color="black"
                                        />
                                    }
                                />

                                <Text className="text-black text-sm font-semibold -ml-1">
                                    {
                                        duration
                                    }
                                </Text>
                            </TouchableOpacity>

                            {/* Extra */}
                            {!!extraCount && (
                                <View className="flex-row items-center ml-3">
                                    <Ionicons
                                        name="albums-outline"
                                        size={
                                            16
                                        }
                                        color="#71717a"
                                    />

                                    <Text className="text-zinc-400 text-sm font-medium ml-1.5">
                                        +
                                        {
                                            extraCount
                                        }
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
                                    size={
                                        18
                                    }
                                    color="white"
                                />
                            }
                            onPress={
                                handleOpenMenu
                            }
                        />
                    </View>
                </TouchableOpacity>

                {/* Menu */}
                <PopupMenu
                    visible={
                        menuVisible
                    }
                    onClose={
                        handleCloseMenu
                    }
                    items={menuItems}
                />
            </>
        );
    };

const NoteCard = memo(
    NoteCardComponent
);

export default NoteCard;