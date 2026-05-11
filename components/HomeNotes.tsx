import React, { useState } from "react";
import {
    View,
    Text,
    TouchableOpacity,
    Alert,
    Share,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import * as Clipboard from 'expo-clipboard';

import IconButton from "./IconButton";
import PopupMenu from "./ModalMenu";
import { notesService } from "@/service/notes/notesService";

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

const NoteCard: React.FC<NoteCardProps> = ({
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
    const [menuVisible, setMenuVisible] = useState(false);

    const handleCopyTranscript = async () => {
        await Clipboard.setStringAsync(description);
        setMenuVisible(false);
        Alert.alert("Success", "Transcript copied to clipboard");
    };

    const handleShare = async () => {
        try {
            await Share.share({
                message: `${title}\n\n${description}`,
            });
            setMenuVisible(false);
        } catch (error) {
            console.error(error);
        }
    };

    const handleDelete = () => {
        Alert.alert("Delete Note", "Are you sure you want to delete this note?", [
            { text: "Cancel" },
            {
                text: "Delete",
                style: "destructive",
                onPress: async () => {
                    try {
                        await notesService.deleteNote(id);
                        setMenuVisible(false);
                        onRefresh?.();
                    } catch (error) {
                        Alert.alert("Error", "Failed to delete note");
                    }
                },
            },
        ]);
    };

    return (
        <TouchableOpacity 
            activeOpacity={0.7} 
            onPress={onPress}
            className="px-4 py-5"
        >
            <Text className="text-zinc-500 text-[11px] font-medium tracking-[1px] uppercase">
                {date}
            </Text>

            <Text className="text-white text-xl font-bold mt-2 tracking-tight">
                {title}
            </Text>

            <Text
                numberOfLines={3}
                className="text-zinc-400 text-[15px] leading-7 mt-2 font-regular"
            >
                {description}
            </Text>

            <View className="flex-row items-center justify-between mt-5">
                <View className="flex-row items-center">
                    <TouchableOpacity
                        activeOpacity={0.85}
                        onPress={(e) => {
                            e.stopPropagation();
                            onAudioPress?.();
                        }}
                        className="flex-row items-center bg-white rounded-full pr-4"
                    >
                        <IconButton
                            size="sm"
                            color="bg-white"
                            icon={<Ionicons name="play" size={13} color="black" />}
                        />
                        <Text className="text-black text-sm font-semibold -ml-1">
                            {duration}
                        </Text>
                    </TouchableOpacity>

                    {extraCount ? (
                        <View className="flex-row items-center ml-3">
                            <Ionicons name="albums-outline" size={16} color="#71717a" />
                            <Text className="text-zinc-400 text-sm font-medium ml-1.5">
                                +{extraCount}
                            </Text>
                        </View>
                    ) : null}
                </View>

                <IconButton
                    size="sm"
                    rounded="full"
                    color="bg-zinc-900"
                    icon={<Ionicons name="ellipsis-horizontal" size={18} color="white" />}
                    onPress={() => setMenuVisible(true)}
                />
            </View>

            <PopupMenu
                visible={menuVisible}
                onClose={() => setMenuVisible(false)}
                items={[
                    { id: "copy", label: "Copy transcript", icon: "copy-outline", onPress: handleCopyTranscript },
                    { id: "share", label: "Share Note", icon: "share-social-outline", onPress: handleShare },
                    { id: "delete", label: "Delete Note", icon: "trash-outline", danger: true, onPress: handleDelete },
                ]}
            />
        </TouchableOpacity>
    );
};

export default NoteCard;