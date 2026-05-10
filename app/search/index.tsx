import React, { useMemo, useState } from "react";
import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    FlatList,
    KeyboardAvoidingView,
    Platform,
    Keyboard,
    TouchableWithoutFeedback,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";

const notes = [
    {
        id: "1",
        title: "New note",
        description: "Hhhvfghhhbbbbhgfggggggvh",
    },
    {
        id: "2",
        title: "Meeting Notes",
        description: "Discussed app UI improvements.",
    },
    {
        id: "3",
        title: "Ideas",
        description: "Build modern AI notes app.",
    },
];

export default function SearchScreen() {
    const [query, setQuery] = useState("");

    const filteredNotes = useMemo(() => {
        if (!query.trim()) return [];

        return notes.filter(
            (note) =>
                note.title.toLowerCase().includes(query.toLowerCase()) ||
                note.description.toLowerCase().includes(query.toLowerCase())
        );
    }, [query]);

    return (
        <KeyboardAvoidingView
            behavior={Platform.OS === "ios" ? "padding" : undefined}
            className="flex-1 bg-black"
        >
            <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
                <View className="flex-1">
                    {/* Header */}
                    <View className="px-5 pt-16 pb-6">
                        <View className="flex-row items-center">
                            {/* Search Bar */}
                            <View className="flex-1 h-14 bg-zinc-900 rounded-full flex-row items-center px-5">
                                <Ionicons
                                    name="search"
                                    size={20}
                                    color="#71717a"
                                />

                                <TextInput
                                    value={query}
                                    onChangeText={setQuery}
                                    placeholder="Search"
                                    placeholderTextColor="#71717a"
                                    selectionColor="#ffffff"
                                    autoFocus
                                    className="flex-1 text-white text-[18px] ml-3"
                                />
                            </View>

                            {/* Cancel */}
                            <TouchableOpacity
                                activeOpacity={0.8}
                                onPress={() => router.back()}
                                className="ml-4"
                            >
                                <Text className="text-blue-500 text-[18px] font-medium">
                                    Cancel
                                </Text>
                            </TouchableOpacity>
                        </View>
                    </View>

                    {/* Results */}
                    <FlatList
                        keyboardDismissMode="on-drag"
                        keyboardShouldPersistTaps="handled"
                        data={filteredNotes}
                        keyExtractor={(item) => item.id}
                        contentContainerStyle={{
                            paddingHorizontal: 20,
                            paddingBottom: 40,
                        }}
                        ListHeaderComponent={
                            query ? (
                                <Text className="text-zinc-400 text-[15px] font-medium mb-6">
                                    {filteredNotes.length} Result
                                    {filteredNotes.length !== 1 ? "s" : ""}
                                </Text>
                            ) : null
                        }
                        renderItem={({ item }) => (
                            <TouchableOpacity
                                activeOpacity={0.8}
                                className="mb-7"
                            >
                                <View className="flex-row items-start">
                                    {/* Dot */}
                                    <View className="w-2 h-2 rounded-full bg-zinc-500 mt-3 mr-4" />

                                    {/* Content */}
                                    <View className="flex-1">
                                        <Text className="text-white text-[20px] font-bold tracking-tight">
                                            {item.title}
                                        </Text>

                                        <Text
                                            numberOfLines={1}
                                            className="text-zinc-500 text-[16px] mt-1"
                                        >
                                            ...{item.description}
                                        </Text>
                                    </View>
                                </View>
                            </TouchableOpacity>
                        )}
                        ListEmptyComponent={
                            query ? (
                                <View className="items-center mt-24">
                                    <Ionicons
                                        name="search"
                                        size={40}
                                        color="#3f3f46"
                                    />

                                    <Text className="text-zinc-500 text-base mt-4">
                                        No notes found
                                    </Text>
                                </View>
                            ) : (
                                <View className="items-center mt-24">
                                    <Ionicons
                                        name="document-text-outline"
                                        size={40}
                                        color="#3f3f46"
                                    />

                                    <Text className="text-zinc-500 text-base mt-4">
                                        Search your notes
                                    </Text>
                                </View>
                            )
                        }
                        showsVerticalScrollIndicator={false}
                    />
                </View>
            </TouchableWithoutFeedback>
        </KeyboardAvoidingView>
    );
}