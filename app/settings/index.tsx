import React, {
  memo,
  useEffect,
  useMemo,
  useCallback,
  useState,
} from "react";

import {
    View,
    Text,
    TouchableOpacity,
    ScrollView,
    RefreshControl,
    ActivityIndicator,
    Image,
    Alert,
} from "react-native";

import { Ionicons } from "@expo/vector-icons";

import { router } from "expo-router";

import { useAuthStore } from "@/store/useAuthStore";

import { authService } from "@/service/auth/authService";

import { dictionaryService } from "@/service/dictionary/dictionaryService";

import { useApi } from "@/hooks/useApi";

// Row
const Row = memo(
    ({
        title,
        value,
        badge,
        onPress,
    }: {
        title: string;

        value?: string;

        badge?: string;

        onPress?: () => void;
    }) => {
        return (
            <TouchableOpacity
                activeOpacity={
                    0.82
                }
                onPress={
                    onPress
                }
                className="flex-row items-center justify-between py-5 border-b border-zinc-800"
            >
                {/* Left */}
                <View className="flex-row items-center">
                    <Text className="text-white text-[16px] font-medium tracking-tight">
                        {title}
                    </Text>

                    {!!badge && (
                        <View className="ml-3 bg-emerald-900/60 px-2 py-1 rounded-lg">
                            <Text className="text-emerald-300 text-[10px] font-bold">
                                {badge}
                            </Text>
                        </View>
                    )}
                </View>

                {/* Right */}
                <View className="flex-row items-center">
                    {!!value && (
                        <Text className="text-zinc-400 text-[15px] mr-2">
                            {value}
                        </Text>
                    )}

                    <Ionicons
                        name="chevron-forward"
                        size={16}
                        color="#71717a"
                    />
                </View>
            </TouchableOpacity>
        );
    }
);

