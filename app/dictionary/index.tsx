import React, { memo, useEffect, useState, useCallback } from "react";
import {
    View,
    Text,
    TouchableOpacity,
    FlatList,
    Alert,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { dictionaryService } from "@/service/dictionary/dictionaryService";
import { useApi } from "@/hooks/useApi";
import Main from "@/components/Main";

interface WordItem {
    id: string;
    word: string;
    createdAt: string;
}

const DictionaryScreen = () => {
    const [words, setWords] = useState<WordItem[]>([]);

    const { loading, execute: fetchWords } = useApi(dictionaryService.listWords, {
        onSuccess: (data) => {
            setWords(Array.isArray(data) ? data : []);
        },
        showErrorToast: true,
    });

    const {
        loading: adding,
        execute: addWord,
    } = useApi(dictionaryService.addWord, {
        successMessage: "Word added successfully",
    });

    const {
        execute: deleteWord,
    } = useApi(dictionaryService.deleteWord, {
        successMessage: "Word deleted",
        onSuccess: () => {
            fetchWords();
        },
    });

    useEffect(() => {
        fetchWords();
    }, []);

    const handleAddWord = () => {
        // Quick add demo word - replace with proper input modal
        const demoWords = [
            "ephemeral", "serendipity", "kerfuffle",
            "plethora", "ubiquitous", "paradigm"
        ];
        const randomWord = demoWords[Math.floor(Math.random() * demoWords.length)];

        if (words.some(w => w.word.toLowerCase() === randomWord)) {
            Alert.alert("Already exists", `"${randomWord}" is already in your dictionary.`);
            return;
        }

        addWord(randomWord).then(() => {
            fetchWords();
        });
    };

    const handleDeleteWord = (id: string, word: string) => {
        Alert.alert(
            "Delete Word",
            `Remove "${word}" from your dictionary?`,
            [
                { text: "Cancel", style: "cancel" },
                {
                    text: "Delete",
                    style: "destructive",
                    onPress: () => deleteWord(id),
                },
            ]
        );
    };

    const renderItem = useCallback(({ item }: { item: WordItem }) => (
        <TouchableOpacity
            activeOpacity={0.7}
            onLongPress={() => handleDeleteWord(item.id, item.word)}
            className="flex-row items-center justify-between py-5 border-b border-zinc-800"
        >
            <View className="flex-row items-center flex-1">
                <Ionicons name="book-outline" size={20} color="#a1a1aa" />
                <Text className="text-white text-[17px] font-medium ml-4" numberOfLines={1}>
                    {item.word}
                </Text>
            </View>
            <Text className="text-zinc-500 text-[13px]">
                {new Date(item.createdAt).toLocaleDateString()}
            </Text>
        </TouchableOpacity>
    ), []);

    const renderHeader = () => (
        <View className="items-center py-8 px-6">
            <View className="w-20 h-20 rounded-full bg-zinc-900 items-center justify-center mb-4">
                <Ionicons name="library" size={40} color="white" />
            </View>
            <Text className="text-white text-[28px] font-bold tracking-tight">
                Dictionary
            </Text>
            <Text className="text-zinc-500 text-[15px] mt-2 text-center">
                Build your personal vocabulary. Long-press a word to remove.
            </Text>

            {words.length > 0 && (
                <Text className="text-zinc-400 text-[14px] mt-4">
                    {words.length} {words.length === 1 ? 'word' : 'words'} saved
                </Text>
            )}
        </View>
    );

    const renderEmpty = () => (
        <View className="items-center justify-center py-20">
            <Ionicons name="book-outline" size={60} color="#3f3f46" />
            <Text className="text-zinc-500 text-[17px] mt-6">
                Your dictionary is empty
            </Text>
            <Text className="text-zinc-600 text-[14px] mt-2 text-center px-10">
                Save new words from your notes to build your vocabulary.
            </Text>
        </View>
    );

    return (
        <Main>
            {/* Header */}
            <View className="px-5 pt-8 pb-6 flex-row items-center justify-between">
                <TouchableOpacity
                    activeOpacity={0.8}
                    onPress={() => router.back()}
                >
                    <Ionicons name="chevron-back" size={28} color="white" />
                </TouchableOpacity>

                <Text className="text-white text-[22px] font-bold tracking-tight">
                    Dictionary
                </Text>

                <TouchableOpacity
                    activeOpacity={0.8}
                    onPress={handleAddWord}
                    className="w-10 h-10 rounded-full bg-zinc-800 items-center justify-center"
                >
                    <Ionicons name="add" size={24} color="white" />
                </TouchableOpacity>
            </View>

            {/* List */}
            <FlatList
                data={words}
                renderItem={renderItem}
                keyExtractor={(item) => item.id}
                ListHeaderComponent={renderHeader}
                ListEmptyComponent={renderEmpty}
                showsVerticalScrollIndicator={false}
                contentContainerStyle={{
                    paddingBottom: 140,
                }}
            />
        </Main>
    );
};

export default memo(DictionaryScreen);
