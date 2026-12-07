import { zodResolver } from "@hookform/resolvers/zod";
import * as ImagePicker from "expo-image-picker";
import { router } from "expo-router";
import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import {
  ActivityIndicator,
  Alert,
  Image,
  Linking,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  View,
} from "react-native";

import { FormField } from "../../components/FormField";
import { useTheme } from "../../context/ThemeContext";
import { supabase } from "../../lib/supabase";
import { TaskForm, taskSchema } from "../../schemas/taskSchema";

export default function AddTaskScreen() {
  const { colors } = useTheme();

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors, isValid, isSubmitting },
  } = useForm<TaskForm>({
    resolver: zodResolver(taskSchema),
    mode: "onChange",
    defaultValues: {
      title: "",
      description: "",
      dueDate: "",
      priority: "Medium",
      reminderEnabled: false,
    },
  });

  const [photoUri, setPhotoUri] = useState<string | null>(null);
  const [cameraDenied, setCameraDenied] = useState(false);

  const requestAndTakePhoto = async () => {
    const { status, canAskAgain } =
      await ImagePicker.requestCameraPermissionsAsync();

    if (status !== "granted") {
      setCameraDenied(true);
      if (!canAskAgain) {
        Alert.alert(
          "Camera Access Off",
          "Camera permission is permanently denied. You can still save the task without a photo, or open Settings to enable it.",
          [
            { text: "Cancel", style: "cancel" },
            {
              text: "Open Settings",
              onPress: () => Linking.openSettings(),
            },
          ]
        );
      } else {
        Alert.alert(
          "Camera Access Off",
          "You can still save your task without a photo."
        );
      }
      return;
    }

    setCameraDenied(false);

    const result = await ImagePicker.launchCameraAsync({
      mediaTypes: ["images"],
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.7,
    });

    if (!result.canceled && result.assets[0]) {
      setPhotoUri(result.assets[0].uri);
    }
  };

  const removePhoto = () => {
    setPhotoUri(null);
  };

  const onSubmit = async ({
    title,
    description,
    priority,
    dueDate,
    reminderEnabled,
  }: TaskForm) => {
    try {
      const { error } = await supabase.from("tasks").insert({
        title: title.trim(),
        description: description?.trim() ?? "",
        priority,
        due_date: dueDate || null,
        reminder_enabled: reminderEnabled,
      });
      if (error) throw error;
    } catch {
      Alert.alert(
        "Could not save task",
        "Check your connection and sign-in, then try again."
      );
      return;
    }

    Alert.alert(
      "Saved",
      photoUri ? "Task saved. The photo preview was not uploaded." : "Task saved.",
      [
        {
          text: "OK",
          onPress: () => {
            reset();
            setPhotoUri(null);
            setCameraDenied(false);
            router.replace("/(tabs)");
          },
        },
      ]
    );
  };

  const isDisabled = !isValid || isSubmitting;

  return (
    <ScrollView
      style={[styles.screen, { backgroundColor: colors.background }]}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
    >
      <Text style={[styles.title, { color: colors.text }]}>Add Task</Text>

      <FormField
        control={control}
        name="title"
        label="Title *"
        placeholder="e.g. Complete Programming Assignment"
      />

      <FormField
        control={control}
        name="description"
        label="Description (optional)"
        placeholder="Optional notes or instructions"
        multiline
      />

      <FormField
        control={control}
        name="dueDate"
        label="Due date (optional)"
        placeholder="YYYY-MM-DD"
      />

      <Text style={[styles.label, { color: colors.text }]}>Priority</Text>

      <Controller
        control={control}
        name="priority"
        render={({ field: { onChange, value } }) => (
          <View style={styles.row}>
            {(["Low", "Medium", "High"] as const).map((option) => (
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
                    { color: colors.text },
                    value === option && {
                      color: colors.primaryText ?? "#FFFFFF",
                      fontWeight: "600",
                    },
                  ]}
                >
                  {option}
                </Text>
              </Pressable>
            ))}
          </View>
        )}
      />

      {errors.priority ? (
        <Text style={[styles.error, { color: colors.danger ?? "#B3261E" }]}>
          {errors.priority.message}
        </Text>
      ) : null}

      <View style={styles.switchRow}>
        <Text style={[styles.label, { color: colors.text, marginBottom: 0 }]}>
          Reminder preference
        </Text>

        <Controller
          control={control}
          name="reminderEnabled"
          render={({ field: { onChange, value } }) => (
            <Switch
              accessibilityLabel="Reminder preference"
              value={value}
              onValueChange={onChange}
            />
          )}
        />
      </View>

      {errors.reminderEnabled ? (
        <Text style={[styles.error, { color: colors.danger ?? "#B3261E" }]}>
          {errors.reminderEnabled.message}
        </Text>
      ) : null}

      <Text style={[styles.label, { color: colors.text }]}>
        Photo (optional)
      </Text>

      {photoUri ? (
        <View style={styles.photoPreview}>
          <Image source={{ uri: photoUri }} style={styles.photo} />
          <Pressable
            style={[
              styles.removePhotoBtn,
              { backgroundColor: colors.danger ?? "#B3261E" },
            ]}
            onPress={removePhoto}
          >
            <Text style={styles.removePhotoText}>Remove</Text>
          </Pressable>
        </View>
      ) : (
        <Pressable
          style={({ pressed }) => [
            styles.photoButton,
            {
              backgroundColor: colors.card,
              borderColor: colors.border,
              opacity: pressed ? 0.8 : 1,
            },
          ]}
          onPress={requestAndTakePhoto}
        >
          <Text style={[styles.photoButtonText, { color: colors.primary }]}>
            Take Photo
          </Text>
        </Pressable>
      )}

      {cameraDenied && !photoUri ? (
        <Text
          style={[
            styles.deniedMsg,
            { color: colors.textSecondary ?? colors.text },
          ]}
        >
          Camera access is off. You can still save your task.
        </Text>
      ) : null}

      <Pressable
        disabled={isDisabled}
        onPress={handleSubmit(onSubmit)}
        style={({ pressed }) => [
          styles.save,
          { backgroundColor: colors.primary },
          isDisabled && {
            backgroundColor: colors.disabled ?? "#C7C9D9",
          },
          pressed && !isDisabled && { opacity: 0.85 },
        ]}
      >
        {isSubmitting ? (
          <ActivityIndicator color={colors.primaryText ?? "#FFFFFF"} />
        ) : (
          <Text
            style={[
              styles.saveText,
              { color: colors.primaryText ?? "#FFFFFF" },
            ]}
          >
            Save Task
          </Text>
        )}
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
  label: {
    fontSize: 15,
    fontWeight: "600",
    marginBottom: 6,
    marginTop: 8,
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
    fontSize: 14,
  },
  switchRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 6,
    marginBottom: 14,
  },
  error: {
    marginBottom: 14,
  },
  photoButton: {
    height: 48,
    borderRadius: 10,
    borderWidth: 1,
    borderStyle: "dashed",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 8,
  },
  photoButtonText: {
    fontWeight: "600",
  },
  photoPreview: {
    alignItems: "center",
    gap: 10,
    marginBottom: 8,
  },
  photo: {
    width: "100%",
    height: 200,
    borderRadius: 12,
  },
  removePhotoBtn: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
  },
  removePhotoText: {
    color: "#FFFFFF",
    fontWeight: "600",
  },
  deniedMsg: {
    fontSize: 13,
    marginBottom: 8,
  },
  save: {
    borderRadius: 12,
    paddingVertical: 14,
    minHeight: 52,
    justifyContent: "center",
    alignItems: "center",
    marginTop: 18,
  },
  saveText: {
    fontSize: 16,
    fontWeight: "600",
  },
});
