import { GEMINI_API_KEY, GEMINI_API_URL } from "../config";
import type { DetectedFoodItem, FoodItem, Recipe } from "../types";

/**
 * 冷蔵庫の写真を Gemini Flash API に送信して食材を認識する
 */
export async function analyzeFridgePhoto(
  imageBase64: string,
  mimeType: string = "image/jpeg"
): Promise<DetectedFoodItem[]> {
  const response = await fetch(`${GEMINI_API_URL}?key=${GEMINI_API_KEY}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      contents: [
        {
          parts: [
            {
              text: `この冷蔵庫の写真に写っている食材をすべて特定してください。
以下のJSON配列のみを返してください。説明文は不要です。

[
  {
    "name": "食材名（日本語）",
    "quantity": 数量（数値）,
    "unit": "単位（個、本、g、ml、パックなど）",
    "category": "vegetable|fruit|meat|fish|dairy|seasoning|drink|other",
    "confidence": 0.0〜1.0の信頼度
  }
]`,
            },
            {
              inlineData: {
                mimeType,
                data: imageBase64,
              },
            },
          ],
        },
      ],
      generationConfig: {
        temperature: 0.1,
        maxOutputTokens: 2048,
      },
    }),
  });

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`Gemini API error: ${response.status} - ${error}`);
  }

  const data = await response.json();
  const text = data.candidates?.[0]?.content?.parts?.[0]?.text ?? "";

  // JSONブロックを抽出（```json ... ``` またはそのまま）
  const jsonMatch = text.match(/\[[\s\S]*\]/);
  if (!jsonMatch) {
    throw new Error("食材を認識できませんでした。もう一度撮影してください。");
  }

  return JSON.parse(jsonMatch[0]) as DetectedFoodItem[];
}

/**
 * 在庫リストからレシピを提案する
 */
export async function suggestRecipes(
  items: FoodItem[],
  preferences?: {
    cuisine?: string;
    maxCookingTime?: number;
    servings?: number;
  }
): Promise<Recipe[]> {
  const itemList = items
    .map((item) => `${item.name} ${item.quantity}${item.unit}`)
    .join("、");

  const prefText = preferences
    ? [
        preferences.cuisine && `ジャンル: ${preferences.cuisine}`,
        preferences.maxCookingTime &&
          `調理時間: ${preferences.maxCookingTime}分以内`,
        preferences.servings && `人数: ${preferences.servings}人分`,
      ]
        .filter(Boolean)
        .join("、")
    : "";

  const response = await fetch(`${GEMINI_API_URL}?key=${GEMINI_API_KEY}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      contents: [
        {
          parts: [
            {
              text: `以下の食材で作れるレシピを3つ提案してください。
${prefText ? `条件: ${prefText}` : ""}

在庫食材: ${itemList}

以下のJSON配列のみを返してください。説明文は不要です。

[
  {
    "title": "レシピ名",
    "description": "一行の説明",
    "cooking_time_minutes": 調理時間（数値）,
    "servings": 人数（数値）,
    "ingredients": [
      {"name": "食材名", "amount": "分量", "from_inventory": true/false}
    ],
    "steps": ["手順1", "手順2", "手順3"]
  }
]`,
            },
          ],
        },
      ],
      generationConfig: {
        temperature: 0.7,
        maxOutputTokens: 4096,
      },
    }),
  });

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`Gemini API error: ${response.status} - ${error}`);
  }

  const data = await response.json();
  const text = data.candidates?.[0]?.content?.parts?.[0]?.text ?? "";

  const jsonMatch = text.match(/\[[\s\S]*\]/);
  if (!jsonMatch) {
    throw new Error("レシピを生成できませんでした。もう一度お試しください。");
  }

  return JSON.parse(jsonMatch[0]) as Recipe[];
}