const SettingsScreen = () => {
    const { user } =
        useAuthStore();

    const [refreshing,
        setRefreshing,
    ] = useState(false);

    // Dictionary words count
    const [dictCount, setDictCount] =
        useState<number | null>(null);

     const onSuccessProfile = useCallback(() => {
         setRefreshing(false);
     }, []);
     
     const onErrorProfile = useCallback(() => {
         setRefreshing(false);
     }, []);
     
     const {
         loading,
         execute:
         fetchProfile,
     } = useApi(
         authService.getProfile,
         {
             onSuccess: onSuccessProfile,
             onError: onErrorProfile,
         }
     );

     // Fetch dictionary count
     const {
         data: dictWords,
         execute: fetchDictionary
     } = useApi(dictionaryService.listWords, {
         showErrorToast: false,
     });

     // Refresh dictionary count
     const refreshDictCount = useCallback(() => {
         fetchDictionary();
     }, [fetchDictionary]);

     // Update dict count when data changes
     useEffect(() => {
         if (Array.isArray(dictWords)) {
             setDictCount(dictWords.length);
         }
     }, [dictWords]);

     // Check subscription status
     const [isPro, setIsPro] =
         useState<boolean | null>(null);

     useEffect(() => {
         if (user?.isPro !== undefined) {
             setIsPro(user.isPro);
         } else {
             // Fetch subscription status
             authService.getProfile().then(profile => {
                 setIsPro(profile?.isPro || false);
             });
         }
     }, [user]);

      // logout
      const onSuccessLogout = useCallback(() => {
          router.replace(
            "/auth"
          );
      }, []);
      
      const {
          execute:
          logoutApi,
      } = useApi(
          authService.logout,
          {
              onSuccess: onSuccessLogout,
          }
      );

      // initial load
     useEffect(() => {
         if (!user) {
             fetchProfile();
         }
     }, [user]);

     // Load dictionary count
     useEffect(() => {
         fetchDictionary();
     }, []);

     // Fetch subscription status
     useEffect(() => {
         authService.getSubscription().then(setIsPro);
     }, []);

    // refresh
    const onRefresh =
        useCallback(() => {
            setRefreshing(
                true
            );

            fetchProfile();
        }, []);

    // logout
    const handleLogout =
        useCallback(
            async () => {
                await logoutApi();
            },
            []
        );

    // back
    const handleBack =
        useCallback(() => {
            router.back();
        }, []);

     // app settings
     const settingsApp =
         useMemo(
             () => [
                 {
                     title:
                         "Name",

                     value:
                         user?.name ||
                         "Not set",

                     onPress: () =>
                         router.push("/settings/edit-name"),
                 },

                {
                    title: "Theme",

                    value: "Night",

                    onPress: () => {
                        Alert.alert("Theme", "Dark mode is currently active. Light mode coming soon.");
                    },
                },

                 {
                     title:
                         "Language",

                     value:
                         user?.language ||
                         "Detect language",

                     onPress: () =>
                         router.push("/settings/language"),
                 },

                 {
                     title:
                         "Dictionary",

                     value:
                         dictCount !== null
                             ? `${dictCount} words`
                             : "0 words",

                     onPress: () =>
                         router.push("/dictionary"),
                 },

                 {
                     title:
                         "Notifications",

                     toggle: true,
                     onPress: () => {
                         // Placeholder - implement notifications settings
                         Alert.alert(
                           "Notifications",
                           "Notification settings coming soon"
                         );
                     }},
             ],
             [user, dictCount]
         );

     // account settings
     const settingsAccount =
         useMemo(
             () => [
                 {
                     title:
                         "Email",

                     value:
                         user?.email ||
                         "Not set",
                 },

                 {
                     title:
                         "Your plan",

                     value:
                         isPro === null
                             ? "Loading..."
                             : isPro
                             ? "Pro"
                             : "Free",
                     badge: isPro ? "PRO" : undefined,
                 },

                 {
                     title:
                         "Logout",

                     onPress:
                         handleLogout,
                 },
             ],
             [user, isPro]
         );

    return (
        <View className="flex-1 bg-black">
            {/* Close */}
            <TouchableOpacity
                activeOpacity={
                    0.8
                }
                onPress={
                    handleBack
                }
                className="absolute top-14 right-6 z-50 w-12 h-12 rounded-full bg-zinc-900 items-center justify-center"
            >
                <Ionicons
                    name="close"
                    size={22}
                    color="white"
                />
            </TouchableOpacity>

            <ScrollView
                showsVerticalScrollIndicator={
                    false
                }
                contentContainerStyle={{
                    paddingBottom: 80,
                }}
                refreshControl={
                    <RefreshControl
                        refreshing={
                            refreshing
                        }
                        onRefresh={
                            onRefresh
                        }
                        tintColor="white"
                    />
                }
            >
                {/* Avatar */}
                <View className="items-center pt-28">
                    <View className="w-32 h-32 rounded-[38px] bg-zinc-900 overflow-hidden items-center justify-center">
                        {user?.picture ? (
                            <Image
                                source={{
                                    uri: user.picture,
                                }}
                                className="w-full h-full"
                                resizeMode="cover"
                            />
                        ) : (
                            <Ionicons
                                name="person-outline"
                                size={
                                    70
                                }
                                color="white"
                            />
                        )}
                    </View>

                    {/* Loading */}
                    {loading &&
                        !refreshing && (
                            <ActivityIndicator
                                style={{
                                    marginTop: 16,
                                }}
                                color="white"
                            />
                        )}

                    {/* Name */}
                    <Text className="text-white text-[28px] font-bold mt-6 tracking-tight">
                        {user?.name ||
                            "User"}
                    </Text>

                    {/* Email */}
                    <Text className="text-zinc-500 text-[15px] mt-2">
                        {user?.email}
                    </Text>
                </View>

                {/* APP */}
                <View className="px-5 mt-14">
                    <Text className="text-zinc-500 text-[13px] font-semibold mb-4 tracking-[1px]">
                        APP
                    </Text>

                    <View className="bg-zinc-950 rounded-[28px] px-5">
                        {settingsApp.map(
                            (
                                item
                            ) => (
                                <Row
                                    key={
                                        item.title
                                    }
                                    title={
                                        item.title
                                    }
                                    value={
                                        item.value
                                    }
                                />
                            )
                        )}
                    </View>
                </View>

                {/* ACCOUNT */}
                <View className="px-5 mt-12">
                    <Text className="text-zinc-500 text-[13px] font-semibold mb-4 tracking-[1px]">
                        ACCOUNT
                    </Text>

                    <View className="bg-zinc-950 rounded-[28px] px-5">
                        {settingsAccount.map(
                            (
                                item
                            ) => (
                                <Row
                                    key={
                                        item.title
                                    }
                                    title={
                                        item.title
                                    }
                                    value={
                                        item.value
                                    }
                                    onPress={
                                        item.onPress
                                    }
                                />
                            )
                        )}
                    </View>
                </View>
            </ScrollView>
        </View>
    );
};

export default memo(
    SettingsScreen
);