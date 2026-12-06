import { Controller } from "react-hook-form";
import { StyleSheet, Text, TextInput, View } from "react-native";

type Props = {
  control: any;
  name: string;
  label: string;
  placeholder?: string;
  multiline?: boolean;
};

export function FormField({
  control,
  name,
  label,
  placeholder,
  multiline,
}: Props) {
  return (
    <Controller
      control={control}
      name={name}
      render={({
        field: { onChange, onBlur, value },
        fieldState: { error },
      }) => (
        <View style={{ marginBottom: 14 }}>
          <Text style={styles.label}>{label}</Text>

          <TextInput
            style={[
              styles.input,
              error && styles.inputError,
              multiline && { height: 90, textAlignVertical: "top" },
            ]}
            value={value ?? ""}
            onChangeText={onChange}
            onBlur={onBlur}
            placeholder={placeholder}
            placeholderTextColor="#6B7280"
            multiline={multiline}
          />

          {error ? <Text style={styles.error}>{error.message}</Text> : null}
        </View>
      )}
    />
  );
}

const styles = StyleSheet.create({
  label: {
    fontSize: 15,
    fontWeight: "600",
    marginBottom: 6,
    color: "#1F2430",
  },
  input: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E2E5EE",
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 12,
    fontSize: 16,
    color: "#1F2430",
  },
  inputError: {
    borderColor: "#B3261E",
  },
  error: {
    color: "#B3261E",
    marginTop: 6,
    fontSize: 13,
  },
});
