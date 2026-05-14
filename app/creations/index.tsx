import React, {
    useState,
    useCallback,
    useEffect,
    useMemo,
} from "react";

import {
    View,
    Text,
    TouchableOpacity,
    TextInput,
    ScrollView,
    ActivityIndicator,
    Alert,
} from "react-native";

import {
    Ionicons,
} from "@expo/vector-icons";

import {
    router,
    useLocalSearchParams,
} from "expo-router";

import {
    notesService,
} from "@/service/notes/notesService";

import {
    creationService,
} from "@/service/creations/creationService";

import {
    useApi,
} from "@/hooks/useApi";

import Main from "@/components/Main";

const tabs = [
    "Creations",
    "Create",
];

const creationTypes = [
    {
        id: "meeting_report",
        label: "Meeting Report",
    },

    {
        id: "summary",
        label: "Summary",
    },

    {
        id: "email",
        label: "Email Draft",
    },

    {
        id: "todo_list",
        label: "To-Do List",
    },

    {
        id: "main_points",
        label: "Main Points",
    },

    {
        id: "cleanup",
        label: "Clean Transcript",
    },
];

// backend enum mapping
const typeMapping:
    Record<
        string,
        string
    > = {

    meeting_report:
        "MEETING_REPORT",

    summary:
        "SUMMARY",

    email:
        "EMAIL",

    todo_list:
        "TODO",

    main_points:
        "MAIN_POINTS",

    cleanup:
        "CLEANUP",
};

