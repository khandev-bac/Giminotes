import React, { memo, useCallback, useState } from "react";

import {
    View,
    Text,
    Pressable,
    Modal,
    TouchableOpacity,
    ScrollView,
} from "react-native";

import { BlurView } from "expo-blur";

import { Ionicons } from "@expo/vector-icons";

import { router } from "expo-router";

interface FloatingRecorderProps {
    onPressInput?: () => void;

    onPressRecord?: () => void;

    placeholder?: string;

    isRecording?: boolean;

    showAskButton?: boolean;

    hidden?: boolean;

    notes?: Array<{ id: string; title: string; entries?: Array<{ title?: string }> }>;
}

const FloatingRecorderComponent: React.FC<
    FloatingRecorderProps
> = ({
    onPressInput,
    onPressRecord,
    placeholder = "Ask anything",
    isRecording = false,
    showAskButton = true,
    hidden = false,
    notes,
}) => {
    const [modalVisible, setModalVisible] = useState(false);

    const handleAskPress = useCallback(() => {
        if (notes && notes.length > 0) {
            setModalVisible(true);
        } else if (onPressInput) {
            onPressInput();
        }
    }, [notes, onPressInput]);

    const handleSelectNote = useCallback((selectedNoteId: string) => {
        setModalVisible(false);
        router.push({
            pathname: "/creations/askanything",
            params: { id: selectedNoteId },
        });
    }, []);

        // hide completely
        if (hidden) {
            return null;
        }

        return (
            <>
                <View
                    pointerEvents="box-none"
                    style={{
                        position: "absolute",
                        bottom: 24,
                        left: 16,
                        right: 16,
                        zIndex: 9999,
                        elevation: 999,
                    }}
                    className="flex-row items-center justify-end"
                >
{/* Ask */}
                     {showAskButton && (
                         <Pressable
                             onPress={handleAskPress}
                             style={{
                                 flex: 1,
                                 marginRight: 12,
                                 borderRadius: 999,
                                 overflow: "hidden",
                             }}
                         >
                             <View className="h-[58px] rounded-full px-5 flex-row items-center justify-between bg-blue-600">
                                 <View className="flex-row items-center">
                                     <View className="w-8 h-8 rounded-full bg-white/20 items-center justify-center mr-3">
                                         <Ionicons
                                             name="sparkles"
                                             size={15}
                                             color="white"
                                         />
                                     </View>
                                     <Text className="text-white text-[16px] font-semibold tracking-tight">
                                         {placeholder}
                                     </Text>
                                 </View>
                                 <Ionicons name="chevron-forward" size={20} color="rgba(255,255,255,0.7)" />
                             </View>
                         </Pressable>
                     )}

                    {/* Record */}
                    <Pressable
                        onPress={onPressRecord}
                        style={{
                            width: 68,
                            height: 68,
                            borderRadius: 999,
                            justifyContent:
                                "center",
                            alignItems:
                                "center",
                            backgroundColor:
                                "white",
                        }}
                    >
                        <View className="w-[58px] h-[58px] rounded-full bg-red-500 items-center justify-center">
                            {isRecording ? (
                                <View className="w-4 h-4 rounded-[5px] bg-white" />
                            ) : (
                                <Ionicons
                                    name="mic"
                                    size={20}
                                    color="white"
                                />
                            )}
                        </View>
                    </Pressable>
                </View>

                {/* Note Selection Modal for index.tsx */}
                <Modal
                    visible={modalVisible}
                    transparent
                    animationType="fade"
                    onRequestClose={() => setModalVisible(false)}
                >
                    <Pressable
                        style={{ flex: 1, backgroundColor: "rgba(0,0,0,0.5)" }}
                        onPress={() => setModalVisible(false)}
                    />
                    <BlurView
                        intensity={25}
                        tint="dark"
                        style={{
                            position: "absolute",
                            bottom: 120,
                            left: 16,
                            right: 16,
                            maxHeight: 300,
                            borderRadius: 20,
                            overflow: "hidden",
                            zIndex: 10000,
                            elevation: 100,
                        }}
                    >
                        <View className="bg-zinc-900/90 rounded-2xl p-4">
                            <Text className="text-white text-[16px] font-semibold mb-3 px-2">
                                Select a note to chat with AI
                            </Text>
                            <ScrollView showsVerticalScrollIndicator={false}>
                                {notes?.map((note) => (
                                    <TouchableOpacity
                                        key={note.id}
                                        onPress={() => handleSelectNote(note.id)}
                                        className="flex-row items-center px-4 py-3 rounded-xl mb-1 bg-white/5"
                                    >
                                        <View className="w-10 h-10 rounded-full bg-blue-500/20 items-center justify-center mr-3">
                                            <Ionicons name="document-text" size={18} color="#60a5fa" />
                                        </View>
                                        <Text className="text-white text-[15px] flex-1" numberOfLines={1}>
                                            {note.entries?.[0]?.title?.trim() || "Untitled Note"}
                                        </Text>
                                    </TouchableOpacity>
                                ))}
                            </ScrollView>
                        </View>
                    </BlurView>
                </Modal>
            </>
        );
    };

const FloatingRecorder = memo(
    FloatingRecorderComponent
);

export default FloatingRecorder;