import { View, Text, Pressable, StyleSheet, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useAuth } from '@/context/AuthContext';
import { useTheme, ThemeMode } from '@/context/ThemeContext';

export default function SettingsScreen() {
  const { session, signOut } = useAuth();
  const { theme, setTheme, colors } = useTheme();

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

  const toggleTheme = (mode: ThemeMode) => {
    setTheme(mode);
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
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
                backgroundColor: theme === 'light' ? colors.primary : colors.background,
                borderColor: colors.border,
              },
            ]}
            onPress={() => toggleTheme('light')}>
            <Text
              style={{
                color: theme === 'light' ? colors.primaryText : colors.text,
                fontWeight: '600',
              }}>
              Light
            </Text>
          </Pressable>
          <Pressable
            style={[
              styles.themeChip,
              {
                backgroundColor: theme === 'dark' ? colors.primary : colors.background,
                borderColor: colors.border,
              },
            ]}
            onPress={() => toggleTheme('dark')}>
            <Text
              style={{
                color: theme === 'dark' ? colors.primaryText : colors.text,
                fontWeight: '600',
              }}>
              Dark
            </Text>
          </Pressable>
        </View>
      </View>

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
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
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
