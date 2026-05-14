import React, {
    useState,
    useMemo,
    useEffect,
    useCallback,
    memo,
} from "react";

import {
    View,
    Text,
    ScrollView,
    Pressable,
    ActivityIndicator,
    Share,
    InteractionManager,
} from "react-native";

import {
    router,
    useLocalSearchParams,
} from "expo-router";

import {
    Ionicons,
} from "@expo/vector-icons";

import * as Haptics from "expo-haptics";

import Main from "@/components/Main";

import IconButton from "@/components/IconButton";

import PopupMenu from "@/components/PopupMenu";

import {
    notesService,
} from "@/service/notes/notesService";

import {
    audioService,
} from "@/service/audio/audioService";


// sentence
const SentenceItem = memo(
    ({
        sentence,
        onLongPress,
    }: {
        sentence: string;

        onLongPress: (
            text: string
        ) => void;
    }) => {

        return (
            <Pressable
                delayLongPress={250}
                onLongPress={() =>
                    onLongPress(
                        sentence
                    )
                }
            >
                <Text className="text-white text-[18px] leading-[38px] tracking-tight mb-3">
                    {sentence}.
                </Text>
            </Pressable>
        );
    }
);

const NoteReadScreen = () => {

    const { id } =
        useLocalSearchParams();

    const [noteData,
        setNoteData,
    ] = useState<any>(
        null
    );

    const [loading,
        setLoading,
    ] = useState(
        false
    );

    // instant play ui
    const [isPlaying,
        setIsPlaying,
    ] = useState(
        false
    );

    const [
        selectionMenuVisible,
        setSelectionMenuVisible,
    ] = useState(
        false
    );

    const [
        moreMenuVisible,
        setMoreMenuVisible,
    ] = useState(
        false
    );

    const [
        selectedText,
        setSelectedText,
    ] = useState("");

    // fetch note
    useEffect(() => {

        if (
            !id ||
            typeof id !== "string"
        ) {
            return;
        }

        let mounted =
            true;

        const fetchNote =
            async () => {

                try {

                    setLoading(
                        true
                    );

                    const data =
                        await notesService.getNoteDetails(
                            id
                        );

                    if (
                        mounted
                    ) {

                        setNoteData(
                            data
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

                    if (
                        mounted
                    ) {

                        setLoading(
                            false
                        );
                    }
                }
            };

        fetchNote();

        return () => {

            mounted =
                false;
        };

    }, [id]);

    // note
    const note =
        noteData;

    const entry =
        note?.entries?.[0];

    // transcript
    const displayTranscript =
        entry?.transcript ||
        "";

    // sentences
    const transcriptParts =
        useMemo(
            () => {

                return displayTranscript
                    .split(
                        /(?<=\.)\s+/
                    )
                    .filter(
                        Boolean
                    );

            },
            [displayTranscript]
        );

    // selection
    const handleTextSelection =
        useCallback(
            async (
                text: string
            ) => {

                await Haptics.impactAsync(
                    Haptics
                        .ImpactFeedbackStyle
                        .Medium
                );

                setSelectedText(
                    text
                );

                setSelectionMenuVisible(
                    true
                );

            },
            []
        );

    // dictionary
    const handleAddToDictionary =
        useCallback(
            async () => {

                setSelectionMenuVisible(
                    false
                );

            },
            [selectedText]
        );

    // ask ai
    const handleAskAI =
        useCallback(
            () => {

                setSelectionMenuVisible(
                    false
                );

                router.push({
                    pathname:
                        "/creations/askanything",

                    params: {
                        id:
                            id as string,

                        text:
                            selectedText,
                    },
                });

            },
            [
                selectedText,
                id,
            ]
        );

    // search
    const handleSearch =
        useCallback(
            () => {

                setSelectionMenuVisible(
                    false
                );

                router.push({
                    pathname:
                        "/search",

                    params: {
                        q:
                            selectedText,
                    },
                });

            },
            [selectedText]
        );

    // play audio
    // play / pause audio
    const handlePlayAudio =
        useCallback(
            async () => {

                if (
                    !entry?.audioUrl
                ) {
                    return;
                }

                try {

                    // STOP
                    if (
                        isPlaying
                    ) {

                        await audioService.stopAudio();

                        setIsPlaying(
                            false
                        );

                        return;
                    }

                    // PLAY
                    setIsPlaying(
                        true
                    );

                    await audioService.playAudio(
                        entry.audioUrl
                    );

                } catch (
                error
                ) {

                    console.log(
                        "Audio Error:",
                        error
                    );

                    setIsPlaying(
                        false
                    );
                }

            },
            [
                entry,
                isPlaying,
            ]
        );
    // share
    const handleShare =
        useCallback(
            async () => {

                try {

                    await Share.share({
                        message:
                            `${entry?.title || "Note"}\n\n${displayTranscript}`,
                    });

                } catch (
                error
                ) {

                    console.log(
                        "Share Error:",
                        error
                    );
                }

            },
            [
                entry,
                displayTranscript,
            ]
        );

    // view creations
    const handleViewCreations =
        useCallback(
            () => {
                router.push({
                    pathname: "/creations",
                    params: {
                        id: id as string,
                    },
                });
            },
            [id]
        );

    // delete
    const handleDelete =
        useCallback(
            async () => {

                try {

                    setMoreMenuVisible(
                        false
                    );

                    await notesService.deleteNote(
                        id as string
                    );

                    router.back();

                } catch (
                error
                ) {

                    console.log(
                        "Delete Error:",
                        error
                    );
                }

            },
            [id]
        );

    // loading
    if (loading) {

        return (
            <Main>

                <View className="flex-1 items-center justify-center">

                    <ActivityIndicator
                        size="large"
                        color="white"
                    />
                </View>
            </Main>
        );
    }

    return (
        <Main>

            {/* Header */}
            <View className="px-5 pt-6 pb-5 flex-row items-center justify-between">

                {/* Back */}
                <IconButton
                    size="md"
                    rounded="full"
                    color="bg-zinc-900"
                    icon={
                        <Ionicons
                            name="arrow-back"
                            size={18}
                            color="white"
                        />
                    }
                    onPress={() =>
                        router.back()
                    }
                />

                {/* Title */}
                <Text className="text-white text-[18px] font-semibold tracking-tight">
                    Note
                </Text>

                {/* Actions */}
                <View className="flex-row items-center">

                    {/* Play */}
                    {entry?.audioUrl && (

                        <IconButton
                            size="md"
                            rounded="full"
                            color="bg-zinc-900"
                            icon={
                                <Ionicons
                                    name={
                                        isPlaying
                                            ? "pause"
                                            : "play"
                                    }
                                    size={18}
                                    color="white"
                                />
                            }
                            onPress={
                                handlePlayAudio
                            }
                        />
                    )}

                    {/* Share */}
                    <View className="ml-2">

                        <IconButton
                            size="md"
                            rounded="full"
                            color="bg-zinc-900"
                            icon={
                                <Ionicons
                                    name="share-outline"
                                    size={18}
                                    color="white"
                                />
                            }
                            onPress={
                                handleShare
                            }
                         />
                     </View>

                     {/* Creations */}
                     <View className="ml-2">
                         <IconButton
                             size="md"
                             rounded="full"
                             color="bg-zinc-900"
                             icon={
                                 <Ionicons
                                     name="sparkles"
                                     size={18}
                                     color="white"
                                 />
                             }
                             onPress={handleViewCreations}
                         />
                     </View>

                     {/* More */}
                     <View className="ml-2">

                        <IconButton
                            size="md"
                            rounded="full"
                            color="bg-zinc-900"
                            icon={
                                <Ionicons
                                    name="ellipsis-horizontal"
                                    size={18}
                                    color="white"
                                />
                            }
                            onPress={() =>
                                setMoreMenuVisible(
                                    true
                                )
                            }
                        />
                    </View>
                </View>
            </View>

            {/* Content */}
            <ScrollView
                removeClippedSubviews
                showsVerticalScrollIndicator={
                    false
                }
                contentContainerStyle={{
                    paddingHorizontal: 22,
                    paddingBottom: 120,
                }}
            >

                {/* Date */}
                <Text className="text-zinc-500 text-[13px] font-medium tracking-tight">

                    {note?.updatedAt
                        ? new Date(
                            note.updatedAt
                        ).toLocaleDateString(
                            "en-US",
                            {
                                month:
                                    "short",

                                day:
                                    "numeric",

                                hour:
                                    "numeric",

                                minute:
                                    "2-digit",
                            }
                        )
                        : "Recently"}
                </Text>

                {/* Title */}
                <Text className="text-white text-[34px] font-bold tracking-tight mt-3">

                    {entry?.title ||
                        "Untitled Note"}
                </Text>

                {/* Transcript */}
                <View className="mt-8">

                    {transcriptParts.map(
                        (
                            sentence: string,
                            index: React.Key | null | undefined
                        ) => (

                            <SentenceItem
                                key={
                                    index
                                }
                                sentence={
                                    sentence
                                }
                                onLongPress={
                                    handleTextSelection
                                }
                            />
                        )
                    )}
                </View>
            </ScrollView>

            {/* Selection Menu */}
            {selectionMenuVisible && (

                <PopupMenu
                    visible
                    onClose={() =>
                        setSelectionMenuVisible(
                            false
                        )
                    }
                    items={[
                        {
                            id:
                                "dictionary",

                            label:
                                "Add to Dictionary",

                            icon:
                                "book-outline",

                            onPress:
                                handleAddToDictionary,
                        },

                        {
                            id:
                                "ask-ai",

                            label:
                                "Ask AI",

                            icon:
                                "sparkles-outline",

                            onPress:
                                handleAskAI,
                        },

                        {
                            id:
                                "search",

                            label:
                                "Search",

                            icon:
                                "search-outline",

                            onPress:
                                handleSearch,
                        },
                    ]}
                />
            )}

            {/* More Menu */}
            {moreMenuVisible && (

                <PopupMenu
                    visible
                    onClose={() =>
                        setMoreMenuVisible(
                            false
                        )
                    }
                    items={[
                        {
                            id:
                                "share",

                            label:
                                "Share",

                            icon:
                                "share-outline",

                            onPress:
                                handleShare,
                        },

                        {
                            id:
                                "creations",

                            label:
                                "View Creations",

                            icon:
                                "sparkles-outline",

                            onPress:
                                handleViewCreations,
                        },
                        {
                            id:
                                "edit",

                            label:
                                "Edit",

                            icon:
                                "create-outline",

                            onPress:
                                () => {

                                    setMoreMenuVisible(
                                        false
                                    );

                                    router.push({
                                        pathname: `/noteEdit/${id}`,
                                        params: {
                                            entryId: String(entry?.id),
                                        },
                                    });
                                },
                        },

                        {
                            id:
                                "delete",

                            label:
                                "Delete",

                            icon:
                                "trash-outline",

                            danger:
                                true,

                            onPress:
                                handleDelete,
                        },
                    ]}
                />
            )}

        </Main>
    );
};

export default memo(
    NoteReadScreen
);