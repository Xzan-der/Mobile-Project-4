import { router, Stack, useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";

import { useTheme } from "@/context/ThemeContext";
import { supabase } from "@/lib/supabase";

type Task = {
  id: string;
  title: string;
  description: string;
  priority: "Low" | "Medium" | "High";
  status: "Pending" | "In Progress" | "Completed";
  due_date: string | null;
};

export default function TaskDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { colors } = useTheme();

  const [task, setTask] = useState<Task | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setLoadError(false);
    setSaveError("");
    setTask(null);

    async function loadTask() {
      try {
        if (!id) return;

        const { data, error } = await supabase
          .from("tasks")
          .select("id,title,description,priority,status,due_date")
          .eq("id", id)
          .abortSignal(controller.signal)
          .maybeSingle();

        if (error) throw error;
        if (!controller.signal.aborted) setTask(data);
      } catch {
        if (!controller.signal.aborted) setLoadError(true);
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }

    void loadTask();

    return () => controller.abort();
  }, [id]);

  async function completeTask(taskId: string) {
    setSaving(true);
    setSaveError("");

    try {
      const { error } = await supabase
        .from("tasks")
        .update({ status: "Completed" })
        .eq("id", taskId)
        .select("id")
        .single();

      if (error) throw error;

      setTask((current) =>
        current?.id === taskId
          ? { ...current, status: "Completed" }
          : current
      );
    } catch (error) {
      const detail =
        error &&
        typeof error === "object" &&
        "message" in error &&
        typeof error.message === "string"
          ? error.message
          : "Please try again.";

      setSaveError(`Could not update task. ${detail}`);
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <View style={[styles.center, { backgroundColor: colors.background }]}>
        <ActivityIndicator color={colors.primary} />
      </View>
    );
  }

  if (!task || loadError) {
    return (
      <View style={[styles.center, { backgroundColor: colors.background }]}>
        <Text style={{ color: colors.text }}>
          {loadError ? "Could not load task" : "Task not found"}
        </Text>
        <Pressable onPress={() => router.back()} style={{ marginTop: 16 }}>
          <Text style={{ color: colors.primary }}>Go back</Text>
        </Pressable>
      </View>
    );
  }

  const taskId = task.id;
  const due = task.due_date
    ? new Date(`${task.due_date}T12:00:00`).toLocaleDateString(undefined, {
        weekday: "short",
        month: "short",
        day: "numeric",
      })
    : "No due date";

  const priorityColor =
    task.priority === "High"
      ? colors.danger
      : task.priority === "Medium"
        ? colors.warning
        : colors.success;

  function markComplete() {
    if (Platform.OS === "web") {
      if (window.confirm("Mark this task as completed?")) {
        void completeTask(taskId);
      }
      return;
    }

    Alert.alert("Mark Complete", "Mark this task as completed?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Complete",
        onPress: () => {
          void completeTask(taskId);
        },
      },
    ]);
  }

  return (
    <>
      <Stack.Screen
        options={{
          title:
            task.title.length > 20
              ? `${task.title.slice(0, 18)}…`
              : task.title,
        }}
      />

      <ScrollView
        style={[styles.container, { backgroundColor: colors.background }]}
        contentContainerStyle={styles.content}
      >
        <Text style={[styles.title, { color: colors.text }]}>{task.title}</Text>

        <View style={styles.metaRow}>
          <View
            style={[styles.badge, { backgroundColor: `${priorityColor}22` }]}
          >
            <Text style={[styles.badgeText, { color: priorityColor }]}>
              {task.priority}
            </Text>
          </View>

          <Text style={[styles.status, { color: colors.textSecondary }]}>
            {task.status}
          </Text>
        </View>

        <Text style={[styles.label, { color: colors.textSecondary }]}>Due</Text>
        <Text style={[styles.value, { color: colors.text }]}>{due}</Text>

        <Text style={[styles.label, { color: colors.textSecondary }]}>
          Description
        </Text>
        <Text style={[styles.description, { color: colors.text }]}>
          {task.description}
        </Text>

        {task.status !== "Completed" && (
          <Pressable
            accessibilityRole="button"
            disabled={saving}
            onPress={markComplete}
            style={({ pressed }) => [
              styles.completeBtn,
              {
                backgroundColor: saving ? colors.disabled : colors.success,
                opacity: pressed ? 0.8 : 1,
              },
            ]}
          >
            <Text style={styles.completeText}>
              {saving ? "Saving..." : "Mark Complete"}
            </Text>
          </Pressable>
        )}

        {saveError ? (
          <Text
            accessibilityLiveRegion="polite"
            style={[styles.error, { color: colors.danger }]}
          >
            {saveError}
          </Text>
        ) : null}
      </ScrollView>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    padding: 20,
    paddingBottom: 40,
  },
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  title: {
    fontSize: 24,
    fontWeight: "700",
    marginBottom: 16,
  },
  metaRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginBottom: 20,
  },
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
  },
  badgeText: {
    fontSize: 13,
    fontWeight: "600",
  },
  status: {
    fontSize: 14,
  },
  label: {
    fontSize: 13,
    marginBottom: 4,
    marginTop: 12,
  },
  value: {
    fontSize: 16,
  },
  description: {
    fontSize: 16,
    lineHeight: 24,
  },
  completeBtn: {
    marginTop: 32,
    height: 52,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
  },
  completeText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
  error: {
    marginTop: 12,
    fontSize: 14,
  },
});