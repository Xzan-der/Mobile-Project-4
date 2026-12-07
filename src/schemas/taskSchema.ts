import { z } from "zod";

export const taskSchema = z
  .object({
    title: z
      .string()
      .trim()
      .min(1, "Title is required.")
      .max(100, "Title must be 100 characters or less."),

    description: z
      .string()
      .max(300, "Description must be 300 characters or less.")
      .optional(),

    dueDate: z
      .string()
      .refine((value) => value === "" || /^\d{4}-\d{2}-\d{2}$/.test(value), {
        message: "Due date must be YYYY-MM-DD.",
      }),

    priority: z.enum(["Low", "Medium", "High"], {
      errorMap: () => ({ message: "Choose Low, Medium, or High." }),
    }),

    reminderEnabled: z.boolean(),
  })
  .refine((data) => !data.reminderEnabled || data.dueDate !== "", {
    message: "Add a due date before turning on a reminder.",
    path: ["reminderEnabled"],
  });

export type TaskForm = z.infer<typeof taskSchema>;
