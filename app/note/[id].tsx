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
    Share,
    Platform,
} from "react-native";

import { Ionicons } from "@expo/vector-icons";

import {
    router,
    useLocalSearchParams,
} from "expo-router";

import { Audio } from "expo-audio";

import FloatingRecorder from "@/components/FloatingRecorder";
import IconButton from "@/components/IconButton";
import Main from "@/components/Main";
import { notesService } from "@/service/notes/notesService";
import { useApi } from "@/hooks/useApi";
import PopupMenu from "@/components/PopupMenu";

const tabs = ["Transcript", "Creation"];

const NoteScreen = () => {
    const { id } = useLocalSearchParams();

    const [activeTab, setActiveTab] = useState("Transcript");
    const [note, setNote] = useState<any>(null);

    // Audio playback
    const [player, setPlayer] = useState<Audio.Player | null>(null);
    const [isPlaying, setIsPlaying] = useState(false);
    const [playbackPosition, setPlaybackPosition] = useState(0);
    const [playbackDuration, setPlaybackDuration] = useState(0);

    // Menu
    const [menuVisible, setMenuVisible] = useState(false);

    const onSuccess = useCallback((data: any) => {
        setNote(data);
    }, []);

    const { loading, execute: fetchNote } = useApi(notesService.getNoteDetails, {
        onSuccess,
    });

    // Get first entry's audio URL
    const firstEntryAudio = note?.entries?.[0]?.audioUrl;

    // Extract content from the first entry if direct properties are missing
    const displayTitle = note.title || note.entries?.[0]?.title || "Untitled Note";
    const displayTranscript = note.transcript || note.entries?.[0]?.transcript || "No transcript available";

    // Format date
    const formatDate = (dateString: string) => {
        if (!dateString) return "";
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', {
            month: 'long',
            day: 'numeric',
            year: 'numeric'
        });
    };

    // Format time for display
    const formatTime = (ms: number) => {
        const seconds = Math.floor(ms / 1000);
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins}:${secs.toString().padStart(2, '0')}`;
    };

    // Audio playback functions
    const playAudio = async (url?: string) => {
        if (!url) return;
        try {
            if (player) {
                await player.unload();
            }
            const newPlayer = new Audio.Player();
            await newPlayer.loadAsync({ uri: url });
            newPlayer.addListener('playbackStatusUpdate', (status: any) => {
                setPlaybackPosition(status.positionMillis || 0);
                setPlaybackDuration(status.durationMillis || 0);
                setIsPlaying(status.isPlaying);
                if (status.didJustFinish) {
                    setIsPlaying(false);
                    setPlaybackPosition(0);
                }
            });
            await newPlayer.playAsync();
            setPlayer(newPlayer);
            setIsPlaying(true);
        } catch (error) {
            console.error("Playback error:", error);
            Alert.alert("Error", "Could not play audio");
        }
    };

    const togglePlayback = async () => {
        if (!player) return;
        if (isPlaying) {
            await player.pauseAsync();
        } else {
            await player.playAsync();
        }
    };

    // Cleanup player on unmount
    useEffect(() => {
        return () => {
            if (player) {
                player.unload();
            }
        };
    }, [player]);

    // Share note
    const handleShare = async () => {
        try {
            await Share.share({
                message: `${displayTitle}\n\n${displayTranscript}`,
                title: displayTitle,
            });
        } catch (error) {
            Alert.alert("Error", "Could not share note");
        }
        setMenuVisible(false);
    };

    // Copy transcript
    const handleCopy = async () => {
        await Clipboard.setStringAsync(displayTranscript);
        setMenuVisible(false);
        Alert.alert("Copied", "Transcript copied to clipboard");
    };

    // Delete note
    const handleDelete = () => {
        Alert.alert(
            "Delete Note",
            "Are you sure you want to delete this note? This action cannot be undone.",
            [
                { text: "Cancel", style: "cancel" },
                {
                    text: "Delete",
                    style: "destructive",
                    onPress: async () => {
                        try {
                            await notesService.deleteNote(id as string);
                            router.back();
                        } catch (error) {
                            Alert.alert("Error", "Failed to delete note");
                        }
                    },
                },
            ]
        );
        setMenuVisible(false);
    };

    // Menu items
    const menuItems = useMemo(() => [
        {
            id: "copy",
            label: "Copy transcript",
            icon: "copy-outline" as const,
            onPress: handleCopy,
        },
        {
            id: "share",
            label: "Share Note",
            icon: "share-social-outline" as const,
            onPress: handleShare,
        },
        {
            id: "delete",
            label: "Delete Note",
            icon: "trash-outline" as const,
            danger: true,
            onPress: handleDelete,
        },
    ], [displayTranscript, displayTitle]);

    // Fetch Note
    useEffect(() => {
        if (id && typeof id === 'string') {
            fetchNote(id);
        }
    }, [id, fetchNote]);

    if (loading && !note) {
        return (
            <Main>
                <View className="flex-1 items-center justify-center">
                    <ActivityIndicator size="large" color="white" />
                </View>
            </Main>
        );
    }

    if (!note) {
        return (
            <Main>
                <View className="flex-1 items-center justify-center">
                    <Text className="text-white text-lg">Note not found</Text>
                </View>
            </Main>
        );
    }

    return (
        <Main>
            {/* Header */}
            <View className="px-5 pt-8 pb-6">
                <View className="flex-row items-center justify-between">
                    {/* Left - Back */}
                    <IconButton
                        size="md"
                        rounded="full"
                        variant="filled"
                        color="bg-zinc-900"
                        onPress={() => router.back()}
                        icon={<Ionicons name="chevron-back" size={22} color="white" />}
                    />

                    {/* Center - Title */}
                    <Text className="text-white text-[17px] font-semibold tracking-tight flex-1 ml-3" numberOfLines={1}>
                        {displayTitle}
                    </Text>

                    {/* Right Actions */}
                    <View className="flex-row items-center gap-1">
                        {/* Play (if audio available) */}
                        {firstEntryAudio && activeTab === "Transcript" && (
                            <IconButton
                                size="md"
                                rounded="full"
                                variant="filled"
                                color="bg-zinc-900"
                                onPress={() => isPlaying ? togglePlayback() : playAudio(firstEntryAudio)}
                                icon={<Ionicons name={isPlaying ? "pause" : "play"} size={18} color="white" />}
                            />
                        )}

                        {/* Share */}
                        <IconButton
                            size="md"
                            rounded="full"
                            variant="filled"
                            color="bg-zinc-900"
                            onPress={handleShare}
                            icon={<Ionicons name="share-outline" size={18} color="white" />}
                        />

                        {/* More / Menu */}
                        <IconButton
                            size="md"
                            rounded="full"
                            variant="filled"
                            color="bg-zinc-900"
                            onPress={() => setMenuVisible(true)}
                            icon={<Ionicons name="ellipsis-horizontal" size={18} color="white" />}
                        />
                    </View>
                </View>

                {/* Title & Date */}
                <Text className="text-white text-[42px] font-bold tracking-tight mt-12 leading-tight">
                    {displayTitle}
                </Text>
                <Text className="text-zinc-500 text-[16px] font-medium mt-4">
                    {formatDate(note.createdAt)}
                </Text>

                {/* Tabs */}
                <View className="h-[62px] bg-zinc-900 rounded-full p-1 mt-8 flex-row">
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
            </View>

            {/* Content */}
            <ScrollView
                showsVerticalScrollIndicator={false}
                contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 180 }}
            >
                {activeTab === "Transcript" ? (
                    <>
                        {/* Audio Player Bar */}
                        {firstEntryAudio && (
                            <View className="flex-row items-center bg-zinc-900 rounded-2xl p-4 mb-6">
                                <TouchableOpacity
                                    onPress={() => isPlaying ? togglePlayback() : playAudio(firstEntryAudio)}
                                    className="w-12 h-12 rounded-full bg-white items-center justify-center"
                                >
                                    <Ionicons name={isPlaying ? "pause" : "play"} size={20} color="black" />
                                </TouchableOpacity>
                                <View className="flex-1 ml-4">
                                    <View className="h-1.5 bg-zinc-800 rounded-full overflow-hidden">
                                        <View
                                            className="h-full bg-white rounded-full"
                                            style={{ width: playbackDuration > 0 ? `${(playbackPosition / playbackDuration) * 100}%` : '0%' }}
                                        />
                                    </View>
                                    <View className="flex-row justify-between mt-1">
                                        <Text className="text-zinc-500 text-[11px]">{formatTime(playbackPosition)}</Text>
                                        <Text className="text-zinc-500 text-[11px]">{formatTime(playbackDuration)}</Text>
                                    </View>
                                </View>
                            </View>
                        )}

                        <Text className="text-white text-[18px] leading-[38px] tracking-tight">
                            {displayTranscript}
                        </Text>
                    </>
                ) : (
                    <View className="items-center justify-center py-20">
                        <Text className="text-zinc-500 text-lg">AI Creations will appear here</Text>
                        <TouchableOpacity
                            activeOpacity={0.7}
                            onPress={() => router.push({ pathname: "/creations", params: { id: id as string } })}
                            className="mt-6 px-6 py-3 rounded-full bg-zinc-900 border border-zinc-700"
                        >
                            <Text className="text-white text-[15px] font-medium">Create with AI</Text>
                        </TouchableOpacity>
                    </View>
                )}

                {/* Related Entries / History */}
                {note.entries?.length > 1 && activeTab === "Transcript" && (
                    <>
                        <View className="h-[1px] bg-zinc-900 my-10" />
                        <Text className="text-white text-xl font-bold mb-6">History</Text>
                        {note.entries.slice(1).map((item: any, index: number) => (
                            <TouchableOpacity
                                key={item.id || index}
                                activeOpacity={0.85}
                                className="mb-8"
                                onPress={() => router.push(`/note/${item.id}`)}
                            >
                                <Text className="text-zinc-500 text-[15px] font-medium">{formatDate(item.createdAt)}</Text>
                                <Text className="text-white text-[22px] font-bold tracking-tight mt-3 leading-8">
                                    {item.title || "Untitled Entry"}
                                </Text>
                                <Text className="text-zinc-500 text-[17px] leading-8 mt-2" numberOfLines={3}>
                                    {item.transcript}
                                </Text>
                            </TouchableOpacity>
                        ))}
                    </>
                )}
            </ScrollView>

            {/* Popup Menu */}
            <PopupMenu visible={menuVisible} onClose={() => setMenuVisible(false)} items={menuItems} />
        </Main>
    );
};

export default NoteScreen;
