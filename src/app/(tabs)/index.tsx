import { router, useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  View,
} from "react-native";

import { useAuth } from "../../context/AuthContext";
import { useTheme } from "../../context/ThemeContext";
import { supabase } from "../../lib/supabase";

type Task = {
  id: string;
  title: string;
  priority: "Low" | "Medium" | "High";
  status: "Pending" | "In Progress" | "Completed";
  due_date: string | null;
};

const FILTERS = ["All", "Pending", "Completed"] as const;
type Filter = (typeof FILTERS)[number];

function TaskCard({ task }: { task: Task }) {
  const { colors } = useTheme();

  const priorityColors = {
    Low: colors.success,
    Medium: colors.warning,
    High: colors.danger,
  };
  const priorityColor = priorityColors[task.priority];

  const due = task.due_date ? new Date(`${task.due_date}T12:00:00`) : null;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);

  let dueLabel = due
    ? due.toLocaleDateString(undefined, {
        month: "short",
        day: "numeric",
        year: "numeric",
      })
    : "No due date";

  let dueColor: string = colors.textSecondary;

  if (due && task.status !== "Completed") {
    if (due < today) {
      dueLabel = `Overdue · ${dueLabel}`;
      dueColor = colors.danger;
    } else if (due.toDateString() === today.toDateString()) {
      dueLabel = "Due today";
      dueColor = colors.warning;
    } else if (due.toDateString() === tomorrow.toDateString()) {
      dueLabel = "Due tomorrow";
    }
  }

  return (
    <Pressable
      accessibilityRole="button"
      onPress={() =>
        router.push({ pathname: "/task/[id]", params: { id: task.id } })
      }
      style={({ pressed }) => [
        styles.card,
        {
          backgroundColor: colors.card,
          borderColor: colors.border,
          opacity: pressed ? 0.85 : 1,
        },
      ]}
    >
      <View style={styles.row}>
        <Text style={[styles.cardTitle, { color: colors.text }]}>
          {task.title}
        </Text>

        <View style={[styles.badge, { backgroundColor: `${priorityColor}22` }]}>
          <Text style={[styles.badgeText, { color: priorityColor }]}>
            {task.priority}
          </Text>
        </View>
      </View>

      <Text style={[styles.taskMeta, { color: dueColor }]}>{dueLabel}</Text>

      <Text
        style={[
          styles.taskMeta,
          {
            color:
              task.status === "Completed" ? colors.success : colors.textSecondary,
          },
        ]}
      >
        {task.status}
      </Text>
    </Pressable>
  );
}

