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

import {
    router,
    useLocalSearchParams,
} from "expo-router";
import { creationService } from "@/service/creations/creationService";


const creationTypes = [
    "meeting_report",
    "summary",
    "email",
    "todo_list",
];

const CreationsScreen = () => {
    const { id } =
        useLocalSearchParams();

    const [loading, setLoading] =
        useState(false);

    const [creations, setCreations] =
        useState<any[]>([]);

    const transcript = `
Hi, welcome to Voicenotes...
`;

    const handleGenerate = async (
        type: string
    ) => {
        try {
            setLoading(true);

            const response =
                await creationService.generateContent(
                    id as string,
                    transcript,
                    type
                );

            const creation =
                response.data || response;

            setCreations((prev) => [
                ...prev,
                creation,
            ]);
        } catch (error) {
            console.log(error);
        } finally {
            setLoading(false);
        }
    };

    return (
        <View className="flex-1 bg-black">
            <ScrollView
                showsVerticalScrollIndicator={
                    false
                }
                contentContainerStyle={{
                    paddingHorizontal: 20,
                    paddingTop: 70,
                    paddingBottom: 140,
                }}
            >
                {/* Header */}
                <Text className="text-white text-[42px] font-bold tracking-tight">
                    Creations
                </Text>

                <Text className="text-zinc-500 text-[16px] mt-3 leading-7">
                    Generate AI outputs from your
                    transcript.
                </Text>

                {/* Generate Buttons */}
                <View className="mt-10">
                    {creationTypes.map((type) => (
                        <TouchableOpacity
                            key={type}
                            activeOpacity={0.85}
                            disabled={loading}
                            onPress={() =>
                                handleGenerate(type)
                            }
                            className="bg-zinc-900 rounded-[24px] px-5 py-5 mb-4"
                        >
                            <Text className="text-white text-[17px] font-semibold capitalize">
                                Generate{" "}
                                {type.replaceAll(
                                    "_",
                                    " "
                                )}
                            </Text>
                        </TouchableOpacity>
                    ))}
                </View>

                {/* Loading */}
                {loading && (
                    <ActivityIndicator
                        size="large"
                        color="white"
                        style={{
                            marginTop: 30,
                        }}
                    />
                )}

                {/* Results */}
                <View className="mt-10">
                    {creations.map(
                        (item, index) => (
                            <TouchableOpacity
                                key={index}
                                activeOpacity={0.85}
                                onPress={() =>
                                    router.push({
                                        pathname:
                                            "/creations/[id]",

                                        params: {
                                            id:
                                                item.id ||
                                                index.toString(),

                                            content:
                                                item.content,

                                            title:
                                                item.title ||
                                                "Creation",
                                        },
                                    })
                                }
                                className="bg-zinc-900 rounded-[28px] p-6 mb-5"
                            >
                                <Text className="text-white text-[18px] font-bold">
                                    {item.title ||
                                        "Creation"}
                                </Text>

                                <Text
                                    numberOfLines={4}
                                    className="text-zinc-300 text-[16px] leading-8 mt-5"
                                >
                                    {item.content}
                                </Text>
                            </TouchableOpacity>
                        )
                    )}
                </View>
            </ScrollView>
        </View>
    );
};

export default CreationsScreen;