import React, { useEffect, useMemo, useState, useCallback } from "react";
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
    ActivityIndicator,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { searchService } from "@/service/search/searchService";

export default function SearchScreen() {
    const [query, setQuery] = useState("");
    const [results, setResults] = useState<any[]>([]);
    const [loading, setLoading] = useState(false);

    const performSearch = useCallback(async (searchQuery: string) => {
        if (!searchQuery.trim()) {
            setResults([]);
            setLoading(false);
            return;
        }

        setLoading(true);
        try {
            const response = await searchService.search(searchQuery);
            // Adjust based on double-nested data structure
            const searchData = response.data?.data || response.data || [];
            setResults(Array.isArray(searchData) ? searchData : []);
        } catch (error) {
            console.error("Search failed:", error);
        } finally {
            setLoading(false);
        }
    }, []);

    // Debounce search
    useEffect(() => {
        const handler = setTimeout(() => {
            performSearch(query);
        }, 500);

        return () => {
            clearTimeout(handler);
        };
    }, [query, performSearch]);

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

                                {loading && (
                                    <ActivityIndicator size="small" color="#71717a" />
                                )}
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
                        data={results}
                        keyExtractor={(item) => item.id}
                        contentContainerStyle={{
                            paddingHorizontal: 20,
                            paddingBottom: 40,
                        }}
                        ListHeaderComponent={
                            query && !loading ? (
                                <Text className="text-zinc-400 text-[15px] font-medium mb-6">
                                    {results.length} Result
                                    {results.length !== 1 ? "s" : ""}
                                </Text>
                            ) : null
                        }
                        renderItem={({ item }) => {
                            const title = item.title || item.entries?.[0]?.title || "Untitled Note";
                            const transcript = item.transcript || item.entries?.[0]?.transcript || item.description || "No content";
                            
                            return (
                                <TouchableOpacity
                                    activeOpacity={0.8}
                                    className="mb-7"
                                    onPress={() => {
                                        router.push(`/note/${item.id}`);
                                    }}
                                >
                                    <View className="flex-row items-start">
                                        {/* Dot */}
                                        <View className="w-2 h-2 rounded-full bg-zinc-500 mt-3 mr-4" />

                                        {/* Content */}
                                        <View className="flex-1">
                                            <Text className="text-white text-[20px] font-bold tracking-tight">
                                                {title}
                                            </Text>

                                            <Text
                                                numberOfLines={1}
                                                className="text-zinc-500 text-[16px] mt-1"
                                            >
                                                {transcript}
                                            </Text>
                                        </View>
                                    </View>
                                </TouchableOpacity>
                            );
                        }}
                        ListEmptyComponent={
                            query && !loading ? (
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
                            ) : !query ? (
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
                            ) : null
                        }
                        showsVerticalScrollIndicator={false}
                    />
                </View>
            </TouchableWithoutFeedback>
        </KeyboardAvoidingView>
    );
}