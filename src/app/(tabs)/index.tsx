import { StyleSheet, Text, View } from "react-native";
import { useTheme } from "../../context/ThemeContext";

export default function TaskListScreen() {
  const { colors } = useTheme();

  // TODO: Replace this with your Supabase tasks later.
  const tasks: any[] = [];

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {tasks.length === 0 ? (
        <View style={styles.empty}>
          <Text style={[styles.emptyTitle, { color: colors.text }]}>
            No tasks yet
          </Text>

          <Text style={[styles.emptyMessage, { color: colors.subtext }]}>
            Add your first task from the Add tab.
          </Text>
        </View>
      ) : (
        <Text style={{ color: colors.text }}>Task list goes here</Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  empty: {
    alignItems: "center",
    gap: 6,
  },
  emptyTitle: {
    fontSize: 24,
    fontWeight: "bold",
  },
  emptyMessage: {
    fontSize: 16,
  },
});
