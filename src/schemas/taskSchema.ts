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
      .refine((value) => {
        if (value === "") return true;
        if (!/^\d{4}-\d{2}-\d{2}$/.test(value) || value.startsWith("0000")) return false;
        const date = new Date(value + "T00:00:00Z");
        return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
      }, {
        message: "Enter a valid due date in YYYY-MM-DD format.",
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
