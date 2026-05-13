import React, {
    useEffect,
    useState,
    useCallback,
    useMemo,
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

    // ============================================
    // PARAMS: Handle Expo Router [id].tsx routing
    // ============================================
    // Route file: noteEdit/[id].tsx
    // Expo Router provides: params.id (the dynamic segment)
    // Custom param passed: params.entryId
    const params =
        useLocalSearchParams();

    const noteId =
        params.id as string | undefined;

    const entryId =
        params.entryId as string | undefined;

    // ============================================
    // STATE: Form fields & UI states
    // ============================================
    const [title,
        setTitle,
    ] = useState("");

    const [content,
        setContent,
    ] = useState("");

    const [loading,
        setLoading,
    ] = useState(true);

    const [saving,
        setSaving,
    ] = useState(false);

    const [error,
        setError,
    ] = useState<string | null>(
        null
    );

    // ============================================
    // VALIDATION: Check required params
    // ============================================
    const isValidParams =
        useMemo(() => {

            const valid =
                typeof noteId === "string" &&
                typeof entryId === "string" &&
                noteId.length > 0 &&
                entryId.length > 0;

            return valid;

        }, [noteId, entryId]);

    // ============================================
    // FETCH: Load note and find matching entry
    // ============================================
    const fetchNote =
        useCallback(
            async () => {

                try {

                    // Guard: Ensure params are valid
                    if (!isValidParams) {

                        setError(
                            "Invalid note or entry ID. Cannot load data."
                        );

                        setLoading(false);

                        return;
                    }

                    // Fetch full note with all entries
                    const note =
                        await notesService.getNoteDetails(
                            noteId
                        );

                    // Guard: Note not found
                    if (!note) {

                        setError(
                            "Note not found."
                        );

                        setLoading(false);

                        return;
                    }

                    // Guard: No entries
                    if (
                        !Array.isArray(
                            note.entries
                        ) ||
                        note.entries.length === 0
                    ) {

                        setError(
                            "No entries found in this note."
                        );

                        setLoading(false);

                        return;
                    }

                    // Find entry by ID (safe string comparison)
                    const entry =
                        note.entries.find(
                            (item: any) =>
                                String(
                                    item.id
                                ) ===
                                String(
                                    entryId
                                )
                        );

                    // Guard: Entry not found
                    if (!entry) {

                        setError(
                            "Entry not found in this note."
                        );

                        setLoading(false);

                        return;
                    }

                    // Safely extract title and transcript
                    const fetchedTitle =
                        entry.title?.trim() || "";

                    const fetchedTranscript =
                        entry.transcript?.trim() || "";

                    // Set form state
                    setTitle(
                        fetchedTitle
                    );

                    setContent(
                        fetchedTranscript
                    );

                    setError(
                        null
                    );

                    setLoading(
                        false
                    );

                } catch (err: any) {

                    console.error(
                        "Fetch Note Error:",
                        err
                    );

                    setError(
                        err?.message ||
                        "Failed to load note. Please try again."
                    );

                    setLoading(false);
                }
            },
            [
                isValidParams,
                noteId,
                entryId,
            ]
        );

    // ============================================
    // EFFECT: Fetch on mount
    // ============================================
    useEffect(() => {

        fetchNote();

    }, [fetchNote]);

    // ============================================
    // SAVE: Persist edits to backend
    // ============================================
    const handleSave =
        useCallback(
            async () => {

                try {

                    // Guard: Params valid
                    if (!isValidParams) {

                        console.log(
                            "Invalid params for save"
                        );

                        return;
                    }

                    // Guard: Entry ID valid
                    if (
                        !entryId ||
                        typeof entryId !== "string"
                    ) {

                        console.log(
                            "Invalid entry id"
                        );

                        return;
                    }

                    // Trim whitespace
                    const cleanTitle =
                        title.trim();

                    const cleanTranscript =
                        content.trim();

                    // Validation: At least something provided
                    if (
                        cleanTitle.length === 0 &&
                        cleanTranscript.length === 0
                    ) {

                        setError(
                            "Note cannot be empty. Please add a title or content."
                        );

                        return;
                    }

                    setSaving(
                        true
                    );

                    setError(
                        null
                    );

                    // Build payload matching backend schema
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

                    // Call API
                    await notesService.editEntry(
                        entryId,
                        payload
                    );

                    // Success: navigate back
                    router.back();

                } catch (
                err: any
                ) {

                    console.error(
                        "Save Error:",
                        err
                    );

                    setError(
                        err?.response?.data?.message ||
                        err?.message ||
                        "Failed to save. Please try again."
                    );

                } finally {

                    setSaving(
                        false
                    );
                }
            },
            [
                isValidParams,
                entryId,
                title,
                content,
            ]
        );

    // ============================================
    // RENDER: Loading state
    // ============================================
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

    // ============================================
    // RENDER: Error state
    // ============================================
    if (error) {

        return (
            <View className="flex-1 bg-black px-6 items-center justify-center">

                <Text className="text-red-500 text-base text-center mb-6">
                    {error}
                </Text>

                <TouchableOpacity
                    onPress={() =>
                        router.back()
                    }
                    activeOpacity={0.8}
                    className="px-6 py-3 bg-white rounded-lg"
                >

                    <Text className="text-black font-semibold text-base">
                        Go Back
                    </Text>
                </TouchableOpacity>
            </View>
        );
    }

    // ============================================
    // RENDER: Edit form
    // ============================================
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

                    {/* Cancel Button */}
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

                    {/* Save Button */}
                    <TouchableOpacity
                        activeOpacity={0.8}
                        disabled={
                            saving ||
                            !isValidParams
                        }
                        onPress={
                            handleSave
                        }
                    >

                        <Text className={`text-[18px] font-semibold ${saving ||
                            !isValidParams
                            ? "text-zinc-600"
                            : "text-blue-500"
                            }`}>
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

                {/* Title Input */}
                <TextInput
                    value={title}
                    onChangeText={
                        setTitle
                    }
                    placeholder="Note title"
                    placeholderTextColor="#52525b"
                    multiline
                    className="text-white text-[24px] font-bold"
                    editable={!saving}
                />

                {/* Transcript Input */}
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
                    editable={!saving}
                />
            </ScrollView>
        </KeyboardAvoidingView>
    );
};

export default NoteEditScreen;