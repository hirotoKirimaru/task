import React, { useState, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  ScrollView,
  Alert,
} from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import { Ionicons } from "@expo/vector-icons";
import { suggestRecipes } from "../services/gemini";
import { getFoodItems } from "../services/supabase";
import type { FoodItem, Recipe } from "../types";

export default function RecipeScreen() {
  const [items, setItems] = useState<FoodItem[]>([]);
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [loading, setLoading] = useState(false);
  const [expandedIndex, setExpandedIndex] = useState<number | null>(null);

  useFocusEffect(
    useCallback(() => {
      loadItems();
    }, [])
  );

  const loadItems = async () => {
    try {
      const data = await getFoodItems();
      setItems(data);
    } catch {
      // 在庫読み込み失敗は静かに無視
    }
  };

  const handleSuggest = async () => {
    if (items.length === 0) {
      Alert.alert("在庫なし", "先にカメラで冷蔵庫をスキャンして在庫を追加してください。");
      return;
    }

    setLoading(true);
    setRecipes([]);
    setExpandedIndex(null);
    try {
      const result = await suggestRecipes(items);
      setRecipes(result);
    } catch (error: any) {
      Alert.alert("エラー", error.message);
    } finally {
      setLoading(false);
    }
  };

  const toggleExpand = (index: number) => {
    setExpandedIndex(expandedIndex === index ? null : index);
  };

  const renderRecipe = (recipe: Recipe, index: number) => {
    const isExpanded = expandedIndex === index;

    return (
      <TouchableOpacity
        key={index}
        style={styles.recipeCard}
        onPress={() => toggleExpand(index)}
        activeOpacity={0.7}
      >
        <View style={styles.recipeHeader}>
          <View style={styles.recipeHeaderLeft}>
            <Text style={styles.recipeTitle}>{recipe.title}</Text>
            <Text style={styles.recipeDescription}>{recipe.description}</Text>
            <View style={styles.recipeMeta}>
              <View style={styles.metaItem}>
                <Ionicons name="time-outline" size={14} color="#888" />
                <Text style={styles.metaText}>
                  {recipe.cooking_time_minutes}分
                </Text>
              </View>
              <View style={styles.metaItem}>
                <Ionicons name="people-outline" size={14} color="#888" />
                <Text style={styles.metaText}>{recipe.servings}人前</Text>
              </View>
            </View>
          </View>
          <Ionicons
            name={isExpanded ? "chevron-up" : "chevron-down"}
            size={22}
            color="#999"
          />
        </View>

        {isExpanded && (
          <View style={styles.recipeDetail}>
            <Text style={styles.sectionLabel}>材料</Text>
            {recipe.ingredients.map((ing, i) => (
              <View key={i} style={styles.ingredientRow}>
                <Ionicons
                  name={ing.from_inventory ? "checkmark-circle" : "ellipse-outline"}
                  size={16}
                  color={ing.from_inventory ? "#4CAF50" : "#ccc"}
                />
                <Text style={styles.ingredientText}>
                  {ing.name} {ing.amount}
                </Text>
                {ing.from_inventory && (
                  <Text style={styles.inStockBadge}>在庫あり</Text>
                )}
              </View>
            ))}

            <Text style={[styles.sectionLabel, { marginTop: 16 }]}>手順</Text>
            {recipe.steps.map((step, i) => (
              <View key={i} style={styles.stepRow}>
                <View style={styles.stepNumber}>
                  <Text style={styles.stepNumberText}>{i + 1}</Text>
                </View>
                <Text style={styles.stepText}>{step}</Text>
              </View>
            ))}
          </View>
        )}
      </TouchableOpacity>
    );
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.title}>レシピ提案</Text>
      <Text style={styles.subtitle}>
        {items.length > 0
          ? `${items.length}件の在庫食材からレシピを提案します`
          : "在庫がありません"}
      </Text>

      <TouchableOpacity
        style={[styles.suggestButton, loading && styles.suggestButtonDisabled]}
        onPress={handleSuggest}
        disabled={loading}
      >
        {loading ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Ionicons name="restaurant" size={22} color="#fff" />
        )}
        <Text style={styles.suggestButtonText}>
          {loading ? "レシピを考え中..." : "レシピを提案してもらう"}
        </Text>
      </TouchableOpacity>

      {recipes.length > 0 && (
        <View style={styles.recipeList}>
          {recipes.map((recipe, index) => renderRecipe(recipe, index))}
        </View>
      )}

      {!loading && recipes.length === 0 && items.length > 0 && (
        <View style={styles.emptyContainer}>
          <Ionicons name="restaurant-outline" size={64} color="#ddd" />
          <Text style={styles.emptyText}>
            ボタンを押してレシピを提案してもらいましょう
          </Text>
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
  suggestButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    backgroundColor: "#FF9800",
    paddingVertical: 16,
    borderRadius: 12,
    marginBottom: 20,
  },
  suggestButtonDisabled: { opacity: 0.7 },
  suggestButtonText: { color: "#fff", fontSize: 18, fontWeight: "600" },
  recipeList: { gap: 12 },
  recipeCard: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
  },
  recipeHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
  },
  recipeHeaderLeft: { flex: 1, marginRight: 8 },
  recipeTitle: { fontSize: 18, fontWeight: "bold", color: "#333" },
  recipeDescription: { fontSize: 13, color: "#888", marginTop: 4 },
  recipeMeta: { flexDirection: "row", gap: 16, marginTop: 8 },
  metaItem: { flexDirection: "row", alignItems: "center", gap: 4 },
  metaText: { fontSize: 13, color: "#888" },
  recipeDetail: {
    marginTop: 16,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: "#f0f0f0",
  },
  sectionLabel: {
    fontSize: 14,
    fontWeight: "700",
    color: "#4CAF50",
    marginBottom: 8,
  },
  ingredientRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingVertical: 4,
  },
  ingredientText: { fontSize: 15, color: "#444", flex: 1 },
  inStockBadge: {
    fontSize: 11,
    color: "#4CAF50",
    backgroundColor: "#e8f5e9",
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 8,
  },
  stepRow: { flexDirection: "row", gap: 10, marginBottom: 10 },
  stepNumber: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: "#FF9800",
    justifyContent: "center",
    alignItems: "center",
  },
  stepNumberText: { color: "#fff", fontSize: 13, fontWeight: "bold" },
  stepText: { flex: 1, fontSize: 15, color: "#444", lineHeight: 22 },
  emptyContainer: { alignItems: "center", paddingVertical: 60 },
  emptyText: { fontSize: 15, color: "#ccc", marginTop: 12, textAlign: "center" },
});
