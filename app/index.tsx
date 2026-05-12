import NoteCard from "@/components/HomeNotes";
import Main from "@/components/Main";
import IconButton from "@/components/IconButton";
import FloatingRecorder from "@/components/FloatingRecorder";
import RecordingSheet from "@/components/RecordingSheet";
import { NoteListSkeleton } from "@/components/Skeleton";

import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";

import React, { useState, useEffect, useCallback } from "react";
import {
  FlatList,
  Text,
  View,
  Animated,
  RefreshControl,
} from "react-native";
import { notesService } from "@/service/notes/notesService";
import { useAuthStore } from "@/store/useAuthStore";
import { useApi } from "@/hooks/useApi";

export default function Index() {
  const { user } = useAuthStore();
  // Recording Sheet State
  const [recordingVisible, setRecordingVisible] =
    useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const scrollY = new Animated.Value(0);

  const [notes, setNotes] = useState<any[]>([]);
  const [refreshing, setRefreshing] = useState(false);

  // Recording limits based on plan
  const RECORDING_LIMIT = user?.isPro ? 3600 : 120; // 1 hour for pro, 2 mins for free
  const PLAN_LABEL = user?.isPro ? "Pro: " : "Free: ";

  const { loading, execute: fetchNotes } = useApi(notesService.listNotes, {
    onSuccess: (response) => {
      const notesData = response.data?.data?.data || response.data?.data || response.data || [];
      const filteredNotes = Array.isArray(notesData)
        ? notesData.filter((note: any) => note.status !== 'failed')
        : [];
      setNotes(filteredNotes);
    },
    onError: () => {
      setNotes([]);
    }
  });

  const { execute: uploadAudio, loading: isUploading } = useApi(notesService.uploadAudio, {
    successMessage: "Note created successfully!",
    onSuccess: () => {
      fetchNotes();
    }
  });

  useEffect(() => {
    fetchNotes();
  }, [fetchNotes]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await fetchNotes();
    setRefreshing(false);
  }, [fetchNotes]);

  const handleRecordPress = () => {
    setRecordingVisible(true);
    setIsRecording(true);
  };

  const handleRecordingDone = async (uri: string, duration: number) => {
    setIsRecording(false);
    setRecordingVisible(false);
    await uploadAudio(uri);
  };

  const handleClose = () => {
    setIsRecording(false);
    setRecordingVisible(false);
  };

  const formatDate = (dateString: string) => {
    if (!dateString) return "";
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
    }) + ' • ' + date.toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    });
  };

  return (
    <Main>
      {/* Header */}
      <View className="py-3 pb-3 border-b border-zinc-900">
        <View className="flex-row items-center justify-between">
          {/* Logo */}
          <View>
            <Text className="text-white text-4xl font-bold tracking-tight">
              Giminotes
            </Text>
          </View>

          {/* Actions */}
          <View className="flex-row items-center gap-2">
            {/* Search */}
            <IconButton
              size="md"
              rounded="full"
              variant="outline"
              onPress={() => router.push("/search")}
              icon={
                <Ionicons
                  name="search"
                  size={18}
                  color="white"
                />
              }
            />

            {/* Settings */}
            <IconButton
              size="md"
              rounded="full"
              variant="outline"
              onPress={() =>
                router.push("/settings")
              }
              icon={
                <Ionicons
                  name="settings-outline"
                  size={18}
                  color="white"
                />
              }
            />
          </View>
        </View>
      </View>

      {/* Notes List */}
      {loading && !refreshing && notes.length === 0 ? (
        <NoteListSkeleton />
      ) : (
        <FlatList
          scrollEventThrottle={16}
          onScroll={Animated.event(
            [{ nativeEvent: { contentOffset: { y: scrollY } } }],
            { useNativeDriver: false }
          )}
          data={notes}
          keyExtractor={(item) => item.id}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{
            paddingBottom: 120,
          }}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              tintColor="white"
            />
          }
          ItemSeparatorComponent={() => (
            <View className="h-px bg-zinc-900 mx-4" />
          )}
          renderItem={({ item }) => {
            const entries = item.entries || item.NoteEntries || (item.latestEntry ? [item.latestEntry] : null) || (item.entry ? [item.entry] : null) || [];
            const firstEntry = entries[0] || {};

            const title = firstEntry.title || item.title;
            const transcript = firstEntry.transcript || item.transcript || item.description;
            const duration = firstEntry.duration || item.duration;

            return (
              <NoteCard
                id={item.id}
                title={title}
                description={transcript}
                date={formatDate(item.createdAt || firstEntry.createdAt)}
                duration={duration}
                extraCount={entries.length > 1 ? entries.length - 1 : 0}
                onPress={() => {
                  router.push(`/note/${item.id}`);
                }}
                onAudioPress={() =>
                  console.log(`Playing: ${title}`)
                }
                onRefresh={fetchNotes}
              />
            );
          }}
          ListEmptyComponent={
            <View className="flex-1 items-center justify-center py-20">
              <View className="w-16 h-16 rounded-full bg-zinc-900 items-center justify-center mb-4">
                <Ionicons
                  name="document-outline"
                  size={28}
                  color="white"
                />
              </View>
              <Text className="text-zinc-400 text-base font-medium">
                No notes yet
              </Text>
              <Text className="text-zinc-500 text-sm mt-2">
                Start recording to create your first note
              </Text>
            </View>
          }
        />
      )}

      <FloatingRecorder
        hidden={recordingVisible}
        showAskButton={false}
        isRecording={isRecording || isUploading}
        onPressRecord={handleRecordPress}
      />

      {/* Recording Sheet */}
      <RecordingSheet
        visible={recordingVisible}
        onClose={handleClose}
        onDone={handleRecordingDone}
        limit={RECORDING_LIMIT}
        ProOrFreeLabel={PLAN_LABEL}
      />
    </Main>
  );
}