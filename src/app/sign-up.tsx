import { Link } from "expo-router";
import { useState } from "react";
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
} from "react-native";

import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";

export default function SignUpScreen() {
  const { signUp } = useAuth();
  const { colors } = useTheme();

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleCreateAccount = async () => {
    if (submitting) return;

    setMessage("");

    if (!fullName.trim() || !email.trim() || !password.trim()) {
      setMessage("Enter your full name, email, and password.");
      return;
    }

    if (password.length < 6) {
      setMessage("Your password must be at least 6 characters.");
      return;
    }

    setSubmitting(true);

    try {
      const { error } = await signUp(email.trim(), password, fullName.trim());

      if (error) {
        setMessage(error);
      }
      // If Supabase returns a session, Stack.Protected opens Tasks.
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "Could not create your account. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const inputColors = {
    backgroundColor: colors.card,
    borderColor: colors.border,
    color: colors.text,
  };

  const isConfirmationMessage = message.startsWith("Check your email");

  return (
    <ScrollView
      style={{ backgroundColor: colors.background }}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
    >
      <Text style={[styles.title, { color: colors.text }]}>
        Create Account
      </Text>
      <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
        Start organizing your study tasks
      </Text>

      <Text style={[styles.label, { color: colors.text }]}>Full Name</Text>
      <TextInput
        accessibilityLabel="Full Name"
        autoComplete="name"
        editable={!submitting}
        onChangeText={setFullName}
        style={[styles.input, inputColors]}
        value={fullName}
      />

      <Text style={[styles.label, { color: colors.text }]}>Email</Text>
      <TextInput
        accessibilityLabel="Email"
        autoCapitalize="none"
        autoComplete="email"
        autoCorrect={false}
        editable={!submitting}
        keyboardType="email-address"
        onChangeText={setEmail}
        style={[styles.input, inputColors]}
        value={email}
      />

      <Text style={[styles.label, { color: colors.text }]}>Password</Text>
      <TextInput
        accessibilityLabel="Password"
        autoCapitalize="none"
        autoComplete="new-password"
        editable={!submitting}
        onChangeText={setPassword}
        onSubmitEditing={() => {
          void handleCreateAccount();
        }}
        returnKeyType="go"
        secureTextEntry
        style={[styles.input, inputColors]}
        value={password}
      />

      {message ? (
        <Text
          accessibilityLiveRegion="polite"
          style={[
            styles.message,
            { color: isConfirmationMessage ? colors.text : colors.danger },
          ]}
        >
          {message}
        </Text>
      ) : null}

      <Pressable
        accessibilityRole="button"
        disabled={submitting}
        onPress={() => {
          void handleCreateAccount();
        }}
        style={[
          styles.button,
          { backgroundColor: submitting ? colors.disabled : colors.primary },
        ]}
      >
        <Text style={[styles.buttonText, { color: colors.primaryText }]}>
          {submitting ? "Creating account..." : "Create Account"}
        </Text>
      </Pressable>

      <Text style={[styles.footer, { color: colors.textSecondary }]}>
        Already have an account?{" "}
        <Link href="/sign-in" style={{ color: colors.primary }}>
          Sign In
        </Link>
      </Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: {
    flexGrow: 1,
    justifyContent: "center",
    padding: 24,
  },
  title: {
    fontSize: 30,
    fontWeight: "700",
  },
  subtitle: {
    fontSize: 16,
    marginTop: 8,
    marginBottom: 28,
  },
  label: {
    fontSize: 16,
    fontWeight: "600",
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    borderRadius: 12,
    minHeight: 50,
    paddingHorizontal: 14,
    paddingVertical: 10,
    marginBottom: 16,
    fontSize: 16,
  },
  message: {
    fontSize: 15,
    marginBottom: 14,
  },
  button: {
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 12,
    minHeight: 52,
  },
  buttonText: {
    fontSize: 16,
    fontWeight: "700",
  },
  footer: {
    marginTop: 24,
    textAlign: "center",
  },
});