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
    ScrollView,
    ActivityIndicator,
    Alert,
} from "react-native";

import {
    router,
    useLocalSearchParams,
} from "expo-router";

import { notesService } from "@/service/notes/notesService";
import { creationService } from "@/service/creations/creationService";
import { useApi } from "@/hooks/useApi";
import Main from "@/components/Main";

const creationTypes = [
    { id: "meeting_report", label: "Meeting Report" },
    { id: "summary", label: "Summary" },
    { id: "email", label: "Email Draft" },
    { id: "todo_list", label: "To-Do List" },
    { id: "main_points", label: "Main Points" },
    { id: "cleanup", label: "Clean Transcript" },
];

// ✅ FIX: Move useMemo outside of component
const creationTypesMap = useMemo(() => {
    const map: Record<string, string> = {};
    creationTypes.forEach(t => { map[t.id] = t.label; });
    return map;
}, []);

const CreationsScreen = () => {
    // ✅ FIX: All hooks called at top level of component
    const { id } = useLocalSearchParams();

    const [creations, setCreations] = useState<{ id?: string; title?: string; content: string; type?: string }[]>([]);
    const [transcript, setTranscript] = useState<string>("");
    const [noteTitle, setNoteTitle] = useState<string>("");

    // Fetch note transcript
    const { loading: noteLoading, execute: fetchNote } = useApi(notesService.getNote, {
        onSuccess: (data) => {
            setTranscript(data.entries?.[0]?.transcript || data.transcript || "");
            setNoteTitle(data.title || data.entries?.[0]?.title || "Untitled");
        },
        showErrorToast: true,
    });

    const onSuccess = useCallback((data: any) => {
        // API returns { creation, usage } in data
        if (data?.creation) {
            setCreations((prev) => [...prev, data.creation]);
        }
    }, []);

    const { loading: creating, execute: generateContent } = useApi(creationService.generateContent, {
        onSuccess: onSuccess,
    });

    // ✅ FIX: useEffect called after all other hooks
    useEffect(() => {
        if (id && typeof id === 'string') {
            fetchNote(id);
        }
    }, [id, fetchNote]);

    const handleGenerate = async (type: string) => {
        if (!transcript.trim()) {
            Alert.alert("Error", "Transcript not available yet");
            return;
        }
        if (id && typeof id === 'string') {
            await generateContent(id, transcript, type.toUpperCase());
        }
    };

    return (
        <Main>
            <ScrollView
                showsVerticalScrollIndicator={false}
                contentContainerStyle={{
                    paddingHorizontal: 20,
                    paddingTop: 70,
                    paddingBottom: 140,
                }}
            >
                {/* Header */}
                <Text className="text-white text-[42px] font-bold tracking-tight">
                    Creations
                </Text>

                <Text className="text-zinc-500 text-[16px] mt-3 leading-7">
                    Generate AI outputs from your
                    {noteTitle ? ` "${noteTitle}"` : " transcript"}.
                </Text>

                {/* Generate Buttons */}
                <View className="mt-10">
                    {creationTypes.map((type) => (
                        <TouchableOpacity
                            key={type.id}
                            activeOpacity={0.85}
                            disabled={creating || !transcript}
                            onPress={() => handleGenerate(type.id)}
                            className={`${creating && !creations.some(c => c.type === type.id) ? 'opacity-60' : ''} bg-zinc-900 rounded-[24px] px-5 py-5 mb-4`}
                        >
                            <Text className="text-white text-[17px] font-semibold capitalize">
                                Generate {type.label}
                            </Text>
                        </TouchableOpacity>
                    ))}
                </View>

                {/* Loading indicator for generation */}
                {creating && (
                    <View className="items-center mt-6">
                        <ActivityIndicator size="small" color="white" />
                        <Text className="text-zinc-400 mt-2 font-medium">AI is generating...</Text>
                    </View>
                )}

                {/* Results */}
                {creations.length > 0 && (
                    <>
                        <Text className="text-zinc-500 text-[14px] font-semibold mt-12 mb-4 tracking-[1px]">
                            RESULTS
                        </Text>
                        <View className="mt-2">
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
                                        className="bg-zinc-900 rounded-[28px] p-6 mb-5"
                                    >
                                        <Text className="text-white text-[18px] font-bold">
                                            {item.title || typeLabel}
                                        </Text>
                                        <Text
                                            numberOfLines={4}
                                            className="text-zinc-300 text-[16px] leading-8 mt-5"
                                        >
                                            {item.content}
                                        </Text>
                                    </TouchableOpacity>
                                );
                            })}
                        </View>
                    </>
                )}
            </ScrollView>
        </Main>
    );
};

export default CreationsScreen;