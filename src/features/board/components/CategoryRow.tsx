import { FlatList, Text, View, useWindowDimensions, PixelRatio } from "react-native";
import { useCallback, useMemo } from "react";
import { Ionicons } from "@expo/vector-icons";
import { SymbolButton } from "@/shared/components/SymbolButton";
import { useSentenceStore } from "@/shared/hooks/useSentenceStore";
import type { Category, SentenceSymbol } from "@/shared/types";
import type { ButtonWithImage } from "@/db/queries/buttonQueries";
import * as ttsService from "@/features/tts/ttsService";

interface CategoryRowProps {
  category: Category;
  buttons: ButtonWithImage[];
}

const CARD_GAP = 8;
const ROW_PADDING_H = 12;

function toLightTint(hex: string): string {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  // Mix with white at ~75% to get a 200-scale pastel
  const lr = Math.round(r + (255 - r) * 0.75);
  const lg = Math.round(g + (255 - g) * 0.75);
  const lb = Math.round(b + (255 - b) * 0.75);
  return `rgb(${lr}, ${lg}, ${lb})`;
}

export function CategoryRow({ category, buttons }: CategoryRowProps) {
  const { height, width, fontScale } = useWindowDimensions();
  const addSymbol = useSentenceStore((s) => s.addSymbol);

  const lightBg = useMemo(() => toLightTint(category.color), [category.color]);

  const labelHeight = useMemo(() => Math.round(28 * fontScale), [fontScale]);

  const cardSize = useMemo(() => {
    const sentenceStripH = Math.round(height * 0.11);
    const tabBarH = Math.round(height * 0.08);
    const availableHeight = height - sentenceStripH - tabBarH;
    const rowHeight = (availableHeight - labelHeight * 3) / 3;
    const maxByHeight = Math.floor(rowHeight - CARD_GAP);
    const maxByWidth = Math.floor(width * 0.15);
    return Math.min(maxByHeight, maxByWidth, PixelRatio.roundToNearestPixel(width * 0.12));
  }, [height, width, labelHeight]);

  const handlePress = useCallback(
    (button: ButtonWithImage) => {
      if (button.action === "speak") {
        const sentenceSymbol: SentenceSymbol = {
          symbolId: button.symbolId ?? button.id,
          label: button.label,
          vocalization: button.vocalization ?? button.label,
          imagePath: button.imagePath,
        };
        addSymbol(sentenceSymbol);
        ttsService.speak(button.vocalization ?? button.label);
      }
    },
    [addSymbol]
  );

  return (
    <View style={{ marginBottom: 4 }}>
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          paddingHorizontal: ROW_PADDING_H,
          height: labelHeight,
        }}
        accessible
        accessibilityRole="header"
        accessibilityLabel={category.name}
      >
        <View
          style={{
            width: 6,
            height: 20,
            borderRadius: 3,
            backgroundColor: category.color,
            marginRight: 8,
          }}
        />
        <Text
          style={{
            fontSize: 14,
            fontWeight: "700",
            color: "#444",
          }}
        >
          {category.name}
        </Text>
      </View>

      <FlatList
        horizontal
        data={buttons}
        keyExtractor={(item) => item.id}
        showsHorizontalScrollIndicator={false}
        accessibilityLabel={`${category.name} symbols`}
        contentContainerStyle={{
          paddingHorizontal: ROW_PADDING_H,
          gap: CARD_GAP,
        }}
        renderItem={({ item }) => (
          <SymbolButton
            label={item.label}
            imagePath={item.imagePath}
            bgColor={lightBg}
            size={cardSize}
            onPress={() => handlePress(item)}
          />
        )}
      />
    </View>
  );
}
