import React from "react";
import { NavigationContainer } from "@react-navigation/native";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { Ionicons } from "@expo/vector-icons";
import { StatusBar } from "expo-status-bar";

import CameraScreen from "./src/screens/CameraScreen";
import InventoryScreen from "./src/screens/InventoryScreen";
import RecipeScreen from "./src/screens/RecipeScreen";

const Tab = createBottomTabNavigator();

export default function App() {
  return (
    <NavigationContainer>
      <StatusBar style="dark" />
      <Tab.Navigator
        screenOptions={({ route }) => ({
          tabBarIcon: ({ color, size }) => {
            const icons: Record<string, keyof typeof Ionicons.glyphMap> = {
              スキャン: "camera",
              在庫: "list",
              レシピ: "restaurant",
            };
            return (
              <Ionicons
                name={icons[route.name] ?? "help"}
                size={size}
                color={color}
              />
            );
          },
          tabBarActiveTintColor: "#4CAF50",
          tabBarInactiveTintColor: "#999",
          headerShown: false,
          tabBarStyle: {
            paddingBottom: 6,
            paddingTop: 6,
            height: 60,
          },
          tabBarLabelStyle: {
            fontSize: 12,
            fontWeight: "600",
          },
        })}
      >
        <Tab.Screen name="スキャン" component={CameraScreen} />
        <Tab.Screen name="在庫" component={InventoryScreen} />
        <Tab.Screen name="レシピ" component={RecipeScreen} />
      </Tab.Navigator>
    </NavigationContainer>
  );
}
