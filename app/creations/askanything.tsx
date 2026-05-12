import React, {
    useState,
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
    Ionicons,
} from "@expo/vector-icons";

import {
    router,
    useLocalSearchParams,
} from "expo-router";
import { creationService } from "@/service/creations/creationService";
import { useApi } from "@/hooks/useApi";


const tabs = ["Ask", "Create"];

const AskAnythingScreen = () => {
    const { id } =
        useLocalSearchParams();

    const [activeTab, setActiveTab] =
        useState("Ask");

    const [question, setQuestion] =
        useState("");

    const [answer, setAnswer] =
        useState("");

    // Example note content
    // Replace with real note transcript
    const noteContent = `
Hi, welcome to Voicenotes.
This is your space to capture notes.
`;

    const { loading, execute: askAI } = useApi(creationService.askAI, {
        onSuccess: (data) => {
            const result = data.data || data;
            setAnswer(result.answer || result.content || "");
            setQuestion("");
        },
    });

    const handleAsk = async () => {
        if (!question.trim() || loading) return;
        await askAI(id as string, noteContent, "", question);
    };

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
                    {/* History */}
                    <TouchableOpacity
                        activeOpacity={0.8}
                        className="w-12 h-12 rounded-full bg-zinc-900 items-center justify-center"
                    >
                        <Ionicons
                            name="time-outline"
                            size={24}
                            color="white"
                        />
                    </TouchableOpacity>

                    {/* Tabs */}
                    <View className="h-[56px] bg-zinc-900 rounded-full p-1 flex-row w-[320px]">
                        {tabs.map((tab) => {
                            const active =
                                activeTab === tab;

                            return (
                                <TouchableOpacity
                                    key={tab}
                                    activeOpacity={0.85}
                                    onPress={() =>
                                        setActiveTab(tab)
                                    }
                                    className={`flex-1 rounded-full items-center justify-center ${active
                                        ? "bg-black"
                                        : "bg-transparent"
                                        }`}
                                >
                                    <Text
                                        className={`text-[16px] font-semibold tracking-tight ${active
                                            ? "text-white"
                                            : "text-zinc-500"
                                            }`}
                                    >
                                        {tab}
                                    </Text>
                                </TouchableOpacity>
                            );
                        })}
                    </View>

                    {/* Close */}
                    <TouchableOpacity
                        activeOpacity={0.8}
                        onPress={() =>
                            router.back()
                        }
                        className="w-12 h-12 rounded-full bg-zinc-900 items-center justify-center"
                    >
                        <Ionicons
                            name="close"
                            size={24}
                            color="white"
                        />
                    </TouchableOpacity>
                </View>
            </View>

            {/* Content */}
            <ScrollView
                showsVerticalScrollIndicator={
                    false
                }
                contentContainerStyle={{
                    paddingHorizontal: 20,
                    paddingTop: 30,
                    paddingBottom: 220,
                }}
            >
                {/* Empty */}
                {!answer && !loading && (
                    <View className="flex-1 justify-end mt-[500px]">
                        <Text className="text-zinc-500 text-[17px] leading-8 tracking-tight">
                            Ask anything about your
                            notes. Since May 06,
                            2026, you've recorded a
                            total of 3 notes.
                        </Text>
                    </View>
                )}

                {/* Loading */}
                {loading && (
                    <View className="mt-10 items-start">
                        <ActivityIndicator
                            size="small"
                            color="#a1a1aa"
                        />
                        <Text className="text-zinc-400 mt-2 font-medium">AI is thinking...</Text>
                    </View>
                )}

                {/* AI Response */}
                {!!answer && (
                    <View className="mt-2">
                        <Text className="text-white text-[19px] leading-[38px] tracking-tight">
                            {answer}
                        </Text>
                    </View>
                )}
            </ScrollView>

            {/* Input */}
            <View className="absolute bottom-8 left-5 right-5">
                <View className="bg-zinc-900 rounded-[34px] px-5 py-4 flex-row items-end">
                    {/* Input */}
                    <TextInput
                        value={question}
                        onChangeText={setQuestion}
                        placeholder="Ask a question"
                        placeholderTextColor="#71717a"
                        multiline
                        editable={!loading}
                        className="flex-1 text-white text-[18px] leading-7 max-h-[140px]"
                    />

                    {/* Right Actions */}
                    <View className="flex-row items-center ml-4">
                        {/* Mic */}
                        <TouchableOpacity
                            activeOpacity={0.8}
                            disabled={loading}
                            className="w-14 h-14 rounded-full bg-zinc-700 items-center justify-center mr-3"
                        >
                            <Ionicons
                                name="mic"
                                size={24}
                                color="white"
                            />
                        </TouchableOpacity>

                        {/* Send */}
                        <TouchableOpacity
                            activeOpacity={0.8}
                            onPress={handleAsk}
                            disabled={loading || !question.trim()}
                            className={`w-14 h-14 rounded-full items-center justify-center ${loading || !question.trim() ? 'bg-zinc-800' : 'bg-white'}`}
                        >
                            {loading ? (
                                <ActivityIndicator size="small" color="black" />
                            ) : (
                                <Ionicons
                                    name="arrow-up"
                                    size={24}
                                    color={loading || !question.trim() ? "#52525b" : "black"}
                                />
                            )}
                        </TouchableOpacity>
                    </View>
                </View>
            </View>
        </KeyboardAvoidingView>
    );
};

export default AskAnythingScreen;