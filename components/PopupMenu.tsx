import React, {
    useMemo,
    useRef,
    useEffect,
    useCallback,
} from "react";

import {
    TouchableOpacity,
    View,
    Text,
} from "react-native";

import BottomSheet, {
    BottomSheetBackdrop,
    BottomSheetView,
} from "@gorhom/bottom-sheet";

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

const PopupMenu = ({
    visible,
    onClose,
    items,
}: PopupMenuProps) => {

    const bottomSheetRef =
        useRef<BottomSheet>(null);

    const snapPoints =
        useMemo(
            () => ["36%"],
            []
        );

    // open / close
    useEffect(() => {

        const timer =
            setTimeout(() => {

                if (visible) {

                    bottomSheetRef.current?.expand();

                } else {

                    bottomSheetRef.current?.close();
                }

            }, 10);

        return () =>
            clearTimeout(timer);

    }, [visible]);

    // backdrop
    const renderBackdrop =
        useCallback(
            (props: any) => (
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

    return (
        <BottomSheet
            ref={bottomSheetRef}
            index={-1}
            snapPoints={snapPoints}
            enablePanDownToClose
            animateOnMount={false}
            backdropComponent={renderBackdrop}
            onClose={onClose}
            backgroundStyle={{
                backgroundColor: "#090909",
                borderTopLeftRadius: 34,
                borderTopRightRadius: 34,
            }}
            handleIndicatorStyle={{
                backgroundColor: "#3f3f46",
                width: 42,
                height: 4,
            }}
        >
            <BottomSheetView className="flex-1 bg-black px-5 pt-3 pb-10">

                {/* Title */}
                <Text className="text-zinc-500 text-[13px] font-semibold uppercase tracking-wider mb-4 ml-1">
                    Note Actions
                </Text>

                {/* Items */}
                <View className="gap-2">
                    {items.map((item) => (
                        <TouchableOpacity
                            key={item.id}
                            activeOpacity={0.8}
                            onPress={() => {

                                item.onPress?.();

                                requestAnimationFrame(
                                    onClose
                                );
                            }}
                            className={clsx(
                                "flex-row items-center px-4 py-4 rounded-[22px]",
                                item.danger
                                    ? "bg-red-500/10"
                                    : "bg-zinc-900"
                            )}
                        >

                            {/* Icon */}
                            <View
                                className={clsx(
                                    "w-10 h-10 rounded-2xl items-center justify-center",
                                    item.danger
                                        ? "bg-red-500/10"
                                        : "bg-zinc-800"
                                )}
                            >
                                <Ionicons
                                    name={item.icon}
                                    size={18}
                                    color={
                                        item.danger
                                            ? "#ef4444"
                                            : "white"
                                    }
                                />
                            </View>

                            {/* Label */}
                            <Text
                                className={clsx(
                                    "ml-4 flex-1 text-[15px] font-medium tracking-tight",
                                    item.danger
                                        ? "text-red-400"
                                        : "text-white"
                                )}
                            >
                                {item.label}
                            </Text>

                            {/* Arrow */}
                            <Ionicons
                                name="chevron-forward"
                                size={16}
                                color="#71717a"
                            />
                        </TouchableOpacity>
                    ))}
                </View>

                {/* Cancel */}
                <TouchableOpacity
                    activeOpacity={0.85}
                    onPress={onClose}
                    className="mt-4 h-14 rounded-[22px] bg-zinc-900 items-center justify-center"
                >
                    <Text className="text-white text-[15px] font-semibold">
                        Cancel
                    </Text>
                </TouchableOpacity>

            </BottomSheetView>
        </BottomSheet>
    );
};

export default PopupMenu;