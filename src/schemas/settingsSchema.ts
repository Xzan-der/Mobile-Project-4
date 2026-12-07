import { z } from "zod";

export const settingsSchema = z.object({
  theme: z.enum(["light", "dark"], {
    errorMap: () => ({ message: "Choose Light or Dark." }),
  }),

  notificationsEnabled: z.boolean({
    invalid_type_error: "Notifications must be on or off.",
  }),
});

export type SettingsForm = z.infer<typeof settingsSchema>;
