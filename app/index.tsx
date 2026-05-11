import NoteCard from "@/components/HomeNotes";
import Main from "@/components/Main";
import IconButton from "@/components/IconButton";
import FloatingRecorder from "@/components/FloatingRecorder";
import RecordingSheet from "@/components/RecordingSheet";

import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";

import React, { useState, useEffect, useCallback } from "react";
import {
  FlatList,
  Text,
  View,
  SafeAreaView,
  Animated,
  useWindowDimensions,
  ActivityIndicator,
  RefreshControl,
} from "react-native";
import { notesService } from "@/service/notes/notesService";
import { useAuthStore } from "@/store/useAuthStore";

export default function Index() {
  const { user } = useAuthStore();
  // Recording Sheet State
  const [recordingVisible, setRecordingVisible] =
    useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const scrollY = new Animated.Value(0);

  const [notes, setNotes] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  // Recording limits based on plan
  const RECORDING_LIMIT = user?.isPro ? 3600 : 120; // 1 hour for pro, 2 mins for free
  const PLAN_LABEL = user?.isPro ? "Pro: " : "Free: ";

  const fetchNotes = useCallback(async () => {
    try {
      const response = await notesService.listNotes();
      // Handle various response structures: response.data.data.data, response.data.data, response.data
      const notesData = response.data?.data?.data || response.data?.data || response.data || [];
      setNotes(Array.isArray(notesData) ? notesData : []);
    } catch (error) {
      console.error("Error fetching notes:", error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchNotes();
  }, [fetchNotes]);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    fetchNotes();
  }, [fetchNotes]);

  const handleRecordPress = () => {
    setRecordingVisible(true);
    setIsRecording(true);
  };

  const handleRecordingDone = async (uri: string, duration: number) => {
    console.log(`Recording saved: ${uri}, duration: ${duration}s`);
    setIsRecording(false);
    setRecordingVisible(false);
    
    try {
      setLoading(true);
      await notesService.uploadAudio(uri);
      // Refresh notes after successful upload
      fetchNotes();
    } catch (error) {
      console.error("Failed to upload audio:", error);
    } finally {
      setLoading(false);
    }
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
      <View className="px-6 pt-8 pb-6 border-b border-zinc-900">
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
      {loading && !refreshing ? (
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator color="white" />
        </View>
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
            // Robust extraction: Handle potential inconsistencies between note objects and their entry arrays
            // Check top-level properties first, then look into entries (or history)
            const entries = item.entries || item.NoteEntries || (item.latestEntry ? [item.latestEntry] : null) || (item.entry ? [item.entry] : null) || [];
            const firstEntry = entries[0] || {};
            
            // Prioritize data from entries if available, otherwise fallback to root fields
            const title = firstEntry.title || item.title || "Untitled Note";
            const transcript = firstEntry.transcript || item.transcript || item.description || "No transcript available";
            const duration = firstEntry.duration || item.duration || "00:00";
            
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

      {/* Floating Recorder */}
      <FloatingRecorder
        showAskButton={false}
        isRecording={isRecording}
        placeholder="Ask anything..."
        onPressInput={() => {
          console.log("Ask Anything");
          // router.push("/ask");
        }}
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