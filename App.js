import React, { useState, useEffect } from "react";
import { View, ActivityIndicator } from "react-native";
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { SafeAreaProvider } from "react-native-safe-area-context";
import {
  useFonts,
  Tajawal_300Light,
  Tajawal_400Regular,
  Tajawal_500Medium,
  Tajawal_700Bold,
  Tajawal_800ExtraBold,
  Tajawal_900Black,
} from "@expo-google-fonts/tajawal";

import { colors } from "./src/theme/colors";
import { getStoredUser } from "./src/services/authService";

import LoginScreen      from "./src/screens/LoginScreen";
import RegisterScreen   from "./src/screens/RegisterScreen";
import HomeScreen       from "./src/screens/HomeScreen";
import PredictionScreen from "./src/screens/PredictionScreen";
import LeaderboardScreen from "./src/screens/LeaderboardScreen";
import ProfileScreen    from "./src/screens/ProfileScreen";

const Stack = createNativeStackNavigator();

export default function App() {
  const [fontsLoaded] = useFonts({
    Tajawal_300Light,
    Tajawal_400Regular,
    Tajawal_500Medium,
    Tajawal_700Bold,
    Tajawal_800ExtraBold,
    Tajawal_900Black,
  });

  const [initialRoute, setInitialRoute] = useState(null);
  const [initialParams, setInitialParams] = useState({});

  useEffect(() => {
    (async () => {
      const user = await getStoredUser();
      if (user) {
        setInitialRoute("Main");
        setInitialParams({ user });
      } else {
        setInitialRoute("Login");
      }
    })();
  }, []);

  if (!fontsLoaded || !initialRoute) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.background, justifyContent: "center", alignItems: "center" }}>
        <ActivityIndicator color={colors.primary} size="large" />
      </View>
    );
  }

  return (
    <SafeAreaProvider>
      <NavigationContainer>
        <Stack.Navigator
          initialRouteName={initialRoute}
          screenOptions={{
            headerShown:       false,
            contentStyle:      { backgroundColor: colors.background },
            animation:         "slide_from_right",
          }}
        >
          <Stack.Screen name="Login"      component={LoginScreen} />
          <Stack.Screen name="Register"   component={RegisterScreen} />
          <Stack.Screen
            name="Main"
            component={MainTabs}
            initialParams={initialParams}
          />
          <Stack.Screen name="Prediction" component={PredictionScreen} />
        </Stack.Navigator>
      </NavigationContainer>
    </SafeAreaProvider>
  );
}

// ── Bottom Tab Navigation (بسيطة بدون مكتبة خارجية) ──
import { createNativeStackNavigator as createBottomStack } from "@react-navigation/native-stack";
import { TouchableOpacity, Text, StyleSheet } from "react-native";
import { fonts, spacing, radius } from "./src/theme/colors";

function MainTabs({ route }) {
  const user = route.params?.user;
  const [active, setActive] = useState("Home");

  const screens = {
    Home:        <HomeScreen        navigation={{ navigate: (s, p) => { setActive(s); } }} route={{ params: { user } }} />,
    Leaderboard: <LeaderboardScreen navigation={{}} route={{ params: { user } }} />,
    Profile:     <ProfileScreen     navigation={{ replace: () => {} }} route={{ params: { user } }} />,
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <View style={{ flex: 1 }}>{screens[active]}</View>
      <View style={tabStyles.bar}>
        {[
          { key: "Home",        label: "المباريات", icon: "⚽" },
          { key: "Leaderboard", label: "المتصدرون", icon: "🏆" },
          { key: "Profile",     label: "حسابي",     icon: "👤" },
        ].map(tab => (
          <TouchableOpacity
            key={tab.key}
            style={tabStyles.tab}
            onPress={() => setActive(tab.key)}
          >
            <Text style={[tabStyles.icon, active === tab.key && { opacity: 1 }, active !== tab.key && { opacity: 0.4 }]}>
              {tab.icon}
            </Text>
            <Text style={[tabStyles.label, { color: active === tab.key ? colors.primary : colors.mutedForeground }]}>
              {tab.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
}

const tabStyles = StyleSheet.create({
  bar: {
    flexDirection:   "row",
    backgroundColor: colors.card,
    borderTopWidth:  1,
    borderTopColor:  colors.border,
    paddingBottom:   20,
    paddingTop:      10,
  },
  tab:   { flex: 1, alignItems: "center", gap: 2 },
  icon:  { fontSize: 22 },
  label: { fontFamily: fonts.medium, fontSize: 11 },
});
