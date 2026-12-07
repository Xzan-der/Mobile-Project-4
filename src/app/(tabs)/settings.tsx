import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { ScrollView, View, Text, Pressable, StyleSheet, Alert, Switch } from 'react-native';

import { useAuth } from '@/context/AuthContext';
import { useTheme } from '@/context/ThemeContext';

import { settingsSchema, type SettingsForm } from '@/schemas/settingsSchema';

const NOTIFICATIONS_KEY = 'task-manager:notifications';

export default function SettingsScreen() {
  const { session, signOut } = useAuth();
  const { theme, setTheme, colors } = useTheme();

  const [preferencesLoaded, setPreferencesLoaded] = useState(false);
  const { watch, setValue, reset, handleSubmit, formState: { errors, isSubmitting } } =
    useForm<SettingsForm>({
      resolver: zodResolver(settingsSchema),
      defaultValues: { theme, notificationsEnabled: false },
    });

  useEffect(() => {
    let active = true;
    AsyncStorage.getItem(NOTIFICATIONS_KEY)
      .then((saved) => {
        if (active) reset({ theme, notificationsEnabled: saved === 'true' });
      })
      .catch(() => {
        if (active) Alert.alert('Could not load saved preferences');
      })
      .finally(() => {
        if (active) setPreferencesLoaded(true);
      });
    return () => { active = false; };
  }, [reset, theme]);

  const savePreferences = async (values: SettingsForm) => {
    try {
      await AsyncStorage.setItem(NOTIFICATIONS_KEY, String(values.notificationsEnabled));
      await setTheme(values.theme);
      Alert.alert('Settings saved');
    } catch {
      Alert.alert('Could not save settings', 'Please try again.');
    }
  };

  const handleSignOut = () => {
    Alert.alert('Sign Out', 'Are you sure you want to sign out?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Sign Out',
        style: 'destructive',
        onPress: async () => {
          await signOut();
          // Stack.Protected will switch to sign-in automatically
        },
      },
    ]);
  };

  return (
    <ScrollView style={{ backgroundColor: colors.background }} contentContainerStyle={styles.container}>
      <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <Text style={[styles.sectionTitle, { color: colors.text }]}>Account</Text>
        <Text style={[styles.email, { color: colors.textSecondary }]}>
          {session?.user.email ?? '—'}
        </Text>
      </View>

      <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <Text style={[styles.sectionTitle, { color: colors.text }]}>Appearance</Text>
        <View style={styles.themeRow}>
          <Pressable
            style={[
              styles.themeChip,
              {
                backgroundColor: watch('theme') === 'light' ? colors.primary : colors.background,
                borderColor: colors.border,
              },
            ]}
            onPress={() => setValue('theme', 'light')}>
            <Text
              style={{
                color: watch('theme') === 'light' ? colors.primaryText : colors.text,
                fontWeight: '600',
              }}>
              Light
            </Text>
          </Pressable>
          <Pressable
            style={[
              styles.themeChip,
              {
                backgroundColor: watch('theme') === 'dark' ? colors.primary : colors.background,
                borderColor: colors.border,
              },
            ]}
            onPress={() => setValue('theme', 'dark')}>
            <Text
              style={{
                color: watch('theme') === 'dark' ? colors.primaryText : colors.text,
                fontWeight: '600',
              }}>
              Dark
            </Text>
          </Pressable>
        </View>
      </View>

      <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <Text style={[styles.sectionTitle, { color: colors.text }]}>Notification preference</Text>
        <Switch
          accessibilityLabel="Notification preference"
          disabled={!preferencesLoaded || isSubmitting}
          value={watch('notificationsEnabled')}
          onValueChange={(value) => setValue('notificationsEnabled', value)}
        />
      </View>
      {Object.values(errors).map((error, index) => (
        <Text key={index} style={{ color: colors.danger }}>{error.message}</Text>
      ))}
      <Pressable
        disabled={!preferencesLoaded || isSubmitting}
        style={[styles.signOutButton, { borderColor: colors.primary }]}
        onPress={() => void handleSubmit(savePreferences)()}>
        <Text style={{ color: colors.primary }}>Save Settings</Text>
      </Pressable>

      <Pressable
        style={({ pressed }) => [
          styles.signOutButton,
          {
            borderColor: colors.danger,
            opacity: pressed ? 0.7 : 1,
          },
        ]}
        onPress={handleSignOut}>
        <Text style={{ color: colors.danger, fontWeight: '600', fontSize: 16 }}>Sign Out</Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 20,
  },
  card: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 16,
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '600',
    marginBottom: 10,
  },
  email: {
    fontSize: 16,
  },
  themeRow: {
    flexDirection: 'row',
    gap: 12,
  },
  themeChip: {
    flex: 1,
    height: 44,
    borderRadius: 10,
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  signOutButton: {
    marginTop: 12,
    height: 52,
    borderRadius: 12,
    borderWidth: 1.5,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'transparent',
  },
});
