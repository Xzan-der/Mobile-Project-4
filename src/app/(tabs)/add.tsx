import { useState } from 'react';
import { View, Text, TextInput, Pressable, StyleSheet, ScrollView, Image, Alert, ActivityIndicator, Platform, Linking, } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useTheme } from '@/context/ThemeContext';
import { supabase } from '@/lib/supabase';

type Priority = 'Low' | 'Medium' | 'High';

export default function AddTaskScreen() {
  const { colors } = useTheme();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState<Priority>('Medium');
  const [dueDate, setDueDate] = useState(''); // simple text for demo
  const [photoUri, setPhotoUri] = useState<string | null>(null);
  const [cameraDenied, setCameraDenied] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const requestAndTakePhoto = async () => {
    // Request camera permission
    const { status, canAskAgain } = await ImagePicker.requestCameraPermissionsAsync();

    if (status !== 'granted') {
      setCameraDenied(true);
      if (!canAskAgain) {
        Alert.alert(
          'Camera Access Off',
          'Camera permission is permanently denied. You can still save the task without a photo, or open Settings to enable it.',
          [
            { text: 'Cancel', style: 'cancel' },
            {
              text: 'Open Settings',
              onPress: () => Linking.openSettings(),
            },
          ]
        );
      } else {
        Alert.alert(
          'Camera Access Off',
          'You can still save your task without a photo.'
        );
      }
      return;
    }

    setCameraDenied(false);

    // Launch camera
    const result = await ImagePicker.launchCameraAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.7,
    });

    if (!result.canceled && result.assets[0]) {
      setPhotoUri(result.assets[0].uri);
    }
  };

  const removePhoto = () => {
    setPhotoUri(null);
  };

  const handleSave = async () => {
    if (!title.trim()) {
      Alert.alert('Missing title', 'Please enter a task title.');
      return;
    }
    setSubmitting(true);
    try {
      const { error } = await supabase.from('tasks').insert({
        title: title.trim(),
        description: description.trim(),
        priority,
        due_date: dueDate.trim() || null,
      });
      if (error) throw error;
    } catch {
      Alert.alert('Could not save task', 'Check your connection and enter a valid date in YYYY-MM-DD format.');
      return;
    } finally {
      setSubmitting(false);
    }

    Alert.alert('Saved', photoUri ? 'Task saved. The photo preview was not uploaded.' : 'Task saved.', [
      {
        text: 'OK',
        onPress: () => {
          // Reset form and go to list
          setTitle('');
          setDescription('');
          setPriority('Medium');
          setDueDate('');
          setPhotoUri(null);
          setCameraDenied(false);
          router.replace('/(tabs)');
        },
      },
    ]);
  };

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled">
      <Text style={[styles.label, { color: colors.text }]}>Title *</Text>
      <TextInput
        style={[
          styles.input,
          { backgroundColor: colors.card, borderColor: colors.border, color: colors.text },
        ]}
        placeholder="e.g. Complete Programming Assignment"
        placeholderTextColor={colors.textSecondary}
        value={title}
        onChangeText={setTitle}
      />

      <Text style={[styles.label, { color: colors.text }]}>Description</Text>
      <TextInput
        style={[
          styles.input,
          styles.multiline,
          { backgroundColor: colors.card, borderColor: colors.border, color: colors.text },
        ]}
        placeholder="Optional notes or instructions"
        placeholderTextColor={colors.textSecondary}
        value={description}
        onChangeText={setDescription}
        multiline
        numberOfLines={3}
      />

      <Text style={[styles.label, { color: colors.text }]}>Due date</Text>
      <TextInput
        style={[
          styles.input,
          { backgroundColor: colors.card, borderColor: colors.border, color: colors.text },
        ]}
        placeholder="YYYY-MM-DD (optional)"
        placeholderTextColor={colors.textSecondary}
        value={dueDate}
        onChangeText={setDueDate}
      />

      <Text style={[styles.label, { color: colors.text }]}>Priority</Text>
      <View style={styles.priorityRow}>
        {(['Low', 'Medium', 'High'] as Priority[]).map((p) => (
          <Pressable
            key={p}
            style={[
              styles.priorityChip,
              {
                backgroundColor: priority === p ? colors.primary : colors.card,
                borderColor: colors.border,
              },
            ]}
            onPress={() => setPriority(p)}>
            <Text
              style={{
                color: priority === p ? colors.primaryText : colors.text,
                fontWeight: '600',
              }}>
              {p}
            </Text>
          </Pressable>
        ))}
      </View>

      {/* Camera / Photo section — device feature */}
      <Text style={[styles.label, { color: colors.text }]}>Photo (optional)</Text>
      {photoUri ? (
        <View style={styles.photoPreview}>
          <Image source={{ uri: photoUri }} style={styles.photo} />
          <Pressable
            style={[styles.removePhotoBtn, { backgroundColor: colors.danger }]}
            onPress={removePhoto}>
            <Text style={{ color: '#fff', fontWeight: '600' }}>Remove</Text>
          </Pressable>
        </View>
      ) : (
        <Pressable
          style={({ pressed }) => [
            styles.photoButton,
            {
              backgroundColor: colors.card,
              borderColor: colors.border,
              opacity: pressed ? 0.8 : 1,
            },
          ]}
          onPress={requestAndTakePhoto}>
          <Text style={{ color: colors.primary, fontWeight: '600' }}>Take Photo</Text>
        </Pressable>
      )}

      {cameraDenied && !photoUri && (
        <Text style={[styles.deniedMsg, { color: colors.textSecondary }]}>
          Camera access is off. You can still save your task.
        </Text>
      )}

      <Pressable
        style={({ pressed }) => [
          styles.saveButton,
          {
            backgroundColor: submitting ? colors.disabled : colors.primary,
            opacity: pressed ? 0.8 : 1,
          },
        ]}
        onPress={handleSave}
        disabled={submitting}>
        {submitting ? (
          <ActivityIndicator color={colors.primaryText} />
        ) : (
          <Text style={[styles.saveText, { color: colors.primaryText }]}>Save Task</Text>
        )}
      </Pressable>
    </ScrollView>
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
  label: {
    fontSize: 15,
    fontWeight: '600',
    marginBottom: 6,
    marginTop: 14,
  },
  input: {
    height: 48,
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 14,
    fontSize: 16,
  },
  multiline: {
    height: 90,
    paddingTop: 12,
    textAlignVertical: 'top',
  },
  priorityRow: {
    flexDirection: 'row',
    gap: 10,
  },
  priorityChip: {
    flex: 1,
    height: 40,
    borderRadius: 10,
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  photoButton: {
    height: 48,
    borderRadius: 10,
    borderWidth: 1,
    borderStyle: 'dashed',
    justifyContent: 'center',
    alignItems: 'center',
  },
  photoPreview: {
    alignItems: 'center',
    gap: 10,
  },
  photo: {
    width: '100%',
    height: 200,
    borderRadius: 12,
  },
  removePhotoBtn: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
  },
  deniedMsg: {
    fontSize: 13,
    marginTop: 8,
  },
  saveButton: {
    height: 52,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 28,
  },
  saveText: {
    fontSize: 16,
    fontWeight: '600',
  },
});
