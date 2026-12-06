import { useCallback, useState } from 'react';
import { View, Text, FlatList, Pressable, StyleSheet, ActivityIndicator, RefreshControl, } from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useTheme } from '@/context/ThemeContext';
import { useAuth } from '@/context/AuthContext';


type Task = {
  id: string;
  title: string;
  description: string;
  priority: 'Low' | 'Medium' | 'High';
  status: 'Pending' | 'In Progress' | 'Completed';
  due_date: string | null;
};

const MOCK_TASKS: Task[] = [
  {
    id: '1',
    title: 'Complete Programming Assignment',
    description: 'Finish the React Native lab and submit on D2L.',
    priority: 'High',
    status: 'Pending',
    due_date: '2026-12-08T23:59:00Z',
  },
  {
    id: '2',
    title: 'Study for Database Quiz',
    description: 'Review normalization and SQL joins.',
    priority: 'Medium',
    status: 'In Progress',
    due_date: '2026-12-10T09:00:00Z',
  },
  {
    id: '3',
    title: 'Read Chapter 5',
    description: 'Mobile app design patterns.',
    priority: 'Low',
    status: 'Pending',
    due_date: null,
  },
];

function PriorityBadge({ priority }: { priority: Task['priority'] }) {
  const { colors } = useTheme();
  const bg =
    priority === 'High' ? colors.danger : priority === 'Medium' ? colors.warning : colors.success;
  return (
    <View style={[styles.badge, { backgroundColor: bg + '22' }]}>
      <Text style={[styles.badgeText, { color: bg }]}>{priority}</Text>
    </View>
  );
}

function TaskCard({ task }: { task: Task }) {
  const { colors } = useTheme();
  const due = task.due_date
    ? new Date(task.due_date).toLocaleDateString(undefined, {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      })
    : 'No due date';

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
      onPress={() => router.push(`/task/${task.id}`)}>
      <View style={styles.cardHeader}>
        <Text style={[styles.cardTitle, { color: colors.text }]} numberOfLines={1}>
          {task.title}
        </Text>
        <PriorityBadge priority={task.priority} />
      </View>
      <Text style={[styles.cardDue, { color: colors.textSecondary }]}>{due}</Text>
      <Text style={[styles.cardStatus, { color: colors.textSecondary }]}>{task.status}</Text>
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
    // Simulate fetch — Member 2/3 will wire Supabase
    await new Promise((r) => setTimeout(r, 400));
    setTasks(
      [...MOCK_TASKS].sort((a, b) => {
        if (!a.due_date) return 1;
        if (!b.due_date) return -1;
        return new Date(a.due_date).getTime() - new Date(b.due_date).getTime();
      })
    );
    setLoading(false);
    setRefreshing(false);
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
        contentContainerStyle={styles.list}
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
          <Text style={[styles.greeting, { color: colors.textSecondary }]}>
            Hi {session?.user.email?.split('@')[0] ?? 'Student'}
          </Text>
        }
        ListEmptyComponent={
          <Text style={[styles.empty, { color: colors.textSecondary }]}>
            No tasks yet. Add one from the Add tab.
          </Text>
        }
        renderItem={({ item }) => <TaskCard task={item} />}
        ItemSeparatorComponent={() => <View style={{ height: 12 }} />}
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
    justifyContent: 'center',
    alignItems: 'center',
  },
  list: {
    padding: 20,
    paddingBottom: 40,
  },
  greeting: {
    fontSize: 15,
    marginBottom: 16,
  },
  empty: {
    textAlign: 'center',
    marginTop: 40,
    fontSize: 16,
  },
  card: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 16,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '600',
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
    fontWeight: '600',
  },
});