export default function TaskListScreen() {
  const { colors } = useTheme();
  const { session } = useAuth();

  const [tasks, setTasks] = useState<Task[]>([]);
  const [filter, setFilter] = useState<Filter>("All");
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [loadError, setLoadError] = useState(false);

  const loadTasks = useCallback(async () => {
    setLoadError(false);

    try {
      const { data, error } = await supabase
        .from("tasks")
        .select("id,title,priority,status,due_date")
        .order("due_date", { ascending: true, nullsFirst: false })
        .order("created_at", { ascending: false });

      if (error) throw error;

      setTasks(data ?? []);
    } catch {
      setLoadError(true);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      void loadTasks();
    }, [loadTasks])
  );

  const completedCount = tasks.filter(
    (task) => task.status === "Completed"
  ).length;
  const progress = tasks.length
    ? Math.round((completedCount / tasks.length) * 100)
    : 0;
  const visibleTasks =
    filter === "All" ? tasks : tasks.filter((task) => task.status === filter);

  function refreshTasks() {
    setRefreshing(true);
    void loadTasks();
  }

  if (loading) {
    return (
      <View style={[styles.center, { backgroundColor: colors.background }]}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  return (
    <FlatList
      style={{ backgroundColor: colors.background }}
      contentContainerStyle={styles.list}
      data={visibleTasks}
      keyExtractor={(task) => task.id}
      renderItem={({ item }) => <TaskCard task={item} />}
      ItemSeparatorComponent={() => <View style={styles.separator} />}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={refreshTasks}
          tintColor={colors.primary}
        />
      }
      ListHeaderComponent={
        <View style={styles.header}>
          <Text style={[styles.greeting, { color: colors.text }]}>
            Hi {session?.user.email?.split("@")[0] ?? "Student"}
          </Text>

          <View
            style={[
              styles.card,
              { backgroundColor: colors.card, borderColor: colors.border },
            ]}
          >
            <View style={styles.row}>
              <Text style={[styles.cardTitle, { color: colors.text }]}>
                Task progress
              </Text>
              <Text style={[styles.badgeText, { color: colors.primary }]}>
                {progress}%
              </Text>
            </View>

            <Text style={[styles.taskMeta, { color: colors.textSecondary }]}>
              {completedCount} of {tasks.length} tasks completed
            </Text>

            <View
              accessibilityRole="progressbar"
              accessibilityLabel="Task completion"
              accessibilityValue={{ min: 0, max: 100, now: progress }}
              style={[styles.progressTrack, { backgroundColor: colors.border }]}
            >
              <View
                style={[
                  styles.progressFill,
                  { width: `${progress}%`, backgroundColor: colors.primary },
                ]}
              />
            </View>
          </View>

          <View style={styles.filters}>
            {FILTERS.map((option) => {
              const selected = filter === option;

              return (
                <Pressable
                  key={option}
                  accessibilityRole="button"
                  accessibilityState={{ selected }}
                  onPress={() => setFilter(option)}
                  style={[
                    styles.filter,
                    {
                      backgroundColor: selected ? colors.primary : colors.card,
                      borderColor: selected ? colors.primary : colors.border,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.badgeText,
                      { color: selected ? colors.primaryText : colors.text },
                    ]}
                  >
                    {option}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          {loadError && (
            <View style={styles.row}>
              <Text style={[styles.cardTitle, { color: colors.danger }]}>
                Could not load tasks.
              </Text>
              <Pressable
                accessibilityRole="button"
                disabled={refreshing}
                onPress={refreshTasks}
                style={styles.retry}
              >
                <Text style={{ color: colors.primary }}>Try again</Text>
              </Pressable>
            </View>
          )}
        </View>
      }
      ListEmptyComponent={
        loadError ? undefined : (
          <View style={styles.empty}>
            <Text style={[styles.emptyTitle, { color: colors.text }]}>
              {tasks.length === 0
                ? "No tasks yet"
                : `No ${filter.toLowerCase()} tasks`}
            </Text>

            {tasks.length === 0 && (
              <Pressable
                accessibilityRole="button"
                onPress={() => router.navigate("/(tabs)/add")}
                style={[styles.addButton, { backgroundColor: colors.primary }]}
              >
                <Text style={[styles.buttonText, { color: colors.primaryText }]}>
                  Add your first task
                </Text>
              </Pressable>
            )}
          </View>
        )
      }
    />
  );
}

const styles = StyleSheet.create({
  center: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  list: {
    flexGrow: 1,
    padding: 20,
    paddingBottom: 40,
  },
  header: {
    gap: 16,
    marginBottom: 16,
  },
  greeting: {
    fontSize: 20,
    fontWeight: "700",
  },
  card: {
    borderWidth: 1,
    borderRadius: 14,
    padding: 16,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
  },
  cardTitle: {
    flex: 1,
    fontSize: 16,
    fontWeight: "600",
  },
  taskMeta: {
    fontSize: 13,
    marginTop: 6,
  },
  badge: {
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  badgeText: {
    fontSize: 13,
    fontWeight: "600",
  },
  progressTrack: {
    height: 8,
    borderRadius: 4,
    marginTop: 12,
    overflow: "hidden",
  },
  progressFill: {
    height: 8,
    borderRadius: 4,
  },
  filters: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  filter: {
    minHeight: 44,
    justifyContent: "center",
    borderWidth: 1,
    borderRadius: 22,
    paddingHorizontal: 14,
  },
  retry: {
    paddingVertical: 10,
  },
  empty: {
    alignItems: "center",
    paddingVertical: 36,
    gap: 14,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: "700",
  },
  addButton: {
    minHeight: 44,
    justifyContent: "center",
    paddingHorizontal: 16,
    borderRadius: 10,
  },
  buttonText: {
    fontWeight: "700",
  },
  separator: {
    height: 12,
  },
});