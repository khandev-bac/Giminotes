import NoteCard from "@/components/HomeNotes";
import Main from "@/components/Main";
import IconButton from "@/components/IconButton";
import FloatingRecorder from "@/components/FloatingRecorder";
import RecordingSheet from "@/components/RecordingSheet";

import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";

import React, { useState } from "react";
import {
  FlatList,
  Text,
  View,
  SafeAreaView,
  Animated,
  useWindowDimensions,
} from "react-native";

const notes = [
  {
    id: "1",
    title: "Meeting Notes",
    description: "Discussed app UI improvements and animations.",
    date: "May 10 • 10:12 AM",
  },
  {
    id: "2",
    title: "Ideas",
    description: "Build a modern AI powered notes application.",
    date: "May 9 • 08:45 PM",
  },
  {
    id: "3",
    title: "Shopping List",
    description: "MacBook, Keyboard, Mouse, Monitor.",
    date: "May 8 • 02:18 PM",
  },
  {
    id: "4",
    title: "Daily Thoughts",
    description: "Focus more on consistency and learning.",
    date: "May 8 • 11:37 AM",
  },
  {
    id: "5",
    title: "Project Timeline",
    description: "Plan milestones and deliverables for Q2.",
    date: "May 7 • 03:20 PM",
  },
  {
    id: "6",
    title: "Research Notes",
    description: "Latest findings on user behavior and trends.",
    date: "May 6 • 09:15 AM",
  },
];

export default function Index() {
  // Recording Sheet State
  const [recordingVisible, setRecordingVisible] =
    useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const scrollY = new Animated.Value(0);

  const handleRecordPress = () => {
    setRecordingVisible(true);
    setIsRecording(true);
  };

  const handleRecordingDone = (duration: number) => {
    console.log(`Recording saved: ${duration}s`);
    setIsRecording(false);
    setRecordingVisible(false);
  };

  const handleClose = () => {
    setIsRecording(false);
    setRecordingVisible(false);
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
        ItemSeparatorComponent={() => (
          <View className="h-px bg-zinc-900 mx-4" />
        )}
        renderItem={({ item }) => (
          <NoteCard
            title={item.title}
            description={item.description}
            date={item.date}
            duration="00:24"
            extraCount={2}
            onAudioPress={() =>
              console.log(`Playing: ${item.title}`)
            }
            onMorePress={() =>
              console.log(`More: ${item.title}`)
            }
          />
        )}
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
        limit={200}
        ProOrFreeLabel="Free: "
      />
    </Main>
  );
}