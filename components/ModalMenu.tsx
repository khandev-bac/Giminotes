import React, { useRef, useEffect } from "react";
import {
    Modal,
    TouchableOpacity,
    View,
    Text,
    Animated,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { clsx } from "clsx";

interface MenuItem {
    id: string;
    label: string;
    icon: keyof typeof Ionicons.glyphMap;
    onPress?: () => void;
    danger?: boolean;
}

interface PopupMenuProps {
    visible: boolean;
    onClose: () => void;
    items: MenuItem[];
}

const PopupMenu: React.FC<PopupMenuProps> = ({
    visible,
    onClose,
    items,
}) => {
    const slideAnim = useRef(new Animated.Value(40)).current;
    const fadeAnim = useRef(new Animated.Value(0)).current;

    useEffect(() => {
        if (visible) {
            Animated.parallel([
                Animated.spring(slideAnim, {
                    toValue: 0,
                    useNativeDriver: true,
                    damping: 18,
                    stiffness: 180,
                }),
                Animated.timing(fadeAnim, {
                    toValue: 1,
                    duration: 180,
                    useNativeDriver: true,
                }),
            ]).start();
        } else {
            Animated.parallel([
                Animated.timing(slideAnim, {
                    toValue: 40,
                    duration: 160,
                    useNativeDriver: true,
                }),
                Animated.timing(fadeAnim, {
                    toValue: 0,
                    duration: 160,
                    useNativeDriver: true,
                }),
            ]).start();
        }
    }, [visible]);

    const handleClose = () => {
        Animated.parallel([
            Animated.timing(slideAnim, {
                toValue: 40,
                duration: 160,
                useNativeDriver: true,
            }),
            Animated.timing(fadeAnim, {
                toValue: 0,
                duration: 160,
                useNativeDriver: true,
            }),
        ]).start(() => onClose());
    };

    if (!visible) return null;

    return (
        <Modal
            visible={visible}
            transparent
            animationType="none"
            onRequestClose={handleClose}
        >
            {/* Overlay */}
            <Animated.View
                style={{ opacity: fadeAnim }}
                className="flex-1 bg-black/25 justify-end"
            >
                <TouchableOpacity
                    activeOpacity={1}
                    onPress={handleClose}
                    className="flex-1"
                />
            </Animated.View>

            {/* Sheet */}
            <Animated.View
                style={{
                    transform: [{ translateY: slideAnim }],
                }}
                className="absolute bottom-0 left-0 right-0 bg-zinc-950 rounded-t-[26px] border-t border-zinc-900 px-5 pt-3 pb-6"
            >
                {/* Handle */}
                <View className="items-center mb-5">
                    <View className="w-10 h-1 bg-zinc-700 rounded-full" />
                </View>

                {/* Menu */}
                <View className="gap-1.5">
                    {items.map((item) => (
                        <TouchableOpacity
                            key={item.id}
                            activeOpacity={0.8}
                            onPress={() => {
                                item.onPress?.();
                                handleClose();
                            }}
                            className={clsx(
                                "flex-row items-center px-4 py-3.5 rounded-2xl",
                                item.danger
                                    ? "bg-red-500/8"
                                    : "bg-zinc-900"
                            )}
                        >
                            {/* Icon */}
                            <View
                                className={clsx(
                                    "w-9 h-9 rounded-xl items-center justify-center",
                                    item.danger
                                        ? "bg-red-500/10"
                                        : "bg-zinc-800"
                                )}
                            >
                                <Ionicons
                                    name={item.icon}
                                    size={17}
                                    color={item.danger ? "#ef4444" : "#ffffff"}
                                />
                            </View>

                            {/* Label */}
                            <Text
                                className={clsx(
                                    "ml-3 flex-1 text-[15px] font-medium tracking-tight",
                                    item.danger
                                        ? "text-red-400"
                                        : "text-white"
                                )}
                            >
                                {item.label}
                            </Text>

                            {/* Chevron */}
                            <Ionicons
                                name="chevron-forward"
                                size={15}
                                color="#71717a"
                            />
                        </TouchableOpacity>
                    ))}
                </View>

                {/* Cancel */}
                <TouchableOpacity
                    activeOpacity={0.8}
                    onPress={handleClose}
                    className="mt-3 py-3.5 rounded-2xl items-center bg-zinc-900"
                >
                    <Text className="text-white text-[15px] font-medium">
                        Cancel
                    </Text>
                </TouchableOpacity>
            </Animated.View>
        </Modal>
    );
};

export default PopupMenu;