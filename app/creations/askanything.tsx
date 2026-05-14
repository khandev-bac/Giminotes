import React, {
    useState,
    useCallback,
    useEffect,
    useMemo,
} from "react";

import {
    View,
    Text,
    TouchableOpacity,
    TextInput,
    ScrollView,
    ActivityIndicator,
    Alert,
    Platform,
} from "react-native";

import { Ionicons } from "@expo/vector-icons";
import { router, useLocalSearchParams } from "expo-router";
import { notesService } from "@/service/notes/notesService";
import { creationService } from "@/service/creations/creationService";
import { useApi } from "@/hooks/useApi";
import Main from "@/components/Main";

const tabs = ["Ask", "Create"];

const creationTypes = [
    { id: "meeting_report", label: "Meeting Report" },
    { id: "summary", label: "Summary" },
    { id: "email", label: "Email Draft" },
    { id: "todo_list", label: "To-Do List" },
    { id: "main_points", label: "Main Points" },
    { id: "cleanup", label: "Clean Transcript" },
];

// Map frontend type IDs to backend enum values
const typeMapping: Record<string, string> = {
    meeting_report: "MEETING_REPORT",
    summary: "SUMMARY",
    email: "EMAIL",
    todo_list: "TODO",
    main_points: "MAIN_POINTS",
    cleanup: "CLEANUP",
};

