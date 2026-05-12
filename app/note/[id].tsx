import React, {
    useState,
    useMemo,
} from "react";

import {
    View,
    Text,
    ScrollView,
    TouchableOpacity,
    Alert,
} from "react-native";

import { router, useLocalSearchParams } from "expo-router";

import { Ionicons } from "@expo/vector-icons";

import * as Haptics from "expo-haptics";

import Main from "@/components/Main";

import IconButton from "@/components/IconButton";

import PopupMenu from "@/components/PopupMenu";

const NoteReadScreen = () => {

    const { id } =
        useLocalSearchParams();

    // mock transcript
    const displayTranscript =
        `Artificial intelligence is transforming the future of productivity. 
        Modern AI systems can summarize meetings, create notes, and help users search information instantly. 
        Voice transcription applications are becoming essential tools for students and professionals. 
        Building beautiful mobile experiences requires performance optimization and smooth animations. 
        Expo and React Native enable developers to create premium cross platform applications quickly.`;

    // selection
    const [
        selectionMenuVisible,
        setSelectionMenuVisible,
    ] = useState(false);

    const [selectedText,
        setSelectedText,
    ] = useState("");

    // transcript split
    const transcriptParts =
        useMemo(
            () =>
                displayTranscript
                    .split(". ")
                    .filter(Boolean),
            []
        );

    // long press
    const handleTextSelection =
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

            requestAnimationFrame(
                () => {

                    setSelectionMenuVisible(
                        true
                    );
                }
            );
        };

    // dictionary
    const handleAddToDictionary =
        async () => {

            try {

                // your api here

                Alert.alert(
                    "Added",
                    `"${selectedText}" added to dictionary`
                );

            } catch {

                Alert.alert(
                    "Error",
                    "Failed to add word"
                );
            }

            setSelectionMenuVisible(
                false
            );
        };

    // ask ai
    const handleAskAI =
        () => {

            setSelectionMenuVisible(
                false
            );

            router.push({
                pathname:
                    "/ask-ai",

                params: {
                    id:
                        id as string,

                    text:
                        selectedText,
                },
            });
        };

    // search
    const handleSearch =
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
        };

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

                {/* Empty */}
                <View className="w-11" />
            </View>

            {/* Content */}
            <ScrollView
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
                    May 12, 10:24 AM
                </Text>

                {/* Title */}
                <Text className="text-white text-[34px] font-bold tracking-tight mt-3">
                    AI Meeting Notes
                </Text>

                {/* Transcript */}
                <View className="mt-8">

                    {transcriptParts.map(
                        (
                            sentence,
                            index
                        ) => (

                            <TouchableOpacity
                                key={index}
                                activeOpacity={0.7}
                                delayLongPress={250}
                                onLongPress={() =>
                                    handleTextSelection(
                                        sentence
                                    )
                                }
                            >

                                <Text className="text-white text-[18px] leading-[38px] tracking-tight mb-3">
                                    {sentence}.
                                </Text>

                            </TouchableOpacity>
                        )
                    )}

                </View>
            </ScrollView>

            {/* Selection Popup */}
            <PopupMenu
                visible={
                    selectionMenuVisible
                }
                onClose={() =>
                    setSelectionMenuVisible(
                        false
                    )
                }
                items={[
                    {
                        id: "dictionary",

                        label:
                            "Add to Dictionary",

                        icon:
                            "book-outline",

                        onPress:
                            handleAddToDictionary,
                    },

                    {
                        id: "ask-ai",

                        label:
                            "Ask AI",

                        icon:
                            "sparkles-outline",

                        onPress:
                            handleAskAI,
                    },

                    {
                        id: "search",

                        label:
                            "Search",

                        icon:
                            "search-outline",

                        onPress:
                            handleSearch,
                    },
                ]}
            />

        </Main>
    );
};

export default NoteReadScreen;