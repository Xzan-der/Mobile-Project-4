import { useLocalSearchParams, router, Stack } from 'expo-router';
import { View, Text, Pressable, StyleSheet, ScrollView, Alert } from 'react-native';
import { useTheme } from '@/context/ThemeContext';


const MOCK_TASKS: Record<
  string,
  {
    id: string;
    title: string;
    description: string;
    priority: 'Low' | 'Medium' | 'High';
    status: 'Pending' | 'In Progress' | 'Completed';
    due_date: string | null;
  }
> = {
  '1': {
    id: '1',
    title: 'Complete Programming Assignment',
    description:
      'Finish the React Native lab and submit on D2L. Include screenshots of the working screens and a short reflection.',
    priority: 'High',
    status: 'Pending',
    due_date: '2026-12-08T23:59:00Z',
  },
  '2': {
    id: '2',
    title: 'Study for Database Quiz',
    description: 'Review normalization and SQL joins. Practice the sample questions on the course site.',
    priority: 'Medium',
    status: 'In Progress',
    due_date: '2026-12-10T09:00:00Z',
  },
  '3': {
    id: '3',
    title: 'Read Chapter 5',
    description: 'Mobile app design patterns. Focus on navigation and state management sections.',
    priority: 'Low',
    status: 'Pending',
    due_date: null,
  },
};

export default function TaskDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { colors } = useTheme();
  const task = id ? MOCK_TASKS[id] : null;

  if (!task) {
    return (
      <View style={[styles.center, { backgroundColor: colors.background }]}>
        <Text style={{ color: colors.text }}>Task not found</Text>
        <Pressable onPress={() => router.back()} style={{ marginTop: 16 }}>
          <Text style={{ color: colors.primary }}>Go back</Text>
        </Pressable>
      </View>
    );
  }

  const due = task.due_date
 ? new Date(task.due_date).toLocaleString(undefined, {
        weekday: 'short',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      }) : 'No due date';

  const markComplete = () => {
    Alert.alert('Mark Complete', 'This will mark the task as completed (mock for now).', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Complete', onPress: () => { Alert.alert('Done', 'Task marked complete.', [
            { text: 'OK', onPress: () => router.back() },
          ]);
        },
      },
    ]);
  };

  return (
    <>
      <Stack.Screen options={{ title: task.title.length > 20 ? task.title.slice(0, 18) + '…' : task.title }} />
      <ScrollView
        style={[styles.container, { backgroundColor: colors.background }]}
        contentContainerStyle={styles.content}>
        <Text style={[styles.title, { color: colors.text }]}>{task.title}</Text>

        <View style={styles.metaRow}>
          <View style={[styles.badge, { backgroundColor: (task.priority === 'High' ? colors.danger : task.priority === 'Medium' ? colors.warning : colors.success) + '22', }, ]}>
            <Text style={{ color: task.priority === 'High' ? colors.danger: task.priority === 'Medium' ? colors.warning : colors.success, fontWeight: '600', fontSize: 13, }}>
              {task.priority}
            </Text>
          </View>
          <Text style={[styles.status, { color: colors.textSecondary }]}>{task.status}</Text>
        </View>

        <Text style={[styles.label, { color: colors.textSecondary }]}>Due</Text>
        <Text style={[styles.value, { color: colors.text }]}>{due}</Text>

        <Text style={[styles.label, { color: colors.textSecondary }]}>Description</Text>
        <Text style={[styles.description, { color: colors.text }]}>{task.description}</Text>

        {task.status !== 'Completed' && (
          <Pressable
            style={({ pressed }) => [
              styles.completeBtn,
              { backgroundColor: colors.success, opacity: pressed ? 0.8 : 1 },
            ]}
            onPress={markComplete}>
            <Text style={styles.completeText}>Mark Complete</Text>
          </Pressable>
        )}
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
    justifyContent: 'center',
    alignItems: 'center',
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    marginBottom: 16,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 20,
  },
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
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
    justifyContent: 'center',
    alignItems: 'center',
  },
  completeText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});
