import React, { useState, useCallback, useEffect, useMemo } from "react";

import {
  View,
  Text,
  TouchableOpacity,
  TextInput,
  ScrollView,
  ActivityIndicator,
  Alert,
  Platform,
  KeyboardAvoidingView,
  Keyboard,
  TouchableWithoutFeedback,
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
  const [messages, setMessages] = useState<
    { id: string; type: "user" | "ai"; text: string }[]
  >([]);
  const [transcript, setTranscript] = useState("");
  const [creations, setCreations] = useState<
    { id?: string; title?: string; content: string; type?: string }[]
  >([]);

  const creationTypesMap = useMemo(() => {
    const map: Record<string, string> = {};
    creationTypes.forEach((t) => {
      map[t.id] = t.label;
    });
    return map;
  }, []);

  // Fetch note transcript
  const { execute: fetchNote } = useApi(notesService.getNoteDetails, {
    showErrorToast: false,
  });

  useEffect(() => {
    if (id && typeof id === "string") {
      fetchNote(id).then((data: any) => {
        const txt = data.entries?.[0]?.transcript || data.transcript || "";
        setTranscript(txt);
      });
    }
  }, [id]);

  // Ask AI
  const onSuccessAsk = useCallback((data: any) => {
    const result = data;
    const answerText =
      typeof result === "string"
        ? result
        : result?.answer || result?.content || result?.data?.answer || "";
    setMessages((prev) => [
      ...prev,
      { id: Date.now().toString() + "-ai", type: "ai", text: answerText },
    ]);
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
    const highlighted =
      typeof text === "string" && text.trim() ? text.trim() : transcript;

    // Add user message first
    setMessages((prev) => [
      ...prev,
      { id: Date.now().toString() + "-user", type: "user", text: question },
    ]);

    try {
      await askAI(id as string, transcript, highlighted, question);
    } catch (error) {
      console.error("[AskAI] Request failed:", error);
    }
  };

  // Create generation
  const onSuccessCreate = useCallback((data: any) => {
    if (data?.creation) {
      setCreations((prev) => [...prev, data.creation]);
    }
  }, []);

  const { loading: creating, execute: generateContent } = useApi(
    creationService.generateContent,
    {
      onSuccess: onSuccessCreate,
    },
  );

  const handleGenerate = async (typeId: string) => {
    if (!transcript.trim()) {
      Alert.alert("Error", "Transcript not available yet");
      return;
    }
    if (id && typeof id === "string") {
      const backendType = typeMapping[typeId] || typeId.toUpperCase();
      await generateContent(id, transcript, backendType);
    }
  };

  return (
    <Main>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={{ flex: 1 }}
        keyboardVerticalOffset={0}
      >
        {/* Header */}
        <View className="px-5 pt-8 pb-6 border-b border-zinc-900">
          <View className="flex-row items-center justify-between">
            {/* History Icon */}
            <TouchableOpacity
              activeOpacity={0.8}
              className="w-12 h-12 rounded-full bg-zinc-900 items-center justify-center"
            >
              <Ionicons name="time-outline" size={24} color="white" />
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
                    <Text
                      className={`text-[16px] font-semibold tracking-tight ${active ? "text-white" : "text-zinc-500"}`}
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
              onPress={() => router.back()}
              className="w-12 h-12 rounded-full bg-zinc-900 items-center justify-center"
            >
              <Ionicons name="close" size={24} color="white" />
            </TouchableOpacity>
          </View>
        </View>

        {/* Content */}
        <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{
              paddingHorizontal: 20,
              paddingTop: 30,
              paddingBottom: 120,
            }}
          >
            {activeTab === "Ask" ? (
              <>
                {/* Empty state when no messages */}
                {messages.length === 0 && !asking && (
                  <View
                    style={{
                      minHeight: 200,
                      justifyContent: "center",
                      marginTop: 40,
                    }}
                  >
                    <Text className="text-zinc-500 text-[17px] leading-8 tracking-tight text-center">
                      Ask anything about your notes.
                    </Text>
                  </View>
                )}

                {/* Messages */}
                {messages.map((msg) => (
                  <View
                    key={msg.id}
                    className={`mt-4 max-w-[85%] ${msg.type === "user" ? "self-end" : "self-start"}`}
                  >
                    <View
                      className={`px-5 py-4 rounded-3xl ${
                        msg.type === "user"
                          ? "bg-blue-500 rounded-br-lg"
                          : "bg-zinc-800 rounded-bl-lg border border-zinc-700"
                      }`}
                    >
                      <Text
                        className={`text-[17px] leading-6 ${
                          msg.type === "user" ? "text-white" : "text-zinc-100"
                        }`}
                      >
                        {msg.text}
                      </Text>
                    </View>
                  </View>
                ))}

                {/* Loading */}
                {asking && (
                  <View className="mt-6 self-start bg-zinc-800 rounded-3xl rounded-bl-lg p-5 border border-zinc-700">
                    <ActivityIndicator size="small" color="#60a5fa" />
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
                      const typeLabel = item.type
                        ? creationTypesMap[item.type as string] || item.type
                        : "Creation";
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
                )}
              </>
            )}
          </ScrollView>
        </TouchableWithoutFeedback>

        {/* Input only in Ask tab */}
        {activeTab === "Ask" && (
          <View className="absolute bottom-4 left-5 right-5">
            <View className="bg-zinc-900 rounded-[34px] px-5 py-4 flex-row items-end">
              {/* Input */}
              <TextInput
                value={question}
                onChangeText={setQuestion}
                placeholder="Ask a question"
                placeholderTextColor="#71717a"
                multiline
                editable={!asking}
                className="flex-1 text-white text-[18px] leading-7 max-h-[140px] mr-3"
              />

              {/* Send */}
              <TouchableOpacity
                activeOpacity={0.8}
                onPress={handleAsk}
                disabled={asking || !question.trim()}
                className={`w-14 h-14 rounded-full items-center justify-center ${asking || !question.trim() ? "bg-zinc-800" : "bg-white"}`}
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
        )}
      </KeyboardAvoidingView>
    </Main>
  );
};

export default AskAnythingScreen;