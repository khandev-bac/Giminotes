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

import { notesService }
    from "@/service/notes/notesService";

const NoteEditScreen = () => {

    const {
        noteId,
        entryId,
    } = useLocalSearchParams();

    const [
        title,
        setTitle,
    ] = useState("");

    const [
        content,
        setContent,
    ] = useState("");

    const [
        loading,
        setLoading,
    ] = useState(true);

    const [
        saving,
        setSaving,
    ] = useState(false);

    // load entry
    const fetchNote =
        useCallback(
            async () => {

                try {

                    if (
                        !noteId ||
                        typeof noteId !==
                        "string"
                    ) {
                        return;
                    }

                    const note =
                        await notesService.getNoteDetails(
                            noteId
                        );

                    const entry =
                        note?.entries?.find(
                            (
                                item: any
                            ) =>
                                String(
                                    item.id
                                ) ===
                                String(
                                    entryId
                                )
                        );

                    if (entry) {

                        setTitle(
                            entry.title ||
                            ""
                        );

                        setContent(
                            entry.transcript ||
                            ""
                        );
                    }

                } catch (
                error
                ) {

                    console.log(
                        "Fetch Note Error:",
                        error
                    );

                } finally {

                    setLoading(
                        false
                    );
                }
            },
            [
                noteId,
                entryId,
            ]
        );

    useEffect(() => {

        fetchNote();

    }, []);

    // save
    const handleSave =
        useCallback(
            async () => {

                try {

                    if (
                        !entryId ||
                        typeof entryId !==
                        "string"
                    ) {

                        console.log(
                            "Invalid entry id"
                        );

                        return;
                    }

                    const cleanTitle =
                        title.trim();

                    const cleanTranscript =
                        content.trim();

                    // validation
                    if (
                        cleanTitle.length === 0 &&
                        cleanTranscript.length === 0
                    ) {

                        return;
                    }

                    setSaving(
                        true
                    );

                    // backend schema
                    const payload = {
                        title:
                            cleanTitle ||
                            "Untitled Note",

                        transcript:
                            cleanTranscript ||
                            "Empty transcript",
                    };

                    console.log(
                        "PATCH ENTRY:",
                        entryId
                    );

                    console.log(
                        "PATCH DATA:",
                        payload
                    );

                    await notesService.editEntry(
                        String(
                            entryId
                        ),
                        payload
                    );

                    router.back();

                } catch (
                error: any
                ) {

                    console.log(
                        "Save Error:",
                        error?.response
                            ?.data || error
                    );

                } finally {

                    setSaving(
                        false
                    );
                }
            },
            [
                entryId,
                title,
                content,
            ]
        );

    // loading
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
                Platform.OS ===
                    "ios"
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
                        onPress={
                            handleSave
                        }
                    >

                        <Text className="text-blue-500 text-[18px] font-semibold">
                            {saving
                                ? "Saving..."
                                : "Save"}
                        </Text>
                    </TouchableOpacity>
                </View>
            </View>

            {/* Body */}
            <ScrollView
                keyboardShouldPersistTaps="handled"
                showsVerticalScrollIndicator={false}
                contentContainerStyle={{
                    padding: 20,
                    paddingBottom: 140,
                }}
            >

                {/* Title */}
                <TextInput
                    value={title}
                    onChangeText={
                        setTitle
                    }
                    placeholder="Note title"
                    placeholderTextColor="#52525b"
                    multiline
                    className="text-white text-[24px] font-bold"
                />

                {/* Content */}
                <TextInput
                    value={content}
                    onChangeText={
                        setContent
                    }
                    placeholder="Write something..."
                    placeholderTextColor="#52525b"
                    multiline
                    textAlignVertical="top"
                    className="text-white text-[18px] leading-9 mt-10"
                    style={{
                        minHeight: 500,
                    }}
                />
            </ScrollView>
        </KeyboardAvoidingView>
    );
};

export default NoteEditScreen;