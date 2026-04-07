import { FlatList, Pressable, Text, View, useWindowDimensions } from "react-native";
import { Image } from "expo-image";
import { Ionicons } from "@expo/vector-icons";
import { useSentenceStore } from "@/shared/hooks/useSentenceStore";
import { useTTS } from "@/features/tts/hooks/useTTS";

export function SentenceStrip() {
  const symbols = useSentenceStore((s) => s.symbols);
  const removeLastSymbol = useSentenceStore((s) => s.removeLastSymbol);
  const clear = useSentenceStore((s) => s.clear);
  const { speakSentence } = useTTS();
  const { height, width } = useWindowDimensions();

  const stripHeight = Math.round(Math.max(60, height * 0.11));
  const symbolCardW = Math.round(Math.max(48, width * 0.055));
  const symbolCardH = Math.round(stripHeight - 12);
  const symbolImgSize = Math.round(symbolCardH * 0.58);
  const actionBtnSize = Math.round(Math.max(40, stripHeight * 0.65));
  const iconSize = Math.round(actionBtnSize * 0.5);

  return (
    <View
      style={{
        flexDirection: "row",
        height: stripHeight,
        backgroundColor: "#FAFAFA",
        borderBottomWidth: 1,
        borderBottomColor: "#E0E0E0",
        alignItems: "center",
        paddingHorizontal: 8,
      }}
    >
      <FlatList
        horizontal
        data={symbols}
        keyExtractor={(_, index) => `sentence-${index}`}
        showsHorizontalScrollIndicator={false}
        style={{ flex: 1 }}
        contentContainerStyle={{ alignItems: "center", gap: 6 }}
        renderItem={({ item }) => (
          <View
            style={{
              alignItems: "center",
              width: symbolCardW,
              height: symbolCardH,
              justifyContent: "center",
              backgroundColor: "#FFF",
              borderRadius: 8,
              borderWidth: 1,
              borderColor: "#E0E0E0",
              padding: 2,
            }}
            accessible
            accessibilityLabel={item.label}
            accessibilityRole="image"
          >
            {item.imagePath ? (
              <Image
                source={{ uri: item.imagePath }}
                style={{ width: symbolImgSize, height: symbolImgSize }}
                contentFit="contain"
              />
            ) : (
              <View
                style={{
                  width: symbolImgSize,
                  height: symbolImgSize,
                  backgroundColor: "#EEE",
                  borderRadius: 6,
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <Text style={{ fontSize: symbolImgSize * 0.38, color: "#999" }}>?</Text>
              </View>
            )}
            <Text
              numberOfLines={1}
              style={{ fontSize: 9, color: "#666", marginTop: 1 }}
            >
              {item.label}
            </Text>
          </View>
        )}
        ListEmptyComponent={
          <Text
            style={{ color: "#BBB", fontSize: 16, paddingLeft: 8 }}
            accessibilityLabel="Sentence strip is empty. Tap symbols to build a sentence."
          >
            Tap symbols to build a sentence...
          </Text>
        }
      />

      <View style={{ flexDirection: "row", gap: 8, marginLeft: 8 }}>
        <ActionButton
          icon="volume-high"
          color="#4CAF50"
          onPress={speakSentence}
          label="Speak sentence"
          disabled={symbols.length === 0}
          size={actionBtnSize}
          iconSize={iconSize}
        />
        <ActionButton
          icon="backspace"
          color="#FF9800"
          onPress={removeLastSymbol}
          label="Delete last"
          disabled={symbols.length === 0}
          size={actionBtnSize}
          iconSize={iconSize}
        />
        <ActionButton
          icon="trash"
          color="#F44336"
          onPress={clear}
          label="Clear all"
          disabled={symbols.length === 0}
          size={actionBtnSize}
          iconSize={iconSize}
        />
      </View>
    </View>
  );
}

function ActionButton({
  icon,
  color,
  onPress,
  label,
  disabled,
  size,
  iconSize,
}: {
  icon: string;
  color: string;
  onPress: () => void;
  label: string;
  disabled: boolean;
  size: number;
  iconSize: number;
}) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      style={{
        width: size,
        height: size,
        borderRadius: size / 2,
        backgroundColor: disabled ? "#E0E0E0" : color,
        alignItems: "center",
        justifyContent: "center",
      }}
      accessibilityLabel={label}
      accessibilityRole="button"
    >
      <Ionicons name={icon as any} size={iconSize} color="#FFF" />
    </Pressable>
  );
}