const CreationsScreen =
    () => {

        const { id } =
            useLocalSearchParams<{
                id: string;
            }>();

        const [
            activeTab,
            setActiveTab,
        ] = useState(
            "Creations"
        );

        const [
            transcript,
            setTranscript,
        ] = useState("");

        const [
            creations,
            setCreations,
        ] = useState<
            any[]
        >([]);

        // map
        const creationTypesMap =
            useMemo(() => {

                const map:
                    Record<
                        string,
                        string
                    > = {};

                creationTypes.forEach(
                    (
                        item
                    ) => {

                        map[
                            item.id
                        ] =
                            item.label;
                    }
                );

                return map;

            }, []);

        // fetch note
        const {
            execute:
            fetchNote,
        } = useApi(
            notesService.getNoteDetails,
            {

                showErrorToast:
                    false,
            }
        );

        const [
            loadingCreations,
            setLoadingCreations,
        ] = useState(
            false
        );

        // fetch creations
        const {
            execute:
            fetchCreations,
            error: creationsError,
        } = useApi(
            creationService.getCreationsByNoteId,
            {

                showErrorToast:
                    false,

                onSuccess:
                    (
                        data: any
                    ) => {

                        console.log(
                            "Creations fetched:",
                            JSON.stringify(data, null, 2)
                        );
                        setCreations(
                            Array.isArray(data) ? data : []
                        );
                        setLoadingCreations(
                            false
                        );
                    },
                onError:
                    (err) => {

                        console.error(
                            "Fetch creations error:",
                            err
                        );
                        setLoadingCreations(
                            false
                        );
                    },
            }
        );

        // load
        useEffect(() => {

            if (
                id &&
                typeof id ===
                "string"
            ) {

                fetchNote(
                    id
                ).then(
                    (
                        data: any
                    ) => {

                        const txt =
                            data
                                ?.entries?.[0]
                                ?.transcript ||

                            data
                                ?.transcript ||

                            "";

                        setTranscript(
                            txt
                        );
                    }
                );

                setLoadingCreations(
                    true
                );
                fetchCreations(
                    id
                );
            }

        }, [id]);

        // create success
        const onSuccessCreate =
            useCallback(
                (
                    data: any
                ) => {

                    if (
                        data
                            ?.creation
                    ) {

                        setCreations(
                            (
                                prev
                            ) => [
                                    data.creation,
                                    ...prev,
                                ]
                        );

                        setActiveTab(
                            "Creations"
                        );
                    }

                },
                []
            );

        // create
        const {
            loading:
            creating,

            execute:
            generateContent,
        } = useApi(
            creationService.generateContent,
            {

                onSuccess:
                    onSuccessCreate,
            }
        );

        // generate
        const handleGenerate =
            async (
                typeId: string
            ) => {

                if (
                    !transcript.trim()
                ) {

                    Alert.alert(
                        "Error",
                        "Transcript not available yet"
                    );

                    return;
                }

                if (
                    id &&
                    typeof id ===
                    "string"
                ) {

                    const backendType =
                        typeMapping[
                        typeId
                        ] ||
                        typeId.toUpperCase();

                    await generateContent(
                        id,
                        transcript,
                        backendType
                    );
                }
            };

        return (
            <Main>

                {/* Header */}
                <View className="px-5 pt-8 pb-6 border-b border-zinc-900">

                    <View className="flex-row items-center justify-between">

                        {/* Back */}
                        <TouchableOpacity
                            activeOpacity={
                                0.8
                            }
                            onPress={() =>
                                router.back()
                            }
                            className="w-12 h-12 rounded-full bg-zinc-900 items-center justify-center"
                        >

                            <Ionicons
                                name="arrow-back"
                                size={22}
                                color="white"
                            />
                        </TouchableOpacity>

                        {/* Tabs */}
                        <View className="h-[56px] bg-zinc-900 rounded-full p-1 flex-row w-[240px]">

                            {tabs.map(
                                (
                                    tab
                                ) => {

                                    const active =
                                        activeTab ===
                                        tab;

                                    return (

                                        <TouchableOpacity
                                            key={
                                                tab
                                            }
                                            activeOpacity={
                                                0.85
                                            }
                                            onPress={() =>
                                                setActiveTab(
                                                    tab
                                                )
                                            }
                                            className={`flex-1 rounded-full items-center justify-center ${active
                                                ? "bg-black"
                                                : "bg-transparent"
                                                }`}
                                        >

                                            <Text
                                                className={`text-[16px] font-semibold tracking-tight ${active
                                                    ? "text-white"
                                                    : "text-zinc-500"
                                                    }`}
                                            >
                                                {
                                                    tab
                                                }
                                            </Text>
                                        </TouchableOpacity>
                                    );
                                }
                            )}
                        </View>

                        {/* Close */}
                        <TouchableOpacity
                            activeOpacity={
                                0.8
                            }
                            onPress={() =>
                                router.back()
                            }
                            className="w-12 h-12 rounded-full bg-zinc-900 items-center justify-center"
                        >

                            <Ionicons
                                name="close"
                                size={22}
                                color="white"
                            />
                        </TouchableOpacity>
                    </View>
                </View>

                {/* Content */}
                <ScrollView
                    showsVerticalScrollIndicator={
                        false
                    }
                    contentContainerStyle={{
                        paddingHorizontal:
                            20,

                        paddingTop:
                            30,

                        paddingBottom:
                            140,
                    }}
                >

{/* CREATIONS */}
                     {activeTab ===
                         "Creations" ? (

                         <>

                             {/* Loading */}
                             {loadingCreations && (
                                 <View className="mt-44 items-center">
                                     <ActivityIndicator
                                         size="small"
                                         color="white"
                                     />
                                     <Text className="text-zinc-500 text-[15px] mt-2">
                                         Loading creations...
                                     </Text>
                                 </View>
                             )}

                             {/* Empty */}
                             {!loadingCreations && creations.length === 0 && (
                                 <View className="mt-44 items-center">
                                     <Text className="text-zinc-500 text-[17px] leading-8 tracking-tight">
                                         No creations yet for this note.
                                     </Text>
                                 </View>
                             )}

                            {/* List */}
                            {creations.length >
                                0 && (

                                    <View className="mt-2">

                                        {creations.map(
                                            (
                                                item,
                                                index
                                            ) => {

                                                const typeLabel =
                                                    item.type
                                                        ? creationTypesMap[
                                                        item.type
                                                        ] ||
                                                        item.type
                                                        : "Creation";

                                                return (

                                                    <TouchableOpacity
                                                        key={
                                                            index
                                                        }
                                                        activeOpacity={
                                                            0.85
                                                        }
                                                        onPress={() =>
                                                            router.push(
                                                                {
                                                                    pathname:
                                                                        "/creations/[id]",

                                                                    params:
                                                                    {
                                                                        id:
                                                                            item.id ||
                                                                            index.toString(),

                                                                        content:
                                                                            item.content,

                                                                        title:
                                                                            item.title ||
                                                                            typeLabel,
                                                                    },
                                                                }
                                                            )
                                                        }
                                                        className="bg-zinc-900 rounded-[28px] p-6 mb-4"
                                                    >

                                                        <Text className="text-white text-[18px] font-bold">
                                                            {item.title ||
                                                                typeLabel}
                                                        </Text>

                                                        <Text
                                                            numberOfLines={
                                                                4
                                                            }
                                                            className="text-zinc-300 text-[16px] leading-8 mt-5"
                                                        >
                                                            {
                                                                item.content
                                                            }
                                                        </Text>
                                                    </TouchableOpacity>
                                                );
                                            }
                                        )}
                                    </View>
                                )}
                        </>
                    ) : (

                        <>
                            {/* Create */}
                            <Text className="text-white text-[22px] font-bold mt-4 mb-6">
                                Generate from transcript
                            </Text>

                            {/* Buttons */}
                            <View className="mt-2">

                                {creationTypes.map(
                                    (
                                        type
                                    ) => (

                                        <TouchableOpacity
                                            key={
                                                type.id
                                            }
                                            activeOpacity={
                                                0.85
                                            }
                                            disabled={
                                                creating
                                            }
                                            onPress={() =>
                                                handleGenerate(
                                                    type.id
                                                )
                                            }
                                            className="bg-zinc-900 rounded-[24px] px-5 py-5 mb-4"
                                        >

                                            <Text className="text-white text-[17px] font-semibold capitalize">
                                                Generate{" "}
                                                {
                                                    type.label
                                                }
                                            </Text>
                                        </TouchableOpacity>
                                    )
                                )}
                            </View>

                            {/* Loading */}
                            {creating && (

                                <View className="items-center mt-6">

                                    <ActivityIndicator
                                        size="small"
                                        color="white"
                                    />

                                    <Text className="text-zinc-400 mt-2 font-medium">
                                        AI is generating...
                                    </Text>
                                </View>
                            )}
                        </>
                    )}
                </ScrollView>
            </Main>
        );
    };

export default
    CreationsScreen;