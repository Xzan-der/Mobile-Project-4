import { router, useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
import {
  ActivityIndicator,
  Alert,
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
  description: string;
  priority: "Low" | "Medium" | "High";
  status: "Pending" | "In Progress" | "Completed";
  due_date: string | null;
};

function PriorityBadge({ priority }: { priority: Task["priority"] }) {
  const { colors } = useTheme();
  const accentColor =
    priority === "High"
      ? colors.danger
      : priority === "Medium"
      ? colors.warning
      : colors.success;

  return (
    <View style={[styles.badge, { backgroundColor: `${accentColor}22` }]}>
      <Text style={[styles.badgeText, { color: accentColor }]}>{priority}</Text>
    </View>
  );
}

function TaskCard({ task }: { task: Task }) {
  const { colors } = useTheme();
  const due = task.due_date
    ? new Date(`${task.due_date}T12:00:00`).toLocaleDateString(undefined, {
        month: "short",
        day: "numeric",
        year: "numeric",
      })
    : "No due date";

  return (
    <Pressable
      style={({ pressed }) => [
        styles.card,
        {
          backgroundColor: colors.card,
          borderColor: colors.border,
          opacity: pressed ? 0.85 : 1,
        },
      ]}
      onPress={() => router.push(`/task/${task.id}`)}
    >
      <View style={styles.cardHeader}>
        <Text
          style={[styles.cardTitle, { color: colors.text }]}
          numberOfLines={1}
        >
          {task.title}
        </Text>
        <PriorityBadge priority={task.priority} />
      </View>
      <Text
        style={[
          styles.cardDue,
          { color: colors.textSecondary ?? colors.subtext },
        ]}
      >
        {due}
      </Text>
      <Text
        style={[
          styles.cardStatus,
          { color: colors.textSecondary ?? colors.subtext },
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
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadTasks = useCallback(async () => {
    try {
      const { data, error } = await supabase
        .from("tasks")
        .select("id,title,description,priority,status,due_date")
        .order("due_date", { ascending: true, nullsFirst: false })
        .order("created_at", { ascending: false });

      if (error) throw error;
      setTasks(data ?? []);
    } catch {
      Alert.alert("Could not load tasks", "Pull down to try again.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      setLoading(true);
      loadTasks();
    }, [loadTasks])
  );

  if (loading && !refreshing) {
    return (
      <View style={[styles.center, { backgroundColor: colors.background }]}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <FlatList
        data={tasks}
        keyExtractor={(item) => item.id}
        contentContainerStyle={[
          styles.list,
          tasks.length === 0 && styles.emptyListContent,
        ]}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => {
              setRefreshing(true);
              loadTasks();
            }}
            tintColor={colors.primary}
          />
        }
        ListHeaderComponent={
          <Text
            style={[
              styles.greeting,
              { color: colors.textSecondary ?? colors.subtext },
            ]}
          >
            Hi {session?.user.email?.split("@")[0] ?? "Student"}
          </Text>
        }
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={[styles.emptyTitle, { color: colors.text }]}>
              No tasks yet
            </Text>
            <Text
              style={[
                styles.emptyMessage,
                { color: colors.subtext ?? colors.textSecondary },
              ]}
            >
              Add your first task from the Add tab.
            </Text>
          </View>
        }
        renderItem={({ item }) => <TaskCard task={item} />}
        ItemSeparatorComponent={() => <View style={styles.separator} />}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  list: {
    padding: 20,
    paddingBottom: 40,
  },
  emptyListContent: {
    flexGrow: 1,
  },
  greeting: {
    fontSize: 15,
    marginBottom: 16,
  },
  empty: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: 40,
    gap: 6,
  },
  emptyTitle: {
    fontSize: 24,
    fontWeight: "bold",
  },
  emptyMessage: {
    fontSize: 16,
    textAlign: "center",
  },
  card: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 16,
  },
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 8,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: "600",
    flex: 1,
  },
  cardDue: {
    fontSize: 13,
    marginTop: 6,
  },
  cardStatus: {
    fontSize: 13,
    marginTop: 2,
  },
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  badgeText: {
    fontSize: 12,
    fontWeight: "600",
  },
  separator: {
    height: 12,
  },
});
