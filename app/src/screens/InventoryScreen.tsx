import React, { useState, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  RefreshControl,
} from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import { Ionicons } from "@expo/vector-icons";
import { getFoodItems, deleteFoodItem, updateFoodItem } from "../services/supabase";
import type { FoodItem, FoodCategory } from "../types";
import { CATEGORY_LABELS } from "../types";

const CATEGORY_ICONS: Record<FoodCategory, string> = {
  vegetable: "leaf",
  fruit: "nutrition",
  meat: "flame",
  fish: "fish",
  dairy: "water",
  seasoning: "flask",
  drink: "beer",
  other: "cube",
};

export default function InventoryScreen() {
  const [items, setItems] = useState<FoodItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadItems = useCallback(async () => {
    try {
      const data = await getFoodItems();
      setItems(data);
    } catch (error: any) {
      Alert.alert("読み込みエラー", error.message);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadItems();
    }, [loadItems])
  );

  const handleDelete = (item: FoodItem) => {
    Alert.alert("削除確認", `「${item.name}」を在庫から削除しますか？`, [
      { text: "キャンセル", style: "cancel" },
      {
        text: "削除",
        style: "destructive",
        onPress: async () => {
          try {
            await deleteFoodItem(item.id);
            setItems((prev) => prev.filter((i) => i.id !== item.id));
          } catch (error: any) {
            Alert.alert("削除エラー", error.message);
          }
        },
      },
    ]);
  };

  const handleQuantityChange = async (item: FoodItem, delta: number) => {
    const newQuantity = Math.max(0, item.quantity + delta);
    if (newQuantity === 0) {
      handleDelete(item);
      return;
    }
    try {
      await updateFoodItem(item.id, { quantity: newQuantity });
      setItems((prev) =>
        prev.map((i) =>
          i.id === item.id ? { ...i, quantity: newQuantity } : i
        )
      );
    } catch (error: any) {
      Alert.alert("更新エラー", error.message);
    }
  };

  const groupedItems = items.reduce<Record<string, FoodItem[]>>((acc, item) => {
    const label = CATEGORY_LABELS[item.category] ?? "その他";
    if (!acc[label]) acc[label] = [];
    acc[label].push(item);
    return acc;
  }, {});

  const renderItem = ({ item }: { item: FoodItem }) => (
    <View style={styles.itemCard}>
      <View style={styles.itemLeft}>
        <Ionicons
          name={(CATEGORY_ICONS[item.category] ?? "cube") as any}
          size={24}
          color="#4CAF50"
        />
        <View style={styles.itemText}>
          <Text style={styles.itemName}>{item.name}</Text>
          <Text style={styles.itemMeta}>
            {item.expiry_date
              ? `期限: ${item.expiry_date}`
              : "期限未設定"}
          </Text>
        </View>
      </View>
      <View style={styles.quantityControl}>
        <TouchableOpacity
          style={styles.quantityButton}
          onPress={() => handleQuantityChange(item, -1)}
        >
          <Ionicons name="remove" size={18} color="#666" />
        </TouchableOpacity>
        <Text style={styles.quantityText}>
          {item.quantity}
          {item.unit}
        </Text>
        <TouchableOpacity
          style={styles.quantityButton}
          onPress={() => handleQuantityChange(item, 1)}
        >
          <Ionicons name="add" size={18} color="#666" />
        </TouchableOpacity>
      </View>
    </View>
  );

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#4CAF50" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>在庫一覧</Text>
      <Text style={styles.subtitle}>
        {items.length > 0
          ? `${items.length}件の食材を管理中`
          : "食材がありません。カメラで冷蔵庫をスキャンしてください。"}
      </Text>

      <FlatList
        data={Object.entries(groupedItems)}
        keyExtractor={([label]) => label}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => {
              setRefreshing(true);
              loadItems();
            }}
          />
        }
        renderItem={({ item: [label, categoryItems] }) => (
          <View style={styles.categorySection}>
            <Text style={styles.categoryLabel}>{label}</Text>
            {categoryItems.map((foodItem) => (
              <View key={foodItem.id}>
                {renderItem({ item: foodItem })}
              </View>
            ))}
          </View>
        )}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Ionicons name="basket-outline" size={64} color="#ccc" />
            <Text style={styles.emptyText}>在庫が空です</Text>
          </View>
        }
        contentContainerStyle={styles.listContent}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f8f9fa" },
  centered: { flex: 1, justifyContent: "center", alignItems: "center" },
  title: {
    fontSize: 28,
    fontWeight: "bold",
    color: "#1a1a1a",
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  subtitle: {
    fontSize: 14,
    color: "#666",
    paddingHorizontal: 20,
    paddingTop: 4,
    paddingBottom: 12,
  },
  listContent: { paddingHorizontal: 20, paddingBottom: 20 },
  categorySection: { marginBottom: 16 },
  categoryLabel: {
    fontSize: 14,
    fontWeight: "700",
    color: "#4CAF50",
    textTransform: "uppercase",
    letterSpacing: 1,
    marginBottom: 8,
  },
  itemCard: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: "#fff",
    padding: 14,
    borderRadius: 10,
    marginBottom: 8,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  itemLeft: { flexDirection: "row", alignItems: "center", gap: 12, flex: 1 },
  itemText: { flex: 1 },
  itemName: { fontSize: 16, fontWeight: "600", color: "#333" },
  itemMeta: { fontSize: 12, color: "#999", marginTop: 2 },
  quantityControl: { flexDirection: "row", alignItems: "center", gap: 8 },
  quantityButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: "#f0f0f0",
    justifyContent: "center",
    alignItems: "center",
  },
  quantityText: { fontSize: 15, fontWeight: "600", minWidth: 40, textAlign: "center" },
  emptyContainer: { alignItems: "center", paddingVertical: 60 },
  emptyText: { fontSize: 16, color: "#ccc", marginTop: 12 },
});
