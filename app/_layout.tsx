import { Stack, useRouter, useSegments } from "expo-router";
import { useFonts } from "expo-font";
import * as SplashScreen from "expo-splash-screen";
import { useEffect, useState } from "react";
import { tokenService } from "@/service/auth/tokenService";
import { useAuthStore } from "@/store/useAuthStore";

import "@/global.css";

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({
    "GoogleSans-Bold": require("../assets/fonts/GoogleSans-Bold.ttf"),
    "GoogleSans-Medium": require("../assets/fonts/GoogleSans-Medium.ttf"),
    "GoogleSans-Regular": require("../assets/fonts/GoogleSans-Regular.ttf"),
    "GoogleSans-SemiBold": require("../assets/fonts/GoogleSans-SemiBold.ttf"),
  });

  const { isAuthenticated, setAuthenticated, setUser } = useAuthStore();
  const [isReady, setIsReady] = useState(false);
  const segments = useSegments();
  const router = useRouter();

  useEffect(() => {
    const checkAuth = async () => {
      // Create a promise that rejects after 5 seconds
      const timeout = new Promise((_, reject) =>
        setTimeout(() => reject(new Error("Auth timeout")), 5000)
      );

      try {
        // Race the auth check against the timeout
        const hasValidToken = await Promise.race([
          tokenService.hasValidAccessToken(),
          timeout,
        ]) as boolean;

        setAuthenticated(hasValidToken);

        const inAuthGroup = segments[0] === "auth";

        if (!hasValidToken && !inAuthGroup) {
          // Redirect to login if not authenticated and not in auth group
          router.replace("/auth");
        } else if (hasValidToken && inAuthGroup) {
          // Redirect to index if authenticated and in auth group
          router.replace("/");
        }
      } catch (error) {
        console.warn("Authentication check timed out or failed:", error);
        // On timeout or error, default to auth screen if not already there
        const inAuthGroup = segments[0] === "auth";
        if (!inAuthGroup) {
          router.replace("/auth");
        }
      } finally {
        setIsReady(true);
        await SplashScreen.hideAsync();
      }
    };

    if (fontsLoaded || fontError) {
      checkAuth();
    }
  }, [fontsLoaded, fontError, segments]);

  if ((!fontsLoaded && !fontError) || !isReady) {
    return null;
  }

  return (
    <Stack
      screenOptions={{
        headerShown: false,
        animation: "slide_from_right",
        contentStyle: {
          backgroundColor: "#fff",
        },
      }}
    />
  );
}