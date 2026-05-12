import React, {
  useCallback,
  useEffect,
  useState,
} from "react";

import {
  View,
  Text,
} from "react-native";

import { FlashList } from "@shopify/flash-list";

import { Ionicons } from "@expo/vector-icons";

import { router } from "expo-router";

import Main from "@/components/Main";
import NoteCard from "@/components/HomeNotes";
import IconButton from "@/components/IconButton";
import FloatingRecorder from "@/components/FloatingRecorder";
import RecordingSheet from "@/components/RecordingSheet";

import { notesService } from "@/service/notes/notesService";

const RECORDING_LIMIT =
  60;

const PLAN_LABEL =
  "Free • ";

export default function Index() {
  const [notes, setNotes] =
    useState<any[]>([]);

  const [loading,
    setLoading,
  ] = useState(false);

  const [
    recordingVisible,
    setRecordingVisible,
  ] = useState(false);

   // fetch notes
   const fetchNotes =
     useCallback(
       async () => {
         try {
           setLoading(
             true
           );

           const data =
             await notesService.getNotes();

           setNotes(
             Array.isArray(
               data
             )
               ? data
               : []
           );
          } catch (error) {
            // Error handled by useApi hook (toast shown)
          } finally {
           setLoading(
             false
           );
         }
       },
       []
     );

  useEffect(() => {
    fetchNotes();
  }, []);

  // open recording
  const handleRecordPress =
    useCallback(() => {
      setRecordingVisible(
        true
      );
    }, []);

  // close recording
  const handleCloseRecording =
    useCallback(() => {
      setRecordingVisible(
        false
      );
    }, []);

  // upload + processing
  const handleRecordingDone =
    useCallback(
      async (
        uri: string,
        duration: number
      ) => {
        setRecordingVisible(
          false
        );

        const tempId = `temp-${Date.now()}`;

        // temp note
        const tempNote =
        {
          id: tempId,

          title:
            "New Recording",

          description:
            "Your recording is being processed...",

          date: "Now",

          duration:
            "00:00",

          isProcessing:
            true,

          processingStatus:
            "uploading",
        };

        // add instantly
        setNotes(
          (
            prev
          ) => [
              tempNote,
              ...prev,
            ]
        );

          try {
            // uploading (status already set)
            // await upload
            const uploadResponse = await notesService.uploadAudio(uri);
            const noteId = uploadResponse.noteId;

            // Transcribing state
            setNotes((prev) =>
              prev.map((note) =>
                note.id === tempId
                  ? { ...note, processingStatus: "transcribing" }
                  : note
              )
            );

            // Poll for transcription completion (max 60 seconds, 2s interval)
            const maxAttempts = 30;
            let attempts = 0;
            let completed = false;
            while (attempts < maxAttempts) {
              const noteData = await notesService.getNote(noteId);
              const entry = noteData.entries?.[0];
              if (entry?.status === "COMPLETED") {
                completed = true;
                break;
              }
              if (entry?.status === "FAILED") {
                throw new Error("Transcription failed");
              }
              await new Promise((resolve) => setTimeout(resolve, 2000));
              attempts++;
            }
            if (!completed) {
              throw new Error("Transcription timed out");
            }

            // Fetch final note with full details
            const finalNote = await notesService.getNote(noteId);

            // Replace temp with final
            setNotes((prev) =>
              prev.map((note) =>
                note.id === tempId
                  ? { ...finalNote, isProcessing: false }
                  : note
              )
            );
        } catch (error) {
          // Error handled by useApi hook
          setNotes(
            (
              prev
            ) =>
              prev.map(
                (
                  note
                ) =>
                  note.id ===
                    tempId
                    ? {
                      ...note,

                      processingStatus:
                        "failed",
                    }
                    : note
              )
          );
        }
      },
      []
    );

  // search
  const handleSearch =
    useCallback(() => {
      router.push(
        "/search"
      );
    }, []);

  // settings
  const handleSettings =
    useCallback(() => {
      router.push(
        "/settings"
      );
    }, []);

  // open note
  const handleOpenNote =
    useCallback(
      (
        id: string
      ) => {
        router.push(
          `/note/${id}`
        );
      },
      []
    );

  // render note
  const renderItem =
    useCallback(
      ({
        item,
      }: any) => (
        <NoteCard
          id={item.id}
          title={
            item.title
          }
          description={
            item.description ||
            item.transcript
          }
          date={
            item.date ||
            item.createdAt
          }
          duration={
            item.duration ||
            "00:24"
          }
          extraCount={
            item.extraCount
          }
          isProcessing={
            item.isProcessing
          }
          processingStatus={
            item.processingStatus
          }
          onRefresh={
            fetchNotes
          }
          onPress={() =>
            handleOpenNote(
              item.id
            )
          }
        />
      ),
      [fetchNotes]
    );

  return (
    <Main>
      {/* Header */}
      <View className="px-6 pt-8 pb-6">
        <View className="flex-row items-center justify-between">
          {/* Logo */}
          <Text className="text-white text-4xl font-bold tracking-tight">
            Giminotes
          </Text>

          {/* Actions */}
          <View className="flex-row items-center">
            {/* Search */}
            <IconButton
              size="md"
              rounded="full"
              variant="outline"
              icon={
                <Ionicons
                  name="search"
                  size={
                    18
                  }
                  color="white"
                />
              }
              onPress={
                handleSearch
              }
            />

            {/* Settings */}
            <View className="ml-3">
              <IconButton
                size="md"
                rounded="full"
                variant="outline"
                icon={
                  <Ionicons
                    name="settings-outline"
                    size={
                      18
                    }
                    color="white"
                  />
                }
                onPress={
                  handleSettings
                }
              />
            </View>
          </View>
        </View>
      </View>

      {/* Notes */}
       <FlashList
         data={notes}
         renderItem={
           renderItem
         }
         keyExtractor={(
           item: any
         ) =>
           item.id?.toString()
         }
         estimatedListSize={{
           height: 800,
           width: 400,
         }}
         showsVerticalScrollIndicator={
           false
         }
         contentContainerStyle={{
           paddingBottom: 140,
         }}
         ItemSeparatorComponent={() => (
           <View className="h-[1px] bg-zinc-900 ml-4" />
         )}
         ListEmptyComponent={
           !loading ? (
             <View className="items-center justify-center mt-28">
               <Ionicons
                 name="document-text-outline"
                 size={
                   42
                 }
                 color="#3f3f46"
               />

               <Text className="text-zinc-500 text-base mt-4">
                 No notes
                 yet
               </Text>
             </View>
           ) : null
         }
       />

      {/* Floating Recorder */}
      <FloatingRecorder
        hidden={
          recordingVisible
        }
        showAskButton={
          false
        }
        onPressRecord={
          handleRecordPress
        }
      />

      {/* Recording Sheet */}
      <RecordingSheet
        visible={
          recordingVisible
        }
        onClose={
          handleCloseRecording
        }
        onDone={
          handleRecordingDone
        }
        limit={
          RECORDING_LIMIT
        }
        ProOrFreeLabel={
          PLAN_LABEL
        }
      />
    </Main>
  );
}