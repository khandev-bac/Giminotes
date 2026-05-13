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

                    if (!isValidParams) {

                        setError(
                            "Invalid note or entry ID. Cannot load data."
                        );

                        setLoading(false);

                        return;
                    }

                    const note =
                        await notesService.getNoteDetails(
                            noteId
                        );

                    if (!note) {

                        setError(
                            "Note not found."
                        );

                        setLoading(false);

                        return;
                    }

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

                    if (!entry) {

                        setError(
                            "Entry not found in this note."
                        );

                        setLoading(false);

                        return;
                    }

                    // Extract and set state
                    const fetchedTitle =
                        entry.title?.trim() || "";

                    const fetchedTranscript =
                        entry.transcript?.trim() || "";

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

                    console.log('[FetchNote] Data loaded:', {
                        fetchedTitle,
                        fetchedTranscript,
                    });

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

                        setError("Invalid parameters");
                        return;
                    }

                    // Guard: Entry ID valid
                    if (
                        !entryId ||
                        typeof entryId !== "string"
                    ) {

                        setError("Invalid entry ID");
                        return;
                    }

                    // Get trimmed values
                    const trimmedTitle =
                        String(title ?? "").trim();

                    const trimmedTranscript =
                        String(content ?? "").trim();

                    // ✅ CRITICAL FIX: At least one field must have content
                    if (
                        trimmedTitle.length === 0 &&
                        trimmedTranscript.length === 0
                    ) {

                        setError(
                            "Please enter a title or content before saving."
                        );

                        return;
                    }

                    setSaving(true);
                    setError(null);

                    // ✅ Build payload with ONLY fields that have content
                    // This ensures we never send empty strings
                    const payload: {
                        title?: string;
                        transcript?: string;
                    } = {};

                    if (trimmedTitle.length > 0) {
                        payload.title = trimmedTitle;
                    }

                    if (trimmedTranscript.length > 0) {
                        payload.transcript = trimmedTranscript;
                    }

                    console.log(
                        '[SaveEntry] entryId:',
                        entryId
                    );

                    console.log(
                        '[SaveEntry] payload:',
                        JSON.stringify(payload)
                    );

                    // Call API
                    const result =
                        await notesService.editEntry(
                            entryId,
                            payload
                        );

                    console.log(
                        '[SaveEntry] Success:',
                        result
                    );

                    // Navigate back on success
                    router.back();

                } catch (
                err: any
                ) {

                    console.error(
                        "Save Error Full:",
                        err
                    );

                    // Extract meaningful error message
                    let errorMsg = "Failed to save. Please try again.";

                    if (err?.response?.data?.message) {
                        errorMsg = err.response.data.message;
                    } else if (err?.message) {
                        errorMsg = err.message;
                    }

                    // Show error to user
                    setError(errorMsg);

                } finally {

                    setSaving(false);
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

                <Text className="text-zinc-400 mt-4">
                    Loading note...
                </Text>
            </View>
        );
    }

    // ============================================
    // RENDER: Error state
    // ============================================
    if (error && loading === false) {

        return (
            <View className="flex-1 bg-black px-6 items-center justify-center">

                <Text className="text-red-500 text-base text-center mb-6 leading-6">
                    {error}
                </Text>

                <TouchableOpacity
                    onPress={() =>
                        router.back()
                    }
                    activeOpacity={0.8}
                    className="px-8 py-3 bg-white rounded-xl"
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
                        disabled={saving}
                    >

                        <Text className={`text-[18px] font-medium ${saving ? 'text-zinc-600' : 'text-zinc-400'}`}>
                            Cancel
                        </Text>
                    </TouchableOpacity>

                    {/* Save Button */}
                    <TouchableOpacity
                        activeOpacity={0.8}
                        disabled={saving}
                        onPress={
                            handleSave
                        }
                    >

                        <Text className={`text-[18px] font-semibold ${saving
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