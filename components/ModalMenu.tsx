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
    BottomSheetView,
    BottomSheetBackdrop,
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

const PopupMenu: React.FC<
    PopupMenuProps
> = ({
    visible,
    onClose,
    items,
}) => {
        const bottomSheetRef =
            useRef<BottomSheet>(null);

        const snapPoints = useMemo(
            () => ["34%"],
            []
        );

        // open / close
        useEffect(() => {
            if (visible) {
                bottomSheetRef.current?.snapToIndex(
                    0
                );
            } else {
                bottomSheetRef.current?.close();
            }
        }, [visible]);

        // backdrop
        const renderBackdrop =
            useCallback(
                (props: any) => (
                    <BottomSheetBackdrop
                        {...props}
                        opacity={0.4}
                        disappearsOnIndex={-1}
                        appearsOnIndex={0}
                    />
                ),
                []
            );

        return (
            <BottomSheet
                ref={bottomSheetRef}
                index={
                    visible ? 0 : -1
                }
                snapPoints={snapPoints}
                enablePanDownToClose
                onClose={onClose}
                backdropComponent={
                    renderBackdrop
                }
                backgroundStyle={{
                    backgroundColor:
                        "#09090b",
                    borderTopLeftRadius: 26,
                    borderTopRightRadius: 26,
                    borderTopWidth: 1,
                    borderColor: "#18181b",
                }}
                handleIndicatorStyle={{
                    backgroundColor:
                        "#3f3f46",
                    width: 40,
                    height: 4,
                }}
            >
                <BottomSheetView className="flex-1 px-5 pt-2 pb-6 bg-zinc-950 rounded-t-[26px]">
                    {/* Menu */}
                    <View className="gap-1.5 mt-2">
                        {items.map((item) => (
                            <TouchableOpacity
                                key={item.id}
                                activeOpacity={
                                    0.8
                                }
                                onPress={() => {
                                    item.onPress?.();

                                    onClose();
                                }}
                                className={clsx(
                                    "flex-row items-center px-4 py-3.5 rounded-2xl",
                                    item.danger
                                        ? "bg-red-500/10"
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
                                        name={
                                            item.icon
                                        }
                                        size={
                                            17
                                        }
                                        color={
                                            item.danger
                                                ? "#ef4444"
                                                : "#ffffff"
                                        }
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
                                    {
                                        item.label
                                    }
                                </Text>

                                {/* Arrow */}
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
                        onPress={onClose}
                        className="mt-3 py-3.5 rounded-2xl items-center bg-zinc-900"
                    >
                        <Text className="text-white text-[15px] font-medium">
                            Cancel
                        </Text>
                    </TouchableOpacity>
                </BottomSheetView>
            </BottomSheet>
        );
    };

export default PopupMenu;