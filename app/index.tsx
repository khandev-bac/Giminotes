import React, {
  useCallback,
  useEffect,
  useMemo,
  useState,
  memo,
} from "react";

import {
  View,
  Text,
  Share,
  InteractionManager,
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

import {
  notesService,
} from "@/service/notes/notesService";

import {
  audioService,
} from "@/service/audio/audioService";

import {
  useAuthStore,
} from "@/store/useAuthStore";

import {
  NoteListSkeleton,
} from "@/components/Skeleton";


// ============================================
// EMPTY STATE
// ============================================
const EmptyState = memo(() => (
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
));


// ============================================
// NOTE ITEM
// ============================================
const NoteItem = memo(
  ({
    item,
    onPress,
    onAudioPress,
    onMorePress,
  }: any) => {

    const entry =
      item?.entries?.[0];

    return (
      <NoteCard
        id={item.id}

        title={
          entry?.title?.trim() ||
          "Untitled Note"
        }

        description={
          entry?.transcript?.trim() ||
          "No transcript available"
        }

        date={
          item.createdAt ||
          item.updatedAt
        }

        onPress={() =>
          onPress(
            item.id
          )
        }

        onAudioPress={() =>
          onAudioPress(
            entry?.audioUrl
          )
        }

        onMorePress={() =>
          onMorePress(
            item
          )
        }
      />
    );
  }
);


// ============================================
// MAIN SCREEN
// ============================================
export default function Index() {

  // ============================================
  // AUTH & SUBSCRIPTION
  // ============================================
  const { user } =
    useAuthStore();

  const isPro =
    Boolean(
      user?.isPro
    );

  // ============================================
  // PLAN LIMITS
  // ============================================
  const RECORDING_LIMIT =
    isPro
      ? 60 * 60
      : 60 * 30;

  const PLAN_LABEL =
    isPro
      ? "Pro • "
      : "Free • ";

  // ============================================
  // STATE
  // ============================================
  const [notes,
    setNotes,
  ] = useState<any[]>(
    []
  );

  const [loading,
    setLoading,
  ] = useState(
    true
  );

  const [
    recordingVisible,
    setRecordingVisible,
  ] = useState(
    false
  );

  const [
    menuVisible,
    setMenuVisible,
  ] = useState(
    false
  );

  const [
    selectedNote,
    setSelectedNote,
  ] = useState<any>(
    null
  );

  // ============================================
  // FETCH NOTES
  // ============================================
  const fetchNotes =
    useCallback(
      async () => {

        try {

          setLoading(
            true
          );

          const data =
            await notesService.getNotesWithEntries();

          setNotes(
            Array.isArray(data)
              ? data
              : []
          );

        } catch (
        error
        ) {

          console.log(
            "Fetch Notes Error:",
            error
          );

        } finally {

          setLoading(
            false
          );
        }
      },
      []
    );

  // ============================================
  // INITIALIZE
  // ============================================
  useEffect(() => {
    fetchNotes();
  }, [fetchNotes]);

  // ============================================
  // NAVIGATION: Safe route push
  // ============================================
  const navigate =
    useCallback(
      (
        route: string
      ) => {

        InteractionManager.runAfterInteractions(
          () => {

            router.push(
              route as any
            );
          }
        );

      },
      []
    );

  // ============================================
  // AUDIO PLAYBACK
  // ============================================
  const handlePlayAudio =
    useCallback(
      async (
        audioUrl?: string
      ) => {

        if (
          !audioUrl
        ) {
          return;
        }

        InteractionManager.runAfterInteractions(
          async () => {

            try {

              await audioService.playAudio(
                audioUrl
              );

            } catch (
            error
            ) {

              console.log(
                "Play Audio Error:",
                error
              );
            }
          }
        );

      },
      []
    );

  // ============================================
  // MENU: Open
  // ============================================
  const openMenu =
    useCallback(
      (
        note: any
      ) => {

        setSelectedNote(
          note
        );

        setMenuVisible(
          true
        );

      },
      []
    );

  // ============================================
  // MENU: Close
  // ============================================
  const closeMenu =
    useCallback(
      () => {

        setMenuVisible(
          false
        );

        setTimeout(
          () => {

            setSelectedNote(
              null
            );

          },
          120
        );

      },
      []
    );

  // ============================================
  // MENU ITEMS: Memoized with safe navigation
  // ============================================
  const noteMenuItems =
    useMemo(() => {

      if (!selectedNote) {
        return [];
      }

      const entry =
        selectedNote?.entries?.[0];

      const transcript =
        entry?.transcript || "";

      return [

        // ========== COPY TRANSCRIPT ==========
        {
          id: "copy",

          label: "Copy transcript",

          icon: "copy-outline" as const,

          onPress: async () => {

            try {

              await Clipboard.setStringAsync(
                transcript
              );

            } catch (error) {

              console.log(
                "Copy Error:",
                error
              );
            }

            closeMenu();
          },
        },

        // ========== SHARE NOTE ==========
        {
          id: "share",

          label: "Share Note",

          icon: "share-social-outline" as const,

          onPress: async () => {

            try {

              await Share.share({
                message:
                  `${entry?.title || "Untitled Note"}\n\n${transcript}`,
              });

            } catch (error) {

              console.log(
                "Share Error:",
                error
              );
            }

            closeMenu();
          },
        },

        // ========== EDIT NOTE ==========
        {
          id: "edit",

          label: "Edit Note",

          icon: "create-outline" as const,

          onPress: () => {

            closeMenu();

            // ========== CRITICAL FIX ==========
            // Route: noteEdit/[id].tsx
            // - Dynamic segment [id] = noteId
            // - Custom param: entryId
            // - Expo Router passes params.id automatically
            //
            // CORRECT navigation:
            router.push({
              pathname: `/noteEdit/${selectedNote.id}`,
              params: {
                entryId: String(entry?.id),
              },
            });

            // This produces:
            // - params.id = selectedNote.id (from [id])
            // - params.entryId = entry.id (custom param)
          },
        },

        // ========== DELETE NOTE ==========
        {
          id: "delete",

          label: "Delete Note",

          icon: "trash-outline" as const,

          danger: true,

          onPress: async () => {

            try {

              closeMenu();

              await notesService.deleteNote(
                selectedNote.id
              );

              fetchNotes();

            } catch (error) {

              console.log(
                "Delete Error:",
                error
              );
            }
          },
        },
      ];

    }, [
      selectedNote,
      closeMenu,
      fetchNotes,
    ]);

  // ============================================
  // RECORDING: Upload done
  // ============================================
  const handleRecordingDone =
    useCallback(
      async (
        uri: string
      ) => {

        try {

          setRecordingVisible(
            false
          );

          await notesService.uploadAudio(
            uri
          );

          fetchNotes();

        } catch (
        error
        ) {

          console.log(
            "Upload Error:",
            error
          );
        }
      },
      [fetchNotes]
    );

  // ============================================
  // OPEN NOTE: Navigate to detail view
  // ============================================
  const handleOpenNote =
    useCallback(
      (
        noteId: string
      ) => {

        navigate(
          `/note/${noteId}`
        );

      },
      [navigate]
    );

  // ============================================
  // RENDER ITEM
  // ============================================
  const renderItem =
    useCallback(
      ({ item }: any) => (

        <NoteItem
          item={item}
          onPress={
            handleOpenNote
          }
          onAudioPress={
            handlePlayAudio
          }
          onMorePress={
            openMenu
          }
        />

      ),
      [handleOpenNote, handlePlayAudio, openMenu]
    );

  // ============================================
  // RENDER: Main UI
  // ============================================
  return (
    <Main>

      {/* ===== HEADER ===== */}
      <View className="px-6 pt-8 pb-6">

        <View className="flex-row items-center justify-between">

          {/* Logo */}
          <Text className="text-white text-4xl font-bold tracking-tight">
            Giminotes
          </Text>

          {/* Actions */}
          <View className="flex-row items-center">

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
              onPress={() =>
                navigate(
                  "/dictionary"
                )
              }
            />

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
                onPress={() =>
                  navigate(
                    "/search"
                  )
                }
              />
            </View>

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
                onPress={() =>
                  navigate(
                    "/settings"
                  )
                }
              />
            </View>
          </View>
        </View>
      </View>

      {/* ===== NOTES LIST ===== */}
      {loading ? (

        <NoteListSkeleton />

      ) : (

        <FlashList
          data={notes}
          renderItem={
            renderItem
          }
          keyExtractor={(
            item
          ) =>
            item.id
          }
          estimatedItemSize={
            145
          }
          drawDistance={
            300
          }
          removeClippedSubviews
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={
            false
          }
          overrideItemLayout={(
            layout
          ) => {

            layout.size =
              145;
          }}
          contentContainerStyle={{
            paddingBottom: 160,
          }}
          ItemSeparatorComponent={() => (
            <View className="h-[1px] bg-zinc-900 ml-4" />
          )}
          ListEmptyComponent={
            <EmptyState />
          }
        />

      )}

      {/* ===== FLOATING RECORDER ===== */}
      <FloatingRecorder
        hidden={
          recordingVisible
        }
        showAskButton={
          false
        }
        onPressRecord={() =>
          setRecordingVisible(
            true
          )
        }
      />

      {/* ===== RECORDING SHEET ===== */}
      {recordingVisible && (

        <RecordingSheet
          visible
          onClose={() =>
            setRecordingVisible(
              false
            )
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

      {/* ===== POPUP MENU ===== */}
      {menuVisible && (

        <PopupMenu
          visible
          onClose={
            closeMenu
          }
          items={
            noteMenuItems
          }
        />
      )}

    </Main>
  );
}