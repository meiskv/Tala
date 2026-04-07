import { useState } from "react";
import {
  View,
  Text,
  ScrollView,
  Pressable,
  Alert,
  ActivityIndicator,
  useWindowDimensions,
} from "react-native";
import Slider from "@react-native-community/slider";
import * as Speech from "expo-speech";
import * as Sharing from "expo-sharing";
import * as DocumentPicker from "expo-document-picker";
import * as FileSystem from "expo-file-system";
import { useProfileStore } from "@/shared/hooks/useProfileStore";
import { storage, StorageKeys } from "@/db/storage";
import { getDatabase } from "@/db/database";
import type { ComplexityLevel } from "@/shared/types";

const COMPLEXITY_OPTIONS: { level: ComplexityLevel; label: string; description: string }[] = [
  { level: "emergent", label: "Emergent", description: "2x3 grid - Large buttons, simple" },
  { level: "core", label: "Core", description: "3x5 grid - Balanced vocabulary" },
  { level: "advanced", label: "Advanced", description: "4x7 grid - Full vocabulary" },
];

async function exportBackup(): Promise<void> {
  const db = await getDatabase();
  const [profiles, categories, boards, buttons, symbols] = await Promise.all([
    db.getAllAsync("SELECT * FROM user_profiles"),
    db.getAllAsync("SELECT * FROM categories"),
    db.getAllAsync("SELECT * FROM boards"),
    db.getAllAsync("SELECT * FROM buttons"),
    db.getAllAsync("SELECT * FROM symbols"),
  ]);

  const payload = {
    version: 1,
    exportedAt: new Date().toISOString(),
    profiles,
    categories,
    boards,
    buttons,
    symbols,
  };

  const path = `${FileSystem.cacheDirectory}aac-backup-${Date.now()}.json`;
  await FileSystem.writeAsStringAsync(path, JSON.stringify(payload, null, 2));
  await Sharing.shareAsync(path, { mimeType: "application/json" });
}

async function importBackup(): Promise<void> {
  const result = await DocumentPicker.getDocumentAsync({
    type: "application/json",
    copyToCacheDirectory: true,
  });

  if (result.canceled || result.assets.length === 0) return;

  const raw = await FileSystem.readAsStringAsync(result.assets[0].uri);
  const payload = JSON.parse(raw);

  if (payload.version !== 1) {
    throw new Error("Unsupported backup version.");
  }

  const db = await getDatabase();

  await db.runAsync("DELETE FROM buttons");
  await db.runAsync("DELETE FROM boards");
  await db.runAsync("DELETE FROM symbols");
  await db.runAsync("DELETE FROM categories");
  await db.runAsync("DELETE FROM user_profiles");

  for (const row of payload.profiles ?? []) {
    await db.runAsync(
      "INSERT INTO user_profiles (id, name, age_group, complexity_level, grid_rows, grid_cols, is_active) VALUES (?, ?, ?, ?, ?, ?, ?)",
      [row.id, row.name, row.age_group, row.complexity_level, row.grid_rows, row.grid_cols, row.is_active]
    );
  }
  for (const row of payload.categories ?? []) {
    await db.runAsync(
      "INSERT INTO categories (id, name, icon, color, sort_order) VALUES (?, ?, ?, ?, ?)",
      [row.id, row.name, row.icon, row.color, row.sort_order]
    );
  }
  for (const row of payload.boards ?? []) {
    await db.runAsync(
      "INSERT INTO boards (id, name, category_id, grid_rows, grid_cols) VALUES (?, ?, ?, ?, ?)",
      [row.id, row.name, row.category_id, row.grid_rows, row.grid_cols]
    );
  }
  for (const row of payload.symbols ?? []) {
    await db.runAsync(
      "INSERT INTO symbols (id, label, arasaac_id, local_cache_path, tags) VALUES (?, ?, ?, ?, ?)",
      [row.id, row.label, row.arasaac_id, row.local_cache_path, row.tags]
    );
  }
  for (const row of payload.buttons ?? []) {
    await db.runAsync(
      "INSERT INTO buttons (id, board_id, label, vocalization, symbol_id, action, target_board_id, position, bg_color) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)",
      [row.id, row.board_id, row.label, row.vocalization, row.symbol_id, row.action, row.target_board_id, row.position, row.bg_color]
    );
  }
}

