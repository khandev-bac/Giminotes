import { Stack, useRouter, useSegments } from "expo-router";
import { useFonts } from "expo-font";
import * as SplashScreen from "expo-splash-screen";
import { useEffect, useState, useCallback } from "react";
import { useFocusEffect } from "@react-navigation/native";
import { tokenService } from "@/service/auth/tokenService";
import { useAuthStore } from "@/store/useAuthStore";
import { authService } from "@/service/auth/authService";
import { ToastContainer } from "@/components/Toast";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import "@/global.css";

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({
    "GoogleSans-Bold": require("../assets/fonts/GoogleSans-Bold.ttf"),
    "GoogleSans-Medium": require("../assets/fonts/GoogleSans-Medium.ttf"),
    "GoogleSans-Regular": require("../assets/fonts/GoogleSans-Regular.ttf"),
    "GoogleSans-SemiBold": require("../assets/fonts/GoogleSans-SemiBold.ttf"),
  });

  const { isAuthenticated, setAuthenticated } = useAuthStore();
  const [isReady, setIsReady] = useState(false);
  const segments = useSegments();
  const router = useRouter();

  const checkAuthStatus = useCallback(async () => {
    try {
      const hasValidAccess = await tokenService.hasValidAccessToken();
      if (hasValidAccess) {
        setAuthenticated(true);
        return;
      }

      const refreshToken = await tokenService.getRefreshToken();
      if (refreshToken && !tokenService.isTokenExpired(refreshToken)) {
        const refreshSuccess = await authService.refreshToken();
        setAuthenticated(refreshSuccess);
        return;
      }

      setAuthenticated(false);
    } catch (error) {
      // Auth check failed, treat as unauthenticated
      setAuthenticated(false);
    }
  }, []);

  // Check auth when app comes back to foreground
  useFocusEffect(() => {
    checkAuthStatus();
  });

  // Redirect based on auth state
  useEffect(() => {
    if (!isReady) return;

    const inAuthGroup = segments[0] === "auth";

    if (!isAuthenticated && !inAuthGroup) {
      router.replace("/auth");
    } else if (isAuthenticated && inAuthGroup) {
      router.replace("/");
    }
  }, [isAuthenticated, segments, isReady]);

  // Initial auth check
  useEffect(() => {
    const initializeApp = async () => {
      if (!fontsLoaded && !fontError) return;

      await checkAuthStatus();
      setIsReady(true);
      await SplashScreen.hideAsync();
    };

    initializeApp();
  }, [fontsLoaded, fontError]);

  if (!fontsLoaded || !isReady) {
    return null;
  }

  return (
    <>
      <GestureHandlerRootView style={{ flex: 1 }}>
        <Stack
          screenOptions={{
            headerShown: false,
            animation: "slide_from_right",
            contentStyle: {
              backgroundColor: "#000",
            },
          }}
        />
        <ToastContainer />
      </GestureHandlerRootView>
    </>
  );
}
