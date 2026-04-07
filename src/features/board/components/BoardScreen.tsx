import { View, ScrollView, ActivityIndicator, Text, Pressable } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useEffect, useState, useCallback } from "react";
import { SentenceStrip } from "@/features/sentence-builder/components/SentenceStrip";
import { CategoryRow } from "./CategoryRow";
import { getDatabase } from "@/db/database";
import { getAllCategories } from "@/db/queries/categoryQueries";
import { getBoardsByCategoryId } from "@/db/queries/boardQueries";
import { getButtonsByBoardId, type ButtonWithImage } from "@/db/queries/buttonQueries";
import type { Category } from "@/shared/types";

interface CategoryWithButtons {
  category: Category;
  buttons: ButtonWithImage[];
}

export function BoardScreen() {
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [categoryRows, setCategoryRows] = useState<CategoryWithButtons[]>([]);

  const loadAllCategories = useCallback(async () => {
    try {
      setLoadError(null);
      setIsLoading(true);
      await getDatabase();
      const categories = await getAllCategories();

      const rows = await Promise.all(
        categories.map(async (category) => {
          const boards = await getBoardsByCategoryId(category.id);
          if (boards.length === 0) return null;
          const buttons = await getButtonsByBoardId(boards[0].id);
          return { category, buttons };
        })
      );

      setCategoryRows(rows.filter((r): r is CategoryWithButtons => r !== null));
      setIsLoading(false);
    } catch (error) {
      console.error("Failed to load categories:", error);
      setLoadError(
        error instanceof Error ? error.message : "Failed to load the board."
      );
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAllCategories();
  }, [loadAllCategories]);

  if (isLoading) {
    return (
      <View
        style={{ flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: "#FFF" }}
        accessible
        accessibilityLiveRegion="polite"
        accessibilityLabel="Loading board"
      >
        <ActivityIndicator size="large" color="#4FC3F7" />
        <Text style={{ marginTop: 12, color: "#666", fontSize: 16 }}>Loading board...</Text>
      </View>
    );
  }

  if (loadError) {
    return (
      <View
        style={{ flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: "#FFF", padding: 32 }}
        accessible
        accessibilityRole="alert"
        accessibilityLabel={`Error: ${loadError}`}
      >
        <Text style={{ fontSize: 40, marginBottom: 12 }}>⚠️</Text>
        <Text style={{ fontSize: 17, fontWeight: "600", color: "#333", marginBottom: 8, textAlign: "center" }}>
          Couldn't load board
        </Text>
        <Text style={{ fontSize: 13, color: "#999", marginBottom: 24, textAlign: "center" }}>
          {loadError}
        </Text>
        <Pressable
          onPress={loadAllCategories}
          accessibilityLabel="Retry loading board"
          accessibilityRole="button"
          style={{ backgroundColor: "#4FC3F7", paddingHorizontal: 28, paddingVertical: 12, borderRadius: 10 }}
        >
          <Text style={{ color: "#FFF", fontSize: 15, fontWeight: "600" }}>Retry</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#FFF" }} edges={["top", "left", "right"]}>
      <ScrollView style={{ flex: 1 }} showsVerticalScrollIndicator={false}>
        {categoryRows.map(({ category, buttons }) => (
          <CategoryRow
            key={category.id}
            category={category}
            buttons={buttons}
          />
        ))}
      </ScrollView>
      <SentenceStrip />
    </SafeAreaView>
  );
}
