import React, {
  useCallback,
  useEffect,
  useState,
  useMemo,
  useRef,
} from "react";

import {
  View,
  Text,
  Alert,
  Share,
} from "react-native";

import * as Clipboard from "expo-clipboard";

import { FlashList } from "@shopify/flash-list";

import { Ionicons } from "@expo/vector-icons";

import { router } from "expo-router";

import Main from "@/components/Main";
import NoteCard from "@/components/HomeNotes";
import IconButton from "@/components/IconButton";
import FloatingRecorder from "@/components/FloatingRecorder";
import RecordingSheet from "@/components/RecordingSheet";
import PopupMenu from "@/components/PopupMenu";

import { notesService } from "@/service/notes/notesService";

import { useAuthStore } from "@/store/useAuthStore";

export default function Index() {

  // auth
  const { user } =
    useAuthStore();

  // pro
  const isPro =
    user?.isPro === true;

  // recording limit
  const RECORDING_LIMIT =
    isPro
      ? 60 * 30
      : 60;

  const PLAN_LABEL =
    isPro
      ? "Pro • "
      : "Free • ";

  // states
  const [notes, setNotes] =
    useState<any[]>([]);

  const [loading,
    setLoading,
  ] = useState(false);

  const [
    recordingVisible,
    setRecordingVisible,
  ] = useState(false);

  const [menuVisible,
    setMenuVisible,
  ] = useState(false);

  const [activeNoteId,
    setActiveNoteId,
  ] = useState<string | null>(
    null
  );

  // refs
  const mountedRef =
    useRef(true);

  // mount
  useEffect(() => {

    mountedRef.current =
      true;

    return () => {

      mountedRef.current =
        false;
    };

  }, []);

  // fetch notes
  const fetchNotes =
    useCallback(
      async () => {

        try {

          setLoading(true);

          const data =
            await notesService.getNotes();

          if (
            !mountedRef.current
          ) {
            return;
          }

          setNotes(
            Array.isArray(data)
              ? data
              : []
          );

        } catch (error) {

          console.log(
            "Fetch Notes Error:",
            error
          );

        } finally {

          if (
            mountedRef.current
          ) {

            setLoading(false);
          }
        }
      },
      []
    );

  // initial load
  useEffect(() => {
    fetchNotes();
  }, []);

  // recording
  const handleRecordPress =
    useCallback(() => {

      setRecordingVisible(
        true
      );

    }, []);

  const handleCloseRecording =
    useCallback(() => {

      setRecordingVisible(
        false
      );

    }, []);

  // menu
  const openNoteMenu =
    useCallback(
      (
        noteId: string
      ) => {

        setActiveNoteId(
          noteId
        );

        setMenuVisible(
          true
        );

      },
      []
    );

  const closeNoteMenu =
    useCallback(() => {

      setMenuVisible(
        false
      );

      setTimeout(
        () => {

          setActiveNoteId(
            null
          );

        },
        150
      );

    }, []);

  // selected note
  const selectedNote =
    useMemo(
      () =>
        notes.find(
          (
            note
          ) =>
            note.id ===
            activeNoteId
        ),
      [
        notes,
        activeNoteId,
      ]
    );

  // popup items
  const noteMenuItems =
    useMemo(() => {

      if (
        !selectedNote
      ) {
        return [];
      }

      const content =
        selectedNote.description ||
        selectedNote.transcript ||
        "";

      return [
        {
          id: "copy",

          label:
            "Copy transcript",

          icon:
            "copy-outline" as const,

          onPress:
            async () => {

              await Clipboard.setStringAsync(
                content
              );

              Alert.alert(
                "Copied",
                "Transcript copied"
              );

              closeNoteMenu();
            },
        },

        {
          id: "share",

          label:
            "Share Note",

          icon:
            "share-social-outline" as const,

          onPress:
            async () => {

              await Share.share({
                message: `${selectedNote.title}\n\n${content}`,
              });

              closeNoteMenu();
            },
        },

        {
          id: "edit",

          label:
            "Edit Note",

          icon:
            "create-outline" as const,

          onPress:
            () => {

              closeNoteMenu();

              router.push(
                `/noteEdit/${selectedNote.id}`
              );
            },
        },

        {
          id: "delete",

          label:
            "Delete Note",

          icon:
            "trash-outline" as const,

          danger: true,

          onPress:
            () => {

              closeNoteMenu();

              Alert.alert(
                "Delete Note",
                "Are you sure you want to delete this note?",
                [
                  {
                    text:
                      "Cancel",

                    style:
                      "cancel",
                  },

                  {
                    text:
                      "Delete",

                    style:
                      "destructive",

                    onPress:
                      async () => {

                        try {

                          await notesService.deleteNote(
                            selectedNote.id
                          );

                          fetchNotes();

                        } catch {

                          Alert.alert(
                            "Error",
                            "Failed to delete note"
                          );
                        }
                      },
                  },
                ]
              );
            },
        },
      ];

    }, [
      selectedNote,
      fetchNotes,
      closeNoteMenu,
    ]);

  // recording complete
  const handleRecordingDone =
    useCallback(
      async (
        uri: string,
        duration: number
      ) => {

        setRecordingVisible(
          false
        );

        try {

          await notesService.uploadAudio(
            uri
          );

          fetchNotes();

        } catch (error) {

          console.log(
            "Upload Error:",
            error
          );

          Alert.alert(
            "Error",
            "Failed to upload recording"
          );
        }
      },
      [fetchNotes]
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

  // dictionary
  const handleDictionary =
    useCallback(() => {

      router.push(
        "/dictionary"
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

  // render item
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
          onPress={() =>
            handleOpenNote(
              item.id
            )
          }
          onMorePress={() =>
            openNoteMenu(
              item.id
            )
          }
        />
      ),
      [
        openNoteMenu,
        handleOpenNote,
      ]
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

            {/* Dictionary */}
            <IconButton
              size="md"
              rounded="full"
              variant="outline"
              icon={
                <Ionicons
                  name="library-outline"
                  size={18}
                  color="white"
                />
              }
              onPress={
                handleDictionary
              }
            />

            {/* Search */}
            <View className="ml-3">
              <IconButton
                size="md"
                rounded="full"
                variant="outline"
                icon={
                  <Ionicons
                    name="search"
                    size={18}
                    color="white"
                  />
                }
                onPress={
                  handleSearch
                }
              />
            </View>

            {/* Settings */}
            <View className="ml-3">
              <IconButton
                size="md"
                rounded="full"
                variant="outline"
                icon={
                  <Ionicons
                    name="settings-outline"
                    size={18}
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
        estimatedItemSize={
          140
        }
        drawDistance={
          400
        }
        removeClippedSubviews
        pointerEvents="auto"
        scrollEventThrottle={
          16
        }
        keyboardShouldPersistTaps="handled"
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
                size={42}
                color="#3f3f46"
              />

              <Text className="text-zinc-500 text-base mt-4">
                No notes yet
              </Text>
            </View>
          ) : null
        }
      />

      {/* Recorder */}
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
      {/* Recording Sheet */}
      {recordingVisible && (
        <RecordingSheet
          visible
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
      )}

      {/* Popup Menu */}
      {menuVisible && (
        <PopupMenu
          visible
          onClose={
            closeNoteMenu
          }
          items={
            noteMenuItems
          }
        />
      )}

    </Main>
  );
}