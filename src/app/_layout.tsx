import "../global.css";

import { DarkTheme, DefaultTheme, ThemeProvider } from "@react-navigation/native";
import * as ScreenOrientation from "expo-screen-orientation";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useEffect, useState } from "react";
import { useColorScheme, View, Text, ActivityIndicator, Pressable, useWindowDimensions } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { SafeAreaProvider } from "react-native-safe-area-context";
import "react-native-reanimated";
import { getDatabase } from "@/db/database";
import { needsSeeding, seedDatabase, markAsSeeded, downloadSeedSymbols } from "@/db/seed";
import { useProfileStore } from "@/shared/hooks/useProfileStore";
import { getActiveProfile } from "@/db/queries/profileQueries";

export const unstable_settings = {
  anchor: "(tabs)",
};

export default function RootLayout() {
  const colorScheme = useColorScheme();
  const [isReady, setIsReady] = useState(false);
  const [seedProgress, setSeedProgress] = useState("");
  const [initError, setInitError] = useState<string | null>(null);
  const [retryCount, setRetryCount] = useState(0);
  const [symbolsDownloading, setSymbolsDownloading] = useState(false);
  const [symbolProgress, setSymbolProgress] = useState({ done: 0, total: 0 });
  const setActiveProfile = useProfileStore((s) => s.setActiveProfile);
  const { width, height } = useWindowDimensions();
  const isSmall = Math.min(width, height) < 400;

  useEffect(() => {
    ScreenOrientation.lockAsync(
      ScreenOrientation.OrientationLock.LANDSCAPE
    );
  }, []);

  useEffect(() => {
    async function initialize() {
      try {
        setInitError(null);
        await getDatabase();

        if (needsSeeding()) {
          setSeedProgress("Setting up your communication board...");
          await seedDatabase();
          markAsSeeded();
        }

        const profile = await getActiveProfile();
        if (profile) {
          setActiveProfile(profile);
        }

        setIsReady(true);
        setSymbolsDownloading(true);
        downloadSeedSymbols((done, total) => {
          setSymbolProgress({ done, total });
        }).finally(() => {
          setSymbolsDownloading(false);
        });
      } catch (error) {
        console.error("Initialization error:", error);
        setInitError(
          error instanceof Error ? error.message : "Something went wrong during startup."
        );
      }
    }

    initialize();
  }, [setActiveProfile, retryCount]);

  if (!isReady) {
    return (
      <GestureHandlerRootView style={{ flex: 1 }}>
        <View
          style={{
            flex: 1,
            alignItems: "center",
            justifyContent: "center",
            backgroundColor: "#FFF",
            padding: 32,
          }}
          accessible
          accessibilityLiveRegion="polite"
          accessibilityLabel={initError ? `Startup failed: ${initError}` : seedProgress || "Initializing"}
        >
          {initError ? (
            <>
              <Text style={{ fontSize: isSmall ? 36 : 48, marginBottom: 16 }}>⚠️</Text>
              <Text style={{ fontSize: isSmall ? 15 : 18, color: "#333", fontWeight: "600", marginBottom: 8, textAlign: "center" }}>
                Failed to start
              </Text>
              <Text style={{ fontSize: isSmall ? 12 : 13, color: "#999", marginBottom: 24, textAlign: "center" }}>
                {initError}
              </Text>
              <Pressable
                onPress={() => {
                  setSeedProgress("");
                  setRetryCount((c) => c + 1);
                }}
                accessibilityLabel="Retry app initialization"
                accessibilityRole="button"
                style={{
                  backgroundColor: "#4FC3F7",
                  paddingHorizontal: isSmall ? 24 : 32,
                  paddingVertical: isSmall ? 10 : 12,
                  borderRadius: 10,
                }}
              >
                <Text style={{ color: "#FFF", fontSize: isSmall ? 14 : 16, fontWeight: "600" }}>Retry</Text>
              </Pressable>
            </>
          ) : (
            <>
              <ActivityIndicator size="large" color="#4FC3F7" />
              <Text style={{ marginTop: 16, fontSize: isSmall ? 15 : 18, color: "#333", fontWeight: "600" }}>
                AAC
              </Text>
              <Text style={{ marginTop: 8, fontSize: isSmall ? 12 : 14, color: "#999" }}>
                {seedProgress || "Initializing..."}
              </Text>
            </>
          )}
        </View>
      </GestureHandlerRootView>
    );
  }

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <ThemeProvider value={colorScheme === "dark" ? DarkTheme : DefaultTheme}>
          <Stack>
            <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
            <Stack.Screen name="board/[id]" options={{ headerShown: true }} />
          </Stack>
          <StatusBar style="auto" />
        </ThemeProvider>
        {symbolsDownloading && symbolProgress.total > 0 && (
          <View
            style={{
              position: "absolute",
              bottom: 0,
              left: 0,
              right: 0,
              backgroundColor: "#4FC3F7",
              paddingVertical: 4,
              paddingHorizontal: 12,
              flexDirection: "row",
              alignItems: "center",
              gap: 8,
            }}
            accessible
            accessibilityLiveRegion="polite"
            accessibilityLabel={`Downloading symbols: ${symbolProgress.done} of ${symbolProgress.total}`}
          >
            <ActivityIndicator size="small" color="#FFF" />
            <Text style={{ color: "#FFF", fontSize: 12 }}>
              Downloading symbols... {symbolProgress.done}/{symbolProgress.total}
            </Text>
          </View>
        )}
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
