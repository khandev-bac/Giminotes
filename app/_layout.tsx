import { Stack, useRouter, useSegments } from "expo-router";

import { useFonts } from "expo-font";

import * as SplashScreen from "expo-splash-screen";

import {
  useEffect,
  useState,
  useCallback,
} from "react";

import {
  AppState,
} from "react-native";

import { tokenService } from "@/service/auth/tokenService";

import { useAuthStore } from "@/store/useAuthStore";

import { authService } from "@/service/auth/authService";

import { ToastContainer } from "@/components/Toast";

import { GestureHandlerRootView } from "react-native-gesture-handler";

import { BottomSheetModalProvider } from "@gorhom/bottom-sheet";

import "@/global.css";

// prevent splash auto hide
SplashScreen.preventAutoHideAsync();

export default function RootLayout() {

  // fonts
  const [fontsLoaded,
    fontError,
  ] = useFonts({
    "GoogleSans-Bold":
      require("../assets/fonts/GoogleSans-Bold.ttf"),

    "GoogleSans-Medium":
      require("../assets/fonts/GoogleSans-Medium.ttf"),

    "GoogleSans-Regular":
      require("../assets/fonts/GoogleSans-Regular.ttf"),

    "GoogleSans-SemiBold":
      require("../assets/fonts/GoogleSans-SemiBold.ttf"),
  });

  // auth store
  const {
    isAuthenticated,
    setAuthenticated,
  } = useAuthStore();

  // states
  const [isReady,
    setIsReady,
  ] = useState(false);

  const [isCheckingAuth,
    setIsCheckingAuth,
  ] = useState(true);

  // router
  const segments =
    useSegments();

  const router =
    useRouter();

  // check auth
  const checkAuthStatus =
    useCallback(async () => {

      try {

        // access token valid
        const hasValidAccess =
          await tokenService.hasValidAccessToken();

        if (
          hasValidAccess
        ) {

          setAuthenticated(
            true
          );

          return true;
        }

        // refresh token
        const refreshToken =
          await tokenService.getRefreshToken();

        if (
          refreshToken &&
          !tokenService.isTokenExpired(
            refreshToken
          )
        ) {

          const refreshSuccess =
            await authService.refreshToken();

          setAuthenticated(
            refreshSuccess
          );

          return refreshSuccess;
        }

        // no auth
        setAuthenticated(
          false
        );

        return false;

      } catch (error) {

        console.log(
          "Auth Check Error:",
          error
        );

        setAuthenticated(
          false
        );

        return false;

      } finally {

        setIsCheckingAuth(
          false
        );
      }

    }, []);

  // initialize app
  useEffect(() => {

    const initializeApp =
      async () => {

        try {

          if (
            !fontsLoaded &&
            !fontError
          ) {
            return;
          }

          // check auth once
          await checkAuthStatus();

        } catch (error) {

          console.log(
            "Initialize Error:",
            error
          );

        } finally {

          setIsReady(
            true
          );

          await SplashScreen.hideAsync();
        }
      };

    initializeApp();

  }, [
    fontsLoaded,
    fontError,
  ]);

  // app foreground refresh
  useEffect(() => {

    const subscription =
      AppState.addEventListener(
        "change",
        async (
          state
        ) => {

          // app active
          if (
            state ===
            "active"
          ) {

            try {

              const hasValidAccess =
                await tokenService.hasValidAccessToken();

              // refresh only if needed
              if (
                !hasValidAccess
              ) {

                const refreshSuccess =
                  await authService.refreshToken();

                setAuthenticated(
                  refreshSuccess
                );
              }

            } catch (error) {

              console.log(
                "Foreground Refresh Error:",
                error
              );
            }
          }
        }
      );

    return () => {
      subscription.remove();
    };

  }, []);

  // redirects
  useEffect(() => {

    if (
      !isReady ||
      isCheckingAuth
    ) {
      return;
    }

    const inAuthGroup =
      segments[0] ===
      "auth";

    // not authenticated
    if (
      !isAuthenticated &&
      !inAuthGroup
    ) {

      router.replace(
        "/auth"
      );

      return;
    }

    // authenticated
    if (
      isAuthenticated &&
      inAuthGroup
    ) {

      router.replace(
        "/"
      );
    }

  }, [
    isAuthenticated,
    segments,
    isReady,
    isCheckingAuth,
  ]);

  // loading
  if (
    !fontsLoaded ||
    !isReady
  ) {
    return null;
  }

  return (
    <GestureHandlerRootView
      style={{
        flex: 1,
      }}
    >
      <BottomSheetModalProvider>

        {/* Stack */}
        <Stack
          screenOptions={{
            headerShown: false,

            animation:
              "slide_from_right",

            contentStyle: {
              backgroundColor:
                "#000",
            },
          }}
        />

        {/* Toast */}
        <ToastContainer />

      </BottomSheetModalProvider>
    </GestureHandlerRootView>
  );
}