import React, {
  memo,
  useEffect,
  useState,
  useCallback,
  useMemo,
} from "react";

import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    KeyboardAvoidingView,
    Platform,
    Keyboard,
    TouchableWithoutFeedback,
    ActivityIndicator,
} from "react-native";

import { FlashList } from "@shopify/flash-list";

import { Ionicons } from "@expo/vector-icons";

import { router } from "expo-router";

import { searchService } from "@/service/search/searchService";

import { useApi } from "@/hooks/useApi";

// Search Item
const SearchItem = memo(
    ({
        item,
    }: {
        item: any;
    }) => {
        const handlePress =
            useCallback(() => {
                router.push(
                    `/note/${item.id}`
                );
            }, [item.id]);

        const title =
            item.title ||
            item.entries?.[0]
                ?.title ||
            "Untitled Note";

        const transcript =
            item.transcript ||
            item.entries?.[0]
                ?.transcript ||
            item.description ||
            "No content";

        return (
            <TouchableOpacity
                activeOpacity={
                    0.8
                }
                className="mb-7"
                onPress={
                    handlePress
                }
            >
                <View className="flex-row items-start">
                    {/* Dot */}
                    <View className="w-2 h-2 rounded-full bg-zinc-500 mt-3 mr-4" />

                    {/* Content */}
                    <View className="flex-1">
                        <Text className="text-white text-[19px] font-bold tracking-tight">
                            {title}
                        </Text>

                        <Text
                            numberOfLines={
                                1
                            }
                            className="text-zinc-500 text-[15px] mt-1"
                        >
                            {
                                transcript
                            }
                        </Text>
                    </View>
                </View>
            </TouchableOpacity>
        );
    }
);

const SearchScreen = () => {
    const [query, setQuery] =
        useState("");

    const [results, setResults] =
        useState<any[]>([]);

    // API
     const onSuccess = useCallback((data: any) => {
         setResults(
           Array.isArray(data)
             ? data
             : []
         );
     }, []);
     
     const {
         loading,
         execute:
         performSearch,
     } = useApi(
         searchService.search,
         {
             onSuccess,
             showErrorToast:
                 false,
         }
     );

    // Search
    const handleSearch =
        useCallback(
            async (
                searchQuery: string
            ) => {
                if (
                    !searchQuery.trim()
                ) {
                    setResults(
                        []
                    );

                    return;
                }

                await performSearch(
                    searchQuery
                );
            },
            [performSearch]
        );

    // Debounce
    useEffect(() => {
        const timeout =
            setTimeout(() => {
                handleSearch(
                    query
                );
            }, 350);

        return () =>
            clearTimeout(
                timeout
            );
    }, [query]);

    // Back
    const handleBack =
        useCallback(() => {
            router.back();
        }, []);

    // Render Item
    const renderItem =
        useCallback(
            ({ item }: any) => (
                <SearchItem
                    item={item}
                />
            ),
            []
        );

    // Empty State
    const emptyComponent =
        useMemo(() => {
            // Loading
            if (loading) {
                return (
                    <View className="items-center mt-24">
                        <ActivityIndicator
                            color="white"
                        />
                    </View>
                );
            }

            // Empty Query
            if (!query) {
                return (
                    <View className="items-center mt-24">
                        <Ionicons
                            name="document-text-outline"
                            size={
                                40
                            }
                            color="#3f3f46"
                        />

                        <Text className="text-zinc-500 text-base mt-4">
                            Search
                            your
                            notes
                        </Text>
                    </View>
                );
            }

            // No Results
            return (
                <View className="items-center mt-24">
                    <Ionicons
                        name="search"
                        size={
                            40
                        }
                        color="#3f3f46"
                    />

                    <Text className="text-zinc-500 text-base mt-4">
                        No notes
                        found
                    </Text>
                </View>
            );
        }, [
            loading,
            query,
        ]);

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
            <TouchableWithoutFeedback
                onPress={
                    Keyboard.dismiss
                }
            >
                <View className="flex-1">
                    {/* Header */}
                    <View className="px-5 pt-16 pb-6">
                        <View className="flex-row items-center">
                            {/* Search */}
                            <View className="flex-1 h-14 bg-zinc-900 rounded-full flex-row items-center px-5">
                                <Ionicons
                                    name="search"
                                    size={
                                        20
                                    }
                                    color="#71717a"
                                />

                                <TextInput
                                    value={
                                        query
                                    }
                                    onChangeText={
                                        setQuery
                                    }
                                    placeholder="Search"
                                    placeholderTextColor="#71717a"
                                    selectionColor="#ffffff"
                                    autoFocus
                                    className="flex-1 text-white text-[17px] ml-3"
                                />

                                {loading && (
                                    <ActivityIndicator
                                        size="small"
                                        color="#71717a"
                                    />
                                )}
                            </View>

                            {/* Cancel */}
                            <TouchableOpacity
                                activeOpacity={
                                    0.8
                                }
                                onPress={
                                    handleBack
                                }
                                className="ml-4"
                            >
                                <Text className="text-blue-500 text-[17px] font-medium">
                                    Cancel
                                </Text>
                            </TouchableOpacity>
                        </View>
                    </View>

                    {/* Results */}
                     <FlashList
                         data={results}
                         renderItem={
                             renderItem
                         }
                         keyExtractor={(
                             item: any
                         ) =>
                             item.id?.toString()
                         }
                         keyboardDismissMode="on-drag"
                         keyboardShouldPersistTaps="handled"
                         showsVerticalScrollIndicator={
                             false
                         }
                         estimatedListSize={{
                             height: 800,
                             width: 400,
                         }}
                         contentContainerStyle={{
                             paddingHorizontal: 20,
                             paddingBottom: 40,
                         }}
                         ListHeaderComponent={
                             query &&
                                 !loading ? (
                                 <Text className="text-zinc-400 text-[14px] font-medium mb-6">
                                     {
                                         results.length
                                     }{" "}
                                     Result
                                     {results.length !==
                                         1
                                         ? "s"
                                         : ""}
                                 </Text>
                             ) : null
                         }
                         ListEmptyComponent={
                             emptyComponent
                         }
                     />
                </View>
            </TouchableWithoutFeedback>
        </KeyboardAvoidingView>
    );
};

export default memo(
    SearchScreen
);