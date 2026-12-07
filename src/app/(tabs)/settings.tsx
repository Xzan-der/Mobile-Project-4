import { zodResolver } from "@hookform/resolvers/zod";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useEffect, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  View,
} from "react-native";

import { useAuth } from "../../context/AuthContext";
import { useTheme } from "../../context/ThemeContext";
import { SettingsForm, settingsSchema } from "../../schemas/settingsSchema";

const NOTIFICATIONS_KEY = "task-manager:notifications";

export default function SettingsScreen() {
  const { session, signOut } = useAuth();
  const { theme, setTheme, colors } = useTheme();
  const [preferencesLoaded, setPreferencesLoaded] = useState(false);

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors, isValid, isSubmitting },
  } = useForm<SettingsForm>({
    resolver: zodResolver(settingsSchema),
    mode: "onChange",
    defaultValues: {
      theme,
      notificationsEnabled: false,
    },
  });

  useEffect(() => {
    let active = true;

    AsyncStorage.getItem(NOTIFICATIONS_KEY)
      .then((saved) => {
        if (active) {
          reset({ theme, notificationsEnabled: saved === "true" });
        }
      })
      .catch(() => {
        if (active) {
          Alert.alert("Could not load saved preferences");
        }
      })
      .finally(() => {
        if (active) {
          setPreferencesLoaded(true);
        }
      });

    return () => {
      active = false;
    };
  }, [reset, theme]);

  const onSubmit = async (data: SettingsForm) => {
    try {
      await AsyncStorage.setItem(
        NOTIFICATIONS_KEY,
        String(data.notificationsEnabled)
      );
      await setTheme(data.theme);
      Alert.alert(
        "Settings saved",
        "Your settings were saved on this device."
      );
    } catch {
      Alert.alert("Could not save settings", "Please try again.");
    }
  };

  const handleSignOut = () => {
    Alert.alert("Sign Out", "Are you sure you want to sign out?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Sign Out",
        style: "destructive",
        onPress: async () => {
          await signOut();
          // Stack.Protected will switch to sign-in automatically
        },
      },
    ]);
  };

  const isSaveDisabled = !preferencesLoaded || !isValid || isSubmitting;

  return (
    <ScrollView
      style={[styles.screen, { backgroundColor: colors.background }]}
      contentContainerStyle={styles.content}
    >
      <Text style={[styles.title, { color: colors.text }]}>Settings</Text>

      <View
        style={[
          styles.card,
          { backgroundColor: colors.card, borderColor: colors.border },
        ]}
      >
        <Text style={[styles.sectionTitle, { color: colors.text }]}>
          Account
        </Text>
        <Text
          style={[
            styles.email,
            { color: colors.textSecondary ?? colors.text },
          ]}
        >
          {session?.user.email ?? "—"}
        </Text>
      </View>

      <View
        style={[
          styles.card,
          { backgroundColor: colors.card, borderColor: colors.border },
        ]}
      >
        <Text style={[styles.sectionTitle, { color: colors.text }]}>
          Appearance
        </Text>
        <Controller
          control={control}
          name="theme"
          render={({ field: { onChange, value } }) => (
            <View style={styles.themeRow}>
              {(["light", "dark"] as const).map((option) => (
                <Pressable
                  key={option}
                  onPress={() => onChange(option)}
                  style={[
                    styles.themeChip,
                    {
                      backgroundColor:
                        value === option ? colors.primary : colors.background,
                      borderColor: colors.border,
                    },
                  ]}
                >
                  <Text
                    style={{
                      color:
                        value === option
                          ? (colors.primaryText ?? "#FFFFFF")
                          : colors.text,
                      fontWeight: "600",
                    }}
                  >
                    {option === "light" ? "Light" : "Dark"}
                  </Text>
                </Pressable>
              ))}
            </View>
          )}
        />
        {errors.theme ? (
          <Text style={[styles.error, { color: colors.danger ?? "#B3261E" }]}>
            {errors.theme.message}
          </Text>
        ) : null}
      </View>

      <View
        style={[
          styles.card,
          { backgroundColor: colors.card, borderColor: colors.border },
        ]}
      >
        <View style={styles.switchRow}>
          <Text
            style={[styles.sectionTitle, { color: colors.text, marginBottom: 0 }]}
          >
            Notification preference
          </Text>
          <Controller
            control={control}
            name="notificationsEnabled"
            render={({ field: { onChange, value } }) => (
              <Switch
                accessibilityLabel="Notification preference"
                disabled={!preferencesLoaded || isSubmitting}
                value={value}
                onValueChange={onChange}
              />
            )}
          />
        </View>
        {errors.notificationsEnabled ? (
          <Text style={[styles.error, { color: colors.danger ?? "#B3261E" }]}>
            {errors.notificationsEnabled.message}
          </Text>
        ) : null}
      </View>

      <Pressable
        disabled={isSaveDisabled}
        onPress={handleSubmit(onSubmit)}
        style={({ pressed }) => [
          styles.saveButton,
          { backgroundColor: colors.primary },
          isSaveDisabled && {
            backgroundColor: colors.disabled ?? "#C7C9D9",
          },
          pressed && !isSaveDisabled && { opacity: 0.85 },
        ]}
      >
        <Text
          style={[
            styles.saveText,
            { color: colors.primaryText ?? "#FFFFFF" },
          ]}
        >
          {isSubmitting ? "Saving..." : "Save Settings"}
        </Text>
      </Pressable>

      <Pressable
        style={({ pressed }) => [
          styles.signOutButton,
          {
            borderColor: colors.danger ?? "#B3261E",
            opacity: pressed ? 0.7 : 1,
          },
        ]}
        onPress={handleSignOut}
      >
        <Text
          style={[
            styles.signOutText,
            { color: colors.danger ?? "#B3261E" },
          ]}
        >
          Sign Out
        </Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  content: {
    padding: 20,
    paddingBottom: 40,
  },
  title: {
    fontSize: 28,
    fontWeight: "bold",
    marginBottom: 16,
  },
  card: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 16,
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: "600",
    marginBottom: 10,
  },
  email: {
    fontSize: 16,
  },
  themeRow: {
    flexDirection: "row",
    gap: 12,
  },
  themeChip: {
    flex: 1,
    height: 44,
    borderRadius: 10,
    borderWidth: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  switchRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  error: {
    marginTop: 8,
  },
  saveButton: {
    marginTop: 6,
    height: 52,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
  },
  saveText: {
    fontSize: 16,
    fontWeight: "600",
  },
  signOutButton: {
    marginTop: 12,
    height: 52,
    borderRadius: 12,
    borderWidth: 1.5,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "transparent",
  },
  signOutText: {
    fontSize: 16,
    fontWeight: "600",
  },
});