const AskAnythingScreen = () => {
    const { id, text } = useLocalSearchParams<{ id: string; text?: string }>();

    const [activeTab, setActiveTab] = useState("Ask");

    const [question, setQuestion] = useState("");
    const [answer, setAnswer] = useState("");
    const [transcript, setTranscript] = useState("");
    const [creations, setCreations] = useState<{ id?: string; title?: string; content: string; type?: string }[]>([]);

    const creationTypesMap = useMemo(() => {
        const map: Record<string, string> = {};
        creationTypes.forEach(t => { map[t.id] = t.label; });
        return map;
    }, []);

    // Fetch note transcript
    const { execute: fetchNote } = useApi(notesService.getNoteDetails, {
        showErrorToast: false,
    });

    useEffect(() => {
        if (id && typeof id === 'string') {
            fetchNote(id).then((data: any) => {
                const txt = data.entries?.[0]?.transcript || data.transcript || "";
                setTranscript(txt);
            });
        }
    }, [id]);

    // Ask AI
    const onSuccessAsk = useCallback((data: any) => {
        const result = data;
        setAnswer(result.answer || result.content || "");
        setQuestion("");
    }, []);

    const { loading: asking, execute: askAI } = useApi(creationService.askAI, {
        onSuccess: onSuccessAsk,
    });

    const handleAsk = async () => {
        if (!question.trim() || asking) return;
        if (!transcript.trim()) {
            Alert.alert("Error", "Note transcript not available");
            return;
        }
        // Use selected text if available, otherwise fall back to transcript
        const highlighted = (typeof text === 'string' && text.trim()) ? text.trim() : transcript;
        await askAI(id as string, transcript, highlighted, question);
    };

    // Create generation
    const onSuccessCreate = useCallback((data: any) => {
        if (data?.creation) {
            setCreations((prev) => [...prev, data.creation]);
        }
    }, []);

    const { loading: creating, execute: generateContent } = useApi(creationService.generateContent, {
        onSuccess: onSuccessCreate,
    });

    const handleGenerate = async (typeId: string) => {
        if (!transcript.trim()) {
            Alert.alert("Error", "Transcript not available yet");
            return;
        }
        if (id && typeof id === 'string') {
            const backendType = typeMapping[typeId] || typeId.toUpperCase();
            await generateContent(id, transcript, backendType);
        }
    };

    return (
        <Main>
            {/* Header */}
            <View className="px-5 pt-8 pb-6 border-b border-zinc-900">
                <View className="flex-row items-center justify-between">
                    {/* History Icon */}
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
                    <View className="h-[56px] bg-zinc-900 rounded-full p-1 flex-row w-[220px]">
                        {tabs.map((tab) => {
                            const active = activeTab === tab;
                            return (
                                <TouchableOpacity
                                    key={tab}
                                    activeOpacity={0.85}
                                    onPress={() => setActiveTab(tab)}
                                    className={`flex-1 rounded-full items-center justify-center ${active ? "bg-black" : "bg-transparent"}`}
                                >
                                    <Text className={`text-[16px] font-semibold tracking-tight ${active ? "text-white" : "text-zinc-500"}`}>
                                        {tab}
                                    </Text>
                                </TouchableOpacity>
                            );
                        })}
                    </View>

                    {/* Close */}
                    <TouchableOpacity
                        activeOpacity={0.8}
                        onPress={() => router.back()}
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
                showsVerticalScrollIndicator={false}
                contentContainerStyle={{
                    paddingHorizontal: 20,
                    paddingTop: 30,
                    paddingBottom: 220,
                }}
            >
                {activeTab === "Ask" ? (
                    <>
                        {/* Empty state when no answer */}
                        {!answer && !asking && (
                            <View className="flex-1 justify-end mt-48">
                                <Text className="text-zinc-500 text-[17px] leading-8 tracking-tight">
                                    Ask anything about your notes.
                                </Text>
                            </View>
                        )}

                        {/* Loading */}
                        {asking && (
                            <View className="mt-10 items-start">
                                <ActivityIndicator size="small" color="#a1a1aa" />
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
                    </>
                ) : (
                    // Create tab
                    <>
                        <Text className="text-white text-[22px] font-bold mt-4 mb-6">
                            Generate from transcript
                        </Text>

                        {/* Generation Buttons */}
                        <View className="mt-2">
                            {creationTypes.map((type) => (
                                <TouchableOpacity
                                    key={type.id}
                                    activeOpacity={0.85}
                                    disabled={creating}
                                    onPress={() => handleGenerate(type.id)}
                                    className="bg-zinc-900 rounded-[24px] px-5 py-5 mb-4"
                                >
                                    <Text className="text-white text-[17px] font-semibold capitalize">
                                        Generate {type.label}
                                    </Text>
                                </TouchableOpacity>
                            ))}
                        </View>

                        {/* Results */}
                        {creations.length > 0 && (
                            <View className="mt-8">
                                <Text className="text-zinc-500 text-[14px] font-semibold mb-4 tracking-[1px]">
                                    RESULTS
                                </Text>
                                {creations.map((item, index) => {
                                    const typeLabel = item.type ? creationTypesMap[item.type as string] || item.type : "Creation";
                                    return (
                                        <TouchableOpacity
                                            key={index}
                                            activeOpacity={0.85}
                                            onPress={() =>
                                                router.push({
                                                    pathname: "/creations/[id]",
                                                    params: {
                                                        id: item.id || index.toString(),
                                                        content: item.content,
                                                        title: item.title || typeLabel,
                                                    },
                                                })
                                            }
                                            className="bg-zinc-900 rounded-[28px] p-6 mb-4"
                                        >
                                            <Text className="text-white text-[18px] font-bold">
                                                {item.title || typeLabel}
                                            </Text>
                                            <Text numberOfLines={4} className="text-zinc-300 text-[16px] leading-8 mt-5">
                                                {item.content}
                                            </Text>
                                        </TouchableOpacity>
                                    );
                                })}
                            </View>
                        )}
                    </>
                )}
            </ScrollView>

            {/* Input only in Ask tab */}
            {activeTab === "Ask" && (
                <View className="absolute bottom-8 left-5 right-5">
                    <View className="bg-zinc-900 rounded-[34px] px-5 py-4 flex-row items-end">
                        {/* Input */}
                        <TextInput
                            value={question}
                            onChangeText={setQuestion}
                            placeholder="Ask a question"
                            placeholderTextColor="#71717a"
                            multiline
                            editable={!asking}
                            className="flex-1 text-white text-[18px] leading-7 max-h-[140px]"
                        />

                        {/* Right Actions */}
                        <View className="flex-row items-center ml-4">
                            {/* Mic */}
                            <TouchableOpacity
                                activeOpacity={0.8}
                                disabled={asking}
                                className="w-14 h-14 rounded-full bg-zinc-700 items-center justify-center mr-3"
                            >
                                <Ionicons name="mic" size={24} color="white" />
                            </TouchableOpacity>

                            {/* Send */}
                            <TouchableOpacity
                                activeOpacity={0.8}
                                onPress={handleAsk}
                                disabled={asking || !question.trim()}
                                className={`w-14 h-14 rounded-full items-center justify-center ${asking || !question.trim() ? 'bg-zinc-800' : 'bg-white'}`}
                            >
                                {asking ? (
                                    <ActivityIndicator size="small" color="black" />
                                ) : (
                                    <Ionicons
                                        name="arrow-up"
                                        size={24}
                                        color={asking || !question.trim() ? "#52525b" : "black"}
                                    />
                                )}
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            )}
        </Main>
    );
};

export default AskAnythingScreen;