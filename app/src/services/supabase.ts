import { createClient } from "@supabase/supabase-js";
import { SUPABASE_URL, SUPABASE_ANON_KEY } from "../config";
import type { FoodItem, DetectedFoodItem } from "../types";

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// ── 食材在庫 CRUD ─────────────────────────────────────────────

export async function getFoodItems(): Promise<FoodItem[]> {
  const { data, error } = await supabase
    .from("food_items")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) throw error;
  return data ?? [];
}

export async function addFoodItems(
  items: Omit<FoodItem, "id" | "user_id" | "created_at" | "updated_at">[]
): Promise<FoodItem[]> {
  const { data, error } = await supabase
    .from("food_items")
    .insert(items)
    .select();

  if (error) throw error;
  return data ?? [];
}

export async function updateFoodItem(
  id: string,
  updates: Partial<Pick<FoodItem, "name" | "quantity" | "unit" | "category" | "expiry_date">>
): Promise<void> {
  const { error } = await supabase
    .from("food_items")
    .update({ ...updates, updated_at: new Date().toISOString() })
    .eq("id", id);

  if (error) throw error;
}

export async function deleteFoodItem(id: string): Promise<void> {
  const { error } = await supabase.from("food_items").delete().eq("id", id);

  if (error) throw error;
}

// ── スキャン履歴 ──────────────────────────────────────────────

export async function addScanHistory(
  detectedItems: DetectedFoodItem[],
  imageUrl?: string
): Promise<void> {
  const { error } = await supabase.from("scan_history").insert({
    detected_items: detectedItems,
    image_url: imageUrl,
  });

  if (error) throw error;
}
