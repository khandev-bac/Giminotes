import React, { useState } from "react";
import {
    View,
    Text,
    TouchableOpacity,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";

import IconButton from "./IconButton";
import PopupMenu from "./ModalMenu";

interface NoteCardProps {
    date: string;
    title: string;
    description: string;
    duration?: string;
    extraCount?: number;
    onMorePress?: () => void;
    onAudioPress?: () => void;
}

const NoteCard: React.FC<NoteCardProps> = ({
    date,
    title,
    description,
    duration = "00:10",
    extraCount,
    onMorePress,
    onAudioPress,
}) => {
    const [menuVisible, setMenuVisible] = useState(false);

    const handleMorePress = () => {
        setMenuVisible(true);
        onMorePress?.();
    };

    return (
        <View className="px-4 py-5">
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
                numberOfLines={3}
                className="text-zinc-400 text-[15px] leading-7 mt-2 font-regular"
            >
                {description}
            </Text>

            {/* Bottom */}
            <View className="flex-row items-center justify-between mt-5">
                {/* Left */}
                <View className="flex-row items-center">
                    {/* Audio Button */}
                    <TouchableOpacity
                        activeOpacity={0.85}
                        onPress={onAudioPress}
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

                    {/* Extra Count */}
                    {extraCount ? (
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
                    ) : null}
                </View>

                {/* More Button */}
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
                    onPress={handleMorePress}
                />
            </View>

            {/* Bottom Sheet Menu */}
            <PopupMenu
                visible={menuVisible}
                onClose={() => setMenuVisible(false)}
                items={[
                    {
                        id: "Copy transcript",
                        label: "Copy transcript",
                        icon: "copy-outline",
                        onPress: () => {
                            console.log("Edit");
                        },
                    }
                    ,
                    {
                        id: "edit",
                        label: "Edit Note",
                        icon: "create-outline",
                        onPress: () => {
                            console.log("Edit");
                        },
                    },
                    {
                        id: "share",
                        label: "Share Note",
                        icon: "share-social-outline",
                        onPress: () => {
                            console.log("Share");
                        },
                    },
                    {
                        id: "delete",
                        label: "Delete Note",
                        icon: "trash-outline",
                        danger: true,
                        onPress: () => {
                            console.log("Delete");
                        },
                    },
                ]}
            />
        </View>
    );
};

export default NoteCard;