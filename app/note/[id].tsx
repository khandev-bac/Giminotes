import React, {
    useEffect,
    useState,
} from "react";

import {
    View,
    Text,
    TouchableOpacity,
    ScrollView,
    ActivityIndicator,
} from "react-native";

import { Ionicons } from "@expo/vector-icons";

import {
    router,
    useLocalSearchParams,
} from "expo-router";

import FloatingRecorder from "@/components/FloatingRecorder";
import IconButton from "@/components/IconButton";
import Main from "@/components/Main";
import { notesService } from "@/service/notes/notesService";

const tabs = ["Transcript", "Creation"];

const NoteScreen = () => {
    const { id } = useLocalSearchParams();

    const [activeTab, setActiveTab] =
        useState("Transcript");

    const [loading, setLoading] =
        useState(true);

    const [note, setNote] = useState<any>(
        null
    );

    // Fetch Note
    useEffect(() => {
        const fetchNote = async () => {
            if (!id || typeof id !== 'string') return;
            
            try {
                const response = await notesService.getNoteDetails(id);
                // Adjust based on double-nested data structure if needed
                const data = response.data?.data || response.data;
                setNote(data);
            } catch (error) {
                console.error("Error fetching note details:", error);
            } finally {
                setLoading(false);
            }
        };

        fetchNote();
    }, [id]);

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

    if (!note) {
        return (
            <Main>
                <View className="flex-1 items-center justify-center">
                    <Text className="text-white text-lg">
                        Note not found
                    </Text>
                </View>
            </Main>
        );
    }

    // Extract content from the first entry if direct properties are missing
    const displayTitle = note.title || note.entries?.[0]?.title || "Untitled Note";
    const displayTranscript = note.transcript || note.entries?.[0]?.transcript || "No transcript available";
    
    const formatDate = (dateString: string) => {
        if (!dateString) return "";
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', {
            month: 'long',
            day: 'numeric',
            year: 'numeric'
        });
    };

    return (
        <Main>
            {/* Header */}
            <View className="px-5 pt-8 pb-6">
                <View className="flex-row items-center justify-between">
                    {/* Left */}
                    <IconButton
                        size="md"
                        rounded="full"
                        variant="filled"
                        color="bg-zinc-900"
                        onPress={() => router.back()}
                        icon={
                            <Ionicons
                                name="chevron-back"
                                size={22}
                                color="white"
                            />
                        }
                    />

                    {/* Right */}
                    <View className="flex-row items-center gap-3">
                        <IconButton
                            size="md"
                            rounded="full"
                            variant="filled"
                            color="bg-zinc-900"
                            icon={
                                <Ionicons
                                    name="play"
                                    size={18}
                                    color="white"
                                />
                            }
                        />

                        <IconButton
                            size="md"
                            rounded="full"
                            variant="filled"
                            color="bg-zinc-900"
                            icon={
                                <Ionicons
                                    name="share-outline"
                                    size={18}
                                    color="white"
                                />
                            }
                        />

                        <IconButton
                            size="md"
                            rounded="full"
                            variant="ghost"
                            icon={
                                <Ionicons
                                    name="ellipsis-horizontal"
                                    size={18}
                                    color="white"
                                />
                            }
                        />
                    </View>
                </View>

                {/* Title */}
                <Text className="text-white text-[42px] font-bold tracking-tight mt-12 leading-tight">
                    {displayTitle}
                </Text>

                {/* Date */}
                <Text className="text-zinc-500 text-[16px] font-medium mt-4">
                    {formatDate(note.createdAt)}
                </Text>

                {/* Tabs */}
                <View className="h-[62px] bg-zinc-900 rounded-full p-1 mt-8 flex-row">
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
            </View>

            {/* Content */}
            <ScrollView
                showsVerticalScrollIndicator={false}
                contentContainerStyle={{
                    paddingHorizontal: 20,
                    paddingBottom: 180,
                }}
            >
                {activeTab === "Transcript" ? (
                    <Text className="text-white text-[18px] leading-[38px] tracking-tight">
                        {displayTranscript}
                    </Text>
                ) : (
                    <View className="items-center justify-center py-20">
                        <Text className="text-zinc-500 text-lg">
                            AI Creations will appear here
                        </Text>
                    </View>
                )}

                {/* Related Entries / History */}
                {note.entries?.length > 1 && (
                    <>
                        <View className="h-[1px] bg-zinc-900 my-10" />
                        <Text className="text-white text-xl font-bold mb-6">History</Text>

                        {note.entries.slice(1).map(
                            (
                                item: any,
                                index: number
                            ) => (
                                <TouchableOpacity
                                    key={item.id || index}
                                    activeOpacity={0.85}
                                    className="mb-8"
                                >
                                    <Text className="text-zinc-500 text-[15px] font-medium">
                                        {formatDate(item.createdAt)}
                                    </Text>

                                    <Text className="text-white text-[22px] font-bold tracking-tight mt-3 leading-8">
                                        {item.title || "Untitled Entry"}
                                    </Text>

                                    <Text className="text-zinc-500 text-[17px] leading-8 mt-2" numberOfLines={3}>
                                        {item.transcript}
                                    </Text>
                                </TouchableOpacity>
                            )
                        )}
                    </>
                )}
            </ScrollView>

            {/* Floating Recorder */}
            <FloatingRecorder />
        </Main>
    );
};

export default NoteScreen;