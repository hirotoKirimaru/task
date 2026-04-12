import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  Alert,
  ActivityIndicator,
  FlatList,
  ScrollView,
} from "react-native";
import * as ImagePicker from "expo-image-picker";
import { Ionicons } from "@expo/vector-icons";
import { analyzeFridgePhoto } from "../services/gemini";
import { addFoodItems, addScanHistory } from "../services/supabase";
import type { DetectedFoodItem } from "../types";
import { CATEGORY_LABELS } from "../types";

export default function CameraScreen() {
  const [image, setImage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [detectedItems, setDetectedItems] = useState<DetectedFoodItem[]>([]);
  const [saved, setSaved] = useState(false);

  const pickImage = async (useCamera: boolean) => {
    const permissionResult = useCamera
      ? await ImagePicker.requestCameraPermissionsAsync()
      : await ImagePicker.requestMediaLibraryPermissionsAsync();

    if (!permissionResult.granted) {
      Alert.alert("権限エラー", "カメラまたはフォトライブラリへのアクセスを許可してください。");
      return;
    }

    const result = useCamera
      ? await ImagePicker.launchCameraAsync({
          quality: 0.7,
          base64: true,
        })
      : await ImagePicker.launchImageLibraryAsync({
          quality: 0.7,
          base64: true,
        });

    if (result.canceled) return;

    const asset = result.assets[0];
    setImage(asset.uri);
    setDetectedItems([]);
    setSaved(false);

    if (asset.base64) {
      analyzeImage(asset.base64);
    }
  };

  const analyzeImage = async (base64: string) => {
    setLoading(true);
    try {
      const items = await analyzeFridgePhoto(base64);
      setDetectedItems(items);
    } catch (error: any) {
      Alert.alert("解析エラー", error.message);
    } finally {
      setLoading(false);
    }
  };

  const saveToInventory = async () => {
    if (detectedItems.length === 0) return;
    try {
      const itemsToSave = detectedItems.map((item) => ({
        name: item.name,
        quantity: item.quantity,
        unit: item.unit,
        category: item.category,
        expiry_date: null,
      }));
      await addFoodItems(itemsToSave);
      await addScanHistory(detectedItems);
      setSaved(true);
      Alert.alert("保存完了", `${detectedItems.length}件の食材を在庫に追加しました。`);
    } catch (error: any) {
      Alert.alert("保存エラー", error.message);
    }
  };

  const renderDetectedItem = ({ item }: { item: DetectedFoodItem }) => (
    <View style={styles.itemRow}>
      <View style={styles.itemInfo}>
        <Text style={styles.itemName}>{item.name}</Text>
        <Text style={styles.itemDetail}>
          {item.quantity}
          {item.unit} / {CATEGORY_LABELS[item.category]}
        </Text>
      </View>
      <View style={styles.confidenceBadge}>
        <Text style={styles.confidenceText}>
          {Math.round(item.confidence * 100)}%
        </Text>
      </View>
    </View>
  );

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.title}>冷蔵庫をスキャン</Text>
      <Text style={styles.subtitle}>
        写真を撮るかライブラリから選んで食材を認識します
      </Text>

      <View style={styles.buttonRow}>
        <TouchableOpacity
          style={styles.captureButton}
          onPress={() => pickImage(true)}
        >
          <Ionicons name="camera" size={28} color="#fff" />
          <Text style={styles.captureButtonText}>撮影</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.captureButton, styles.libraryButton]}
          onPress={() => pickImage(false)}
        >
          <Ionicons name="images" size={28} color="#fff" />
          <Text style={styles.captureButtonText}>選択</Text>
        </TouchableOpacity>
      </View>

      {image && (
        <Image source={{ uri: image }} style={styles.preview} />
      )}

      {loading && (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#4CAF50" />
          <Text style={styles.loadingText}>食材を認識中...</Text>
        </View>
      )}

      {detectedItems.length > 0 && (
        <View style={styles.resultContainer}>
          <Text style={styles.resultTitle}>
            認識結果（{detectedItems.length}件）
          </Text>
          <FlatList
            data={detectedItems}
            keyExtractor={(_, index) => index.toString()}
            renderItem={renderDetectedItem}
            scrollEnabled={false}
          />
          <TouchableOpacity
            style={[styles.saveButton, saved && styles.savedButton]}
            onPress={saveToInventory}
            disabled={saved}
          >
            <Ionicons
              name={saved ? "checkmark-circle" : "add-circle"}
              size={22}
              color="#fff"
            />
            <Text style={styles.saveButtonText}>
              {saved ? "保存済み" : "在庫に追加"}
            </Text>
          </TouchableOpacity>
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f8f9fa" },
  content: { padding: 20, paddingBottom: 40 },
  title: { fontSize: 28, fontWeight: "bold", color: "#1a1a1a", marginTop: 10 },
  subtitle: { fontSize: 14, color: "#666", marginTop: 4, marginBottom: 20 },
  buttonRow: { flexDirection: "row", gap: 12, marginBottom: 20 },
  captureButton: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    backgroundColor: "#4CAF50",
    paddingVertical: 16,
    borderRadius: 12,
  },
  libraryButton: { backgroundColor: "#2196F3" },
  captureButtonText: { color: "#fff", fontSize: 18, fontWeight: "600" },
  preview: {
    width: "100%",
    height: 250,
    borderRadius: 12,
    marginBottom: 16,
  },
  loadingContainer: { alignItems: "center", paddingVertical: 30 },
  loadingText: { marginTop: 12, fontSize: 16, color: "#666" },
  resultContainer: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  resultTitle: { fontSize: 18, fontWeight: "bold", marginBottom: 12 },
  itemRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: "#f0f0f0",
  },
  itemInfo: { flex: 1 },
  itemName: { fontSize: 16, fontWeight: "600", color: "#333" },
  itemDetail: { fontSize: 13, color: "#888", marginTop: 2 },
  confidenceBadge: {
    backgroundColor: "#e8f5e9",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  confidenceText: { fontSize: 13, color: "#4CAF50", fontWeight: "600" },
  saveButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    backgroundColor: "#4CAF50",
    paddingVertical: 14,
    borderRadius: 10,
    marginTop: 16,
  },
  savedButton: { backgroundColor: "#9e9e9e" },
  saveButtonText: { color: "#fff", fontSize: 16, fontWeight: "600" },
});
