import { zodResolver } from "@hookform/resolvers/zod";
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

import { FormField } from "../../components/FormField";
import { useTheme } from "../../context/ThemeContext";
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

  const onSubmit = async (data: TaskForm) => {
    Alert.alert("Valid task", "This form is ready to be saved to Supabase.");
    reset();
  };

  return (
    <ScrollView
      style={[styles.screen, { backgroundColor: colors.background }]}
      contentContainerStyle={styles.content}
    >
      <Text style={[styles.title, { color: colors.text }]}>Add Task</Text>

      <FormField
        control={control}
        name="title"
        label="Title"
        placeholder="e.g. Finish math assignment"
      />

      <FormField
        control={control}
        name="description"
        label="Description (optional)"
        placeholder="Add details"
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
                    value === option && styles.choiceTextActive,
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
        <Text style={styles.error}>{errors.priority.message}</Text>
      ) : null}

      <View style={styles.switchRow}>
        <Text style={[styles.label, { color: colors.text, marginBottom: 0 }]}>
          Reminder
        </Text>

        <Controller
          control={control}
          name="reminderEnabled"
          render={({ field: { onChange, value } }) => (
            <Switch value={value} onValueChange={onChange} />
          )}
        />
      </View>

      {errors.reminderEnabled ? (
        <Text style={styles.error}>{errors.reminderEnabled.message}</Text>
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
          {isSubmitting ? "Saving..." : "Save Task"}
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
});