export default function SettingsScreen() {
  const profile = useProfileStore((s) => s.activeProfile);
  const updateComplexity = useProfileStore((s) => s.updateComplexity);
  const { width } = useWindowDimensions();
  const isNarrow = width < 500;

  const [ttsRate, setTtsRate] = useState(
    storage.getNumber(StorageKeys.TTS_RATE) ?? 1.0
  );
  const [ttsPitch, setTtsPitch] = useState(
    storage.getNumber(StorageKeys.TTS_PITCH) ?? 1.0
  );
  const [backupLoading, setBackupLoading] = useState(false);
  const [restoreLoading, setRestoreLoading] = useState(false);

  const handleRateChange = (value: number) => {
    const rounded = Math.round(value * 10) / 10;
    setTtsRate(rounded);
    storage.set(StorageKeys.TTS_RATE, rounded);
  };

  const handlePitchChange = (value: number) => {
    const rounded = Math.round(value * 10) / 10;
    setTtsPitch(rounded);
    storage.set(StorageKeys.TTS_PITCH, rounded);
  };

  const testVoice = () => {
    Speech.speak("Hello, I am your communication assistant.", {
      rate: ttsRate,
      pitch: ttsPitch,
    });
  };

  const handleExport = async () => {
    setBackupLoading(true);
    try {
      await exportBackup();
    } catch (e) {
      Alert.alert("Backup failed", e instanceof Error ? e.message : "Unknown error");
    } finally {
      setBackupLoading(false);
    }
  };

  const handleImport = () => {
    Alert.alert(
      "Restore Backup",
      "This will replace all current boards and settings. Continue?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Restore",
          style: "destructive",
          onPress: async () => {
            setRestoreLoading(true);
            try {
              await importBackup();
              Alert.alert("Restored", "Your backup has been restored. Restart the app to see changes.");
            } catch (e) {
              Alert.alert("Restore failed", e instanceof Error ? e.message : "Unknown error");
            } finally {
              setRestoreLoading(false);
            }
          },
        },
      ]
    );
  };

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: "#FFF" }}
      contentContainerStyle={{ padding: isNarrow ? 16 : 24 }}
    >
      <Text style={{ fontSize: isNarrow ? 22 : 28, fontWeight: "700", marginBottom: 24, color: "#333" }}>
        Settings
      </Text>

      {/* Complexity Level */}
      <Text style={{ fontSize: isNarrow ? 15 : 18, fontWeight: "600", marginBottom: 12, color: "#333" }}>
        Grid Complexity
      </Text>
      <View style={{ flexDirection: isNarrow ? "column" : "row", gap: 12, marginBottom: 24 }}>
        {COMPLEXITY_OPTIONS.map((option) => {
          const isActive = profile?.complexityLevel === option.level;
          return (
            <Pressable
              key={option.level}
              onPress={() => updateComplexity(option.level)}
              accessibilityLabel={`${option.label}: ${option.description}`}
              accessibilityRole="radio"
              accessibilityState={{ checked: isActive }}
              style={{
                flex: 1,
                padding: 16,
                borderRadius: 12,
                backgroundColor: isActive ? "#4FC3F7" : "#F5F5F5",
                borderWidth: isActive ? 0 : 1,
                borderColor: "#E0E0E0",
              }}
            >
              <Text
                style={{
                  fontSize: isNarrow ? 14 : 16,
                  fontWeight: "700",
                  color: isActive ? "#FFF" : "#333",
                  marginBottom: 4,
                }}
              >
                {option.label}
              </Text>
              <Text
                style={{
                  fontSize: isNarrow ? 11 : 12,
                  color: isActive ? "#E3F2FD" : "#999",
                }}
              >
                {option.description}
              </Text>
            </Pressable>
          );
        })}
      </View>

      {/* Speech Rate */}
      <Text style={{ fontSize: isNarrow ? 15 : 18, fontWeight: "600", marginBottom: 8, color: "#333" }}>
        Speech Rate: {ttsRate.toFixed(1)}x
      </Text>
      <Slider
        style={{ height: 40, marginBottom: 24 }}
        minimumValue={0.3}
        maximumValue={2.0}
        step={0.1}
        value={ttsRate}
        onValueChange={handleRateChange}
        minimumTrackTintColor="#007AFF"
        maximumTrackTintColor="#E5E5EA"
        thumbTintColor="#007AFF"
        accessibilityLabel={`Speech rate: ${ttsRate.toFixed(1)}x`}
        accessibilityRole="adjustable"
      />

      {/* Speech Pitch */}
      <Text style={{ fontSize: isNarrow ? 15 : 18, fontWeight: "600", marginBottom: 8, color: "#333" }}>
        Speech Pitch: {ttsPitch.toFixed(1)}x
      </Text>
      <Slider
        style={{ height: 40, marginBottom: 24 }}
        minimumValue={0.5}
        maximumValue={2.0}
        step={0.1}
        value={ttsPitch}
        onValueChange={handlePitchChange}
        minimumTrackTintColor="#007AFF"
        maximumTrackTintColor="#E5E5EA"
        thumbTintColor="#007AFF"
        accessibilityLabel={`Speech pitch: ${ttsPitch.toFixed(1)}x`}
        accessibilityRole="adjustable"
      />

      {/* Test Voice */}
      <Pressable
        onPress={testVoice}
        accessibilityLabel="Test voice with current rate and pitch settings"
        accessibilityRole="button"
        style={{
          backgroundColor: "#4CAF50",
          paddingVertical: 14,
          borderRadius: 12,
          alignItems: "center",
          marginBottom: 32,
        }}
      >
        <Text style={{ color: "#FFF", fontSize: 16, fontWeight: "600" }}>
          Test Voice
        </Text>
      </Pressable>

      {/* Backup & Restore */}
      <Text style={{ fontSize: isNarrow ? 15 : 18, fontWeight: "600", marginBottom: 12, color: "#333" }}>
        Backup & Restore
      </Text>
      <Text style={{ fontSize: 13, color: "#999", marginBottom: 16 }}>
        Export your boards and settings as a JSON file you can save or share. Restore from a previously exported file.
      </Text>
      <View style={{ flexDirection: isNarrow ? "column" : "row", gap: 12 }}>
        <Pressable
          onPress={handleExport}
          disabled={backupLoading}
          accessibilityLabel="Export backup"
          accessibilityRole="button"
          accessibilityState={{ disabled: backupLoading }}
          style={{
            flex: 1,
            backgroundColor: backupLoading ? "#B0BEC5" : "#4FC3F7",
            paddingVertical: 14,
            borderRadius: 12,
            alignItems: "center",
            flexDirection: "row",
            justifyContent: "center",
            gap: 8,
          }}
        >
          {backupLoading && <ActivityIndicator size="small" color="#FFF" />}
          <Text style={{ color: "#FFF", fontSize: 15, fontWeight: "600" }}>
            Export Backup
          </Text>
        </Pressable>
        <Pressable
          onPress={handleImport}
          disabled={restoreLoading}
          accessibilityLabel="Restore backup"
          accessibilityRole="button"
          accessibilityState={{ disabled: restoreLoading }}
          style={{
            flex: 1,
            backgroundColor: restoreLoading ? "#B0BEC5" : "#FF9800",
            paddingVertical: 14,
            borderRadius: 12,
            alignItems: "center",
            flexDirection: "row",
            justifyContent: "center",
            gap: 8,
          }}
        >
          {restoreLoading && <ActivityIndicator size="small" color="#FFF" />}
          <Text style={{ color: "#FFF", fontSize: 15, fontWeight: "600" }}>
            Restore Backup
          </Text>
        </Pressable>
      </View>
    </ScrollView>
  );
}
