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
            try {
                const response = await fetch(
                    `https://your-api.com/notes/${id}`
                );

                const data =
                    await response.json();

                setNote(data);
            } catch (error) {
                console.log(error);
            } finally {
                setLoading(false);
            }
        };

        fetchNote();
    }, [id]);

    if (loading) {
        return (
            <View className="flex-1 bg-black items-center justify-center">
                <ActivityIndicator
                    size="large"
                    color="white"
                />
            </View>
        );
    }

    if (!note) {
        return (
            <View className="flex-1 bg-black items-center justify-center">
                <Text className="text-white text-lg">
                    Note not found
                </Text>
            </View>
        );
    }

    return (
        <View className="flex-1 bg-black">
            {/* Header */}
            <View className="px-5 pt-14 pb-6">
                <View className="flex-row items-center justify-between">
                    {/* Left */}
                    <IconButton
                        size="md"
                        rounded="full"
                        variant="filled"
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
                    {note.title}
                </Text>

                {/* Date */}
                <Text className="text-zinc-500 text-[16px] font-medium mt-4">
                    {note.date}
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
                {/* Transcript */}
                <Text className="text-white text-[18px] leading-[38px] tracking-tight">
                    {note.transcript}
                </Text>

                {/* Related Notes */}
                {note.relatedNotes?.length >
                    0 && (
                        <>
                            <View className="h-[1px] bg-zinc-900 my-10" />

                            {note.relatedNotes.map(
                                (
                                    item: any,
                                    index: number
                                ) => (
                                    <TouchableOpacity
                                        key={index}
                                        activeOpacity={0.85}
                                        className="mb-8"
                                    >
                                        <Text className="text-zinc-500 text-[15px] font-medium">
                                            {item.date}
                                        </Text>

                                        <Text className="text-white text-[22px] font-bold tracking-tight mt-3 leading-8">
                                            {item.title}
                                        </Text>

                                        <Text className="text-zinc-500 text-[17px] leading-8 mt-2">
                                            {item.description}
                                        </Text>
                                    </TouchableOpacity>
                                )
                            )}
                        </>
                    )}
            </ScrollView>

            {/* Floating Recorder */}
            <FloatingRecorder />
        </View>
    );
};

export default NoteScreen;