import React, {
  useEffect,
  useState,
  useCallback,
} from "react";

import {
    View,
    Text,
    TouchableOpacity,
    TextInput,
    ScrollView,
    KeyboardAvoidingView,
    Platform,
    ActivityIndicator,
} from "react-native";

import {
    router,
    useLocalSearchParams,
} from "expo-router";
import { notesService } from "@/service/notes/notesService";
import { useApi } from "@/hooks/useApi";


const NoteEditScreen = () => {
    const { id } = useLocalSearchParams();

    const [title, setTitle] =
        useState("");

    const [content, setContent] =
        useState("");

     const onSuccess = useCallback((data: any) => {
         setTitle(data.title || "");
         setContent(data.transcript || "");
     }, []);
     
     const { loading, execute: fetchNote } = useApi(notesService.getNoteDetails, {
         onSuccess,
     });

     const onSuccessUpdate = useCallback(() => {
         router.back();
     }, []);
     
     const { loading: saving, execute: updateNote } = useApi(notesService.updateNote, {
         successMessage: "Note updated successfully",
         onSuccess: onSuccessUpdate,
     });

    // Fetch Note
    useEffect(() => {
        if (id && typeof id === 'string') {
            fetchNote(id);
        }
    }, [id, fetchNote]);

    // Save Note
    const handleSave = async () => {
        if (id && typeof id === 'string') {
            await updateNote(id, {
                title,
                transcript: content,
            });
        }
    };

    if (loading) {
        return (
            <View className="flex-1 bg-black items-center justify-center">
                <ActivityIndicator
                    size="large"
                    color="white"
                />
            </View>
        );
    }

    return (
        <KeyboardAvoidingView
            behavior={
                Platform.OS === "ios"
                    ? "padding"
                    : undefined
            }
            className="flex-1 bg-black"
        >
            {/* Header */}
            <View className="px-5 pt-14 pb-5 border-b border-zinc-900">
                <View className="flex-row items-center justify-between">
                    {/* Cancel */}
                    <TouchableOpacity
                        activeOpacity={0.8}
                        onPress={() =>
                            router.back()
                        }
                    >
                        <Text className="text-zinc-400 text-[18px] font-medium">
                            Cancel
                        </Text>
                    </TouchableOpacity>

                    {/* Save */}
                    <TouchableOpacity
                        activeOpacity={0.8}
                        disabled={saving}
                        onPress={handleSave}
                    >
                        <Text className="text-blue-500 text-[18px] font-semibold">
                            {saving
                                ? "Saving..."
                                : "Save"}
                        </Text>
                    </TouchableOpacity>
                </View>
            </View>

            {/* Editor */}
            <ScrollView
                showsVerticalScrollIndicator={
                    false
                }
                keyboardShouldPersistTaps="handled"
                contentContainerStyle={{
                    paddingHorizontal: 20,
                    paddingTop: 26,
                    paddingBottom: 140,
                }}
            >
                {/* Title */}
                <TextInput
                    value={title}
                    onChangeText={setTitle}
                    placeholder="Note title"
                    placeholderTextColor="#52525b"
                    multiline
                    className="text-white text-[22px] font-bold tracking-tight leading-8"
                    style={{
                        padding: 0,
                    }}
                />

                {/* Content */}
                <TextInput
                    value={content}
                    onChangeText={setContent}
                    placeholder="Start writing..."
                    placeholderTextColor="#52525b"
                    multiline
                    textAlignVertical="top"
                    className="text-white text-[18px] leading-[42px] tracking-tight mt-10"
                    style={{
                        minHeight: 600,
                        padding: 0,
                    }}
                />
            </ScrollView>
        </KeyboardAvoidingView>
    );
};

export default NoteEditScreen;