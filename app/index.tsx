import NoteCard from "@/components/HomeNotes";
import Main from "@/components/Main";
import IconButton from "@/components/IconButton";
import { Ionicons } from "@expo/vector-icons";
import { FlatList, Text, View } from "react-native";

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
];

export default function Index() {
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
              rounded="xl"
              variant="outline"
              icon={
                <Ionicons
                  name="search"
                  size={18}
                  color="white"
                />
              }
            />

            {/* More */}
            <View className="ml-3">
              <IconButton
                size="md"
                rounded="xl"
                variant="outline"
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
        </View>
      </View>

      {/* Notes */}
      <FlatList
        data={notes}
        keyExtractor={(item) => item.id}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          paddingBottom: 140,
        }}
        ItemSeparatorComponent={() => (
          <View className="h-[1px] bg-zinc-900 ml-4" />
        )}
        renderItem={({ item }) => (
          <NoteCard
            title={item.title}
            description={item.description}
            date={item.date}
            duration="00:24"
            extraCount={2}
          />
        )}
      />
    </Main>
  );
}