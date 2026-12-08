import { zodResolver } from "@hookform/resolvers/zod";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useEffect, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import {
  Alert,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  View,
} from "react-native";

import { useAuth } from "../../context/AuthContext";
import { useTheme } from "../../context/ThemeContext";
import { settingsSchema, type SettingsForm } from "../../schemas/settingsSchema";

const NOTIFICATIONS_KEY = "task-manager:notifications";

export default function SettingsScreen() {
  const { session, signOut } = useAuth();
  const { theme, setTheme, colors } = useTheme();
  const [preferencesLoaded, setPreferencesLoaded] = useState(false);
  const [status, setStatus] = useState("");

  const {
    control,
    handleSubmit,
    resetField,
    formState: { errors, isSubmitting },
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

    async function loadNotificationPreference() {
      try {
        const saved = await AsyncStorage.getItem(NOTIFICATIONS_KEY);
        if (active) {
          resetField("notificationsEnabled", {
            defaultValue: saved === "true",
          });
        }
      } catch {
        if (active) {
          setStatus("Could not load the saved notification preference.");
        }
      } finally {
        if (active) {
          setPreferencesLoaded(true);
        }
      }
    }

    void loadNotificationPreference();

    return () => {
      active = false;
    };
  }, [resetField]);

  const onSubmit = async (data: SettingsForm) => {
    setStatus("");

    try {
      await AsyncStorage.setItem(
        NOTIFICATIONS_KEY,
        String(data.notificationsEnabled)
      );
      setStatus("Settings saved.");
    } catch {
      setStatus("Could not save the notification preference. Please try again.");
    }
  };

  const performSignOut = async () => {
    try {
      await signOut();
    } catch {
      setStatus("Could not sign out. Please try again.");
    }
  };

  const handleSignOut = () => {
    if (Platform.OS === "web") {
      if (window.confirm("Are you sure you want to sign out?")) {
        void performSignOut();
      }
      return;
    }

    Alert.alert("Sign Out", "Are you sure you want to sign out?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Sign Out",
        style: "destructive",
        onPress: () => {
          void performSignOut();
        },
      },
    ]);
  };

  const isSaveDisabled = !preferencesLoaded || isSubmitting;
  const cardColors = {
    backgroundColor: colors.card,
    borderColor: colors.border,
  };

  return (
    <ScrollView
      style={[styles.screen, { backgroundColor: colors.background }]}
      contentContainerStyle={styles.content}
    >
      <Text style={[styles.title, { color: colors.text }]}>Settings</Text>

      <View style={[styles.card, cardColors]}>
        <Text style={[styles.sectionTitle, { color: colors.text }]}>
          Account
        </Text>
        <Text style={[styles.email, { color: colors.textSecondary }]}>
          {session?.user.email ?? "—"}
        </Text>
      </View>

      <View style={[styles.card, cardColors]}>
        <Text style={[styles.sectionTitle, { color: colors.text }]}>
          Appearance
        </Text>

        <Controller
          control={control}
          name="theme"
          render={({ field: { onChange } }) => (
            <View style={styles.themeRow}>
              {(["light", "dark"] as const).map((option) => {
                const isSelected = theme === option;

                return (
                  <Pressable
                    key={option}
                    accessibilityRole="button"
                    accessibilityState={{ selected: isSelected }}
                    onPress={() => {
                      setStatus("");
                      onChange(option);
                      void setTheme(option);
                    }}
                    style={[
                      styles.themeChip,
                      {
                        backgroundColor: isSelected
                          ? colors.primary
                          : colors.background,
                        borderColor: colors.border,
                      },
                    ]}
                  >
                    <Text
                      style={{
                        color: isSelected ? colors.primaryText : colors.text,
                        fontWeight: "600",
                      }}
                    >
                      {option === "light" ? "Light" : "Dark"}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          )}
        />

        {errors.theme ? (
          <Text style={[styles.error, { color: colors.danger }]}>
            {errors.theme.message}
          </Text>
        ) : null}
      </View>

      <View style={[styles.card, cardColors]}>
        <View style={styles.switchRow}>
          <Text style={[styles.switchLabel, { color: colors.text }]}>
            Notification preference
          </Text>

          <Controller
            control={control}
            name="notificationsEnabled"
            render={({ field: { onChange, value } }) => (
              <Switch
                accessibilityLabel="Notification preference"
                disabled={isSaveDisabled}
                value={value}
                onValueChange={(enabled) => {
                  setStatus("");
                  onChange(enabled);
                }}
              />
            )}
          />
        </View>

        {errors.notificationsEnabled ? (
          <Text style={[styles.error, { color: colors.danger }]}>
            {errors.notificationsEnabled.message}
          </Text>
        ) : null}
      </View>

      <Pressable
        accessibilityRole="button"
        disabled={isSaveDisabled}
        onPress={() => {
          void handleSubmit(onSubmit)();
        }}
        style={({ pressed }) => [
          styles.button,
          styles.saveButton,
          {
            backgroundColor: isSaveDisabled ? colors.disabled : colors.primary,
            opacity: pressed ? 0.85 : 1,
          },
        ]}
      >
        <Text style={[styles.buttonText, { color: colors.primaryText }]}>
          {isSubmitting ? "Saving..." : "Save Settings"}
        </Text>
      </Pressable>

      {status ? (
        <Text
          accessibilityLiveRegion="polite"
          style={[styles.status, { color: colors.text }]}
        >
          {status}
        </Text>
      ) : null}

      <Pressable
        accessibilityRole="button"
        onPress={handleSignOut}
        style={({ pressed }) => [
          styles.button,
          styles.signOutButton,
          { borderColor: colors.danger, opacity: pressed ? 0.7 : 1 },
        ]}
      >
        <Text style={[styles.buttonText, { color: colors.danger }]}>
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
    alignItems: "center",
    justifyContent: "space-between",
  },
  switchLabel: {
    fontSize: 15,
    fontWeight: "600",
  },
  error: {
    marginTop: 8,
  },
  button: {
    height: 52,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
  },
  saveButton: {
    marginTop: 6,
  },
  signOutButton: {
    marginTop: 12,
    borderWidth: 1.5,
  },
  buttonText: {
    fontSize: 16,
    fontWeight: "600",
  },
  status: {
    marginTop: 10,
  },
});