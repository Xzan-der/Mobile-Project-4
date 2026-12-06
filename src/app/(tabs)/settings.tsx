import { zodResolver } from "@hookform/resolvers/zod";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useEffect } from "react";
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

import { useTheme } from "../../context/ThemeContext";
import { SettingsForm, settingsSchema } from "../../schemas/settingsSchema";

const NOTIFICATIONS_KEY = "task-manager:notifications";

export default function SettingsScreen() {
  const { colors, theme, setTheme } = useTheme();

  const {
    control,
    handleSubmit,
    setValue,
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
    setValue("theme", theme);
  }, [theme, setValue]);

  useEffect(() => {
    async function loadNotifications() {
      try {
        const saved = await AsyncStorage.getItem(NOTIFICATIONS_KEY);
        setValue("notificationsEnabled", saved === "true");
      } catch (error) {
        setValue("notificationsEnabled", false);
      }
    }

    loadNotifications();
  }, [setValue]);

  const onSubmit = async (data: SettingsForm) => {
    try {
      await setTheme(data.theme);
      await AsyncStorage.setItem(
        NOTIFICATIONS_KEY,
        String(data.notificationsEnabled),
      );

      Alert.alert("Settings saved", "Your settings were saved on this device.");
    } catch (error) {
      Alert.alert("Error", "Could not save settings.");
    }
  };

  return (
    <ScrollView
      style={[styles.screen, { backgroundColor: colors.background }]}
      contentContainerStyle={styles.content}
    >
      <Text style={[styles.title, { color: colors.text }]}>Settings</Text>

      <Text style={[styles.label, { color: colors.text }]}>Theme</Text>

      <Controller
        control={control}
        name="theme"
        render={({ field: { onChange, value } }) => (
          <View style={styles.row}>
            {(["light", "dark"] as const).map((option) => (
              <Pressable
                key={option}
                onPress={() => onChange(option)}
                style={[
                  styles.choice,
                  { borderColor: colors.border, backgroundColor: colors.card },
                  value === option && { backgroundColor: colors.primary },
                ]}
              >
                <Text
                  style={[
                    styles.choiceText,
                    value === option && styles.choiceTextActive,
                  ]}
                >
                  {option === "light" ? "Light" : "Dark"}
                </Text>
              </Pressable>
            ))}
          </View>
        )}
      />

      {errors.theme ? (
        <Text style={styles.error}>{errors.theme.message}</Text>
      ) : null}

      <View style={styles.switchRow}>
        <Text style={[styles.label, { color: colors.text, marginBottom: 0 }]}>
          Notifications
        </Text>

        <Controller
          control={control}
          name="notificationsEnabled"
          render={({ field: { onChange, value } }) => (
            <Switch value={value} onValueChange={onChange} />
          )}
        />
      </View>

      {errors.notificationsEnabled ? (
        <Text style={styles.error}>{errors.notificationsEnabled.message}</Text>
      ) : null}

      <Pressable
        disabled={!isValid || isSubmitting}
        onPress={handleSubmit(onSubmit)}
        style={[
          styles.save,
          { backgroundColor: colors.primary },
          (!isValid || isSubmitting) && styles.saveDisabled,
        ]}
      >
        <Text style={styles.saveText}>
          {isSubmitting ? "Saving..." : "Save Settings"}
        </Text>
      </Pressable>

      <Pressable
        style={[styles.signOut, { borderColor: colors.danger }]}
        onPress={() =>
          Alert.alert(
            "Sign out",
            "Auth teammate will connect this to Supabase.",
          )
        }
      >
        <Text style={[styles.signOutText, { color: colors.danger }]}>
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
  },
  title: {
    fontSize: 28,
    fontWeight: "bold",
    marginBottom: 16,
  },
  label: {
    fontSize: 15,
    fontWeight: "600",
    marginBottom: 6,
  },
  row: {
    flexDirection: "row",
    gap: 8,
    marginBottom: 14,
  },
  choice: {
    flex: 1,
    borderWidth: 1,
    borderRadius: 10,
    paddingVertical: 12,
    alignItems: "center",
  },
  choiceText: {
    color: "#1F2430",
  },
  choiceTextActive: {
    color: "#FFFFFF",
    fontWeight: "600",
  },
  switchRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 14,
  },
  error: {
    color: "#B3261E",
    marginBottom: 14,
  },
  save: {
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: "center",
    marginTop: 6,
  },
  saveDisabled: {
    backgroundColor: "#C7C9D9",
  },
  saveText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "600",
  },
  signOut: {
    marginTop: 20,
    borderWidth: 1,
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: "center",
    backgroundColor: "#FFFFFF",
  },
  signOutText: {
    fontSize: 16,
    fontWeight: "600",
  },
});
