import { useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

const COLORS = {
  background: '#181817',
  card: '#242421',
  cream: '#F5F1E8',
  muted: '#A6A197',
  amber: '#F4A259',
};

export default function ProfileScreen({
  user,
  authLoading,
  authError,
  onLogin,
  onSignup,
  onUpdateProfile,
  onLogout,
  onClearAuthError,
}) {
  const [mode, setMode] = useState('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [editing, setEditing] = useState(false);
  const [profileName, setProfileName] = useState(user?.name || '');
  const [profilePhone, setProfilePhone] = useState(user?.phone || '');
  const [formError, setFormError] = useState('');

  const switchMode = (nextMode) => {
    setMode(nextMode);
    setFormError('');
    onClearAuthError?.();
  };

  const submitAuth = async () => {
    setFormError('');
    onClearAuthError?.();

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setFormError('Enter a valid email address.');
      return;
    }

    if (!password || password.length < 6) {
      setFormError('Password must be at least 6 characters.');
      return;
    }

    if (mode === 'signup') {
      if (name.trim().length < 2) {
        setFormError('Enter your full name.');
        return;
      }
      if (password !== confirmPassword) {
        setFormError('Passwords do not match.');
        return;
      }

      await onSignup?.({
        name: name.trim(),
        email: email.trim(),
        phone: phone.trim(),
        password,
      });
      return;
    }

    await onLogin?.({ email: email.trim(), password });
  };

  const saveProfile = async () => {
    setFormError('');
    if (profileName.trim().length < 2) {
      setFormError('Name must be at least 2 characters.');
      return;
    }

    const updated = await onUpdateProfile?.({
      name: profileName.trim(),
      phone: profilePhone.trim(),
    });

    if (updated !== false) {
      setEditing(false);
    }
  };

  if (user) {
    return (
      <View style={styles.container}>
        <View style={styles.profileHeader}>
          <View style={styles.avatar}><Text style={styles.avatarText}>{user.name?.charAt(0)?.toUpperCase() || 'C'}</Text></View>
          <Text style={styles.logoName}>{user.name}</Text>
          <Text style={styles.profileRole}>CRAVE CUSTOMER</Text>
        </View>

        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.profileContent}
        >
          {formError ? <Text style={styles.errorText}>{formError}</Text> : null}
          {authError ? <Text style={styles.errorText}>{authError}</Text> : null}

          <View style={styles.detailsCard}>
            <Text style={styles.fieldLabel}>Name</Text>
            {editing ? (
              <TextInput
                style={styles.input}
                value={profileName}
                onChangeText={setProfileName}
                placeholder="Full name"
                placeholderTextColor={COLORS.muted}
              />
            ) : (
              <Text style={styles.detailValue}>{user.name}</Text>
            )}

            <View style={styles.divider} />
            <Text style={styles.fieldLabel}>Email</Text>
            <Text style={styles.detailValue}>{user.email}</Text>

            <View style={styles.divider} />
            <Text style={styles.fieldLabel}>Phone</Text>
            {editing ? (
              <TextInput
                style={styles.input}
                value={profilePhone}
                onChangeText={setProfilePhone}
                placeholder="Phone number"
                placeholderTextColor={COLORS.muted}
                keyboardType="phone-pad"
              />
            ) : (
              <Text style={styles.detailValue}>{user.phone || 'Not provided'}</Text>
            )}
          </View>

          {editing ? (
            <View style={styles.buttonRow}>
              <Pressable
                style={[styles.secondaryButton, styles.flexButton]}
                onPress={() => {
                  setEditing(false);
                  setProfileName(user.name || '');
                  setProfilePhone(user.phone || '');
                  setFormError('');
                }}
              >
                <Text style={styles.secondaryButtonText}>Cancel</Text>
              </Pressable>
              <Pressable
                style={[styles.primaryButton, styles.flexButton]}
                onPress={saveProfile}
                disabled={authLoading}
              >
                <Text style={styles.primaryButtonText}>{authLoading ? 'Saving...' : 'Save'}</Text>
              </Pressable>
            </View>
          ) : (
            <Pressable style={styles.primaryButton} onPress={() => setEditing(true)}>
              <Text style={styles.primaryButtonText}>Edit Profile</Text>
            </Pressable>
          )}

          <Pressable
            style={styles.logoutButton}
            onPress={onLogout}
            disabled={authLoading}
          >
            <Text style={styles.logoutText}>Log out</Text>
          </Pressable>
        </ScrollView>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.authHeader}>
        <Text style={styles.logo}>CRAVE<Text style={styles.logoDot}>.</Text></Text>
        <Text style={styles.authSubtitle}>CUSTOMER ACCOUNT</Text>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.authContent}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.segmented}>
          <Pressable
            style={[styles.segment, mode === 'login' && styles.segmentActive]}
            onPress={() => switchMode('login')}
          >
            <Text style={[styles.segmentText, mode === 'login' && styles.segmentTextActive]}>Login</Text>
          </Pressable>
          <Pressable
            style={[styles.segment, mode === 'signup' && styles.segmentActive]}
            onPress={() => switchMode('signup')}
          >
            <Text style={[styles.segmentText, mode === 'signup' && styles.segmentTextActive]}>Sign Up</Text>
          </Pressable>
        </View>

        <Text style={styles.authHeading}>{mode === 'login' ? 'Welcome back.' : 'Create account.'}</Text>

        {formError ? <Text style={styles.errorText}>{formError}</Text> : null}
        {authError ? <Text style={styles.errorText}>{authError}</Text> : null}

        {mode === 'signup' ? (
          <TextInput
            style={styles.input}
            value={name}
            onChangeText={setName}
            placeholder="Full name"
            placeholderTextColor={COLORS.muted}
            autoCapitalize="words"
          />
        ) : null}

        <TextInput
          style={styles.input}
          value={email}
          onChangeText={setEmail}
          placeholder="Email address"
          placeholderTextColor={COLORS.muted}
          keyboardType="email-address"
          autoCapitalize="none"
        />

        {mode === 'signup' ? (
          <TextInput
            style={styles.input}
            value={phone}
            onChangeText={setPhone}
            placeholder="Phone number (optional)"
            placeholderTextColor={COLORS.muted}
            keyboardType="phone-pad"
          />
        ) : null}

        <TextInput
          style={styles.input}
          value={password}
          onChangeText={setPassword}
          placeholder="Password"
          placeholderTextColor={COLORS.muted}
          secureTextEntry
        />

        {mode === 'signup' ? (
          <TextInput
            style={styles.input}
            value={confirmPassword}
            onChangeText={setConfirmPassword}
            placeholder="Confirm password"
            placeholderTextColor={COLORS.muted}
            secureTextEntry
          />
        ) : null}

        <Pressable
          style={[styles.primaryButton, authLoading && styles.buttonDisabled]}
          onPress={submitAuth}
          disabled={authLoading}
        >
          <Text style={styles.primaryButtonText}>
            {authLoading
              ? 'Please wait...'
              : mode === 'login'
                ? 'Login'
                : 'Create account'}
          </Text>
        </Pressable>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  authHeader: { paddingHorizontal: 20, paddingTop: 20 },
  logo: { color: COLORS.cream, fontSize: 28, fontWeight: '900', letterSpacing: 2 },
  logoDot: { color: COLORS.amber },
  authSubtitle: { color: COLORS.muted, fontSize: 9, letterSpacing: 2, marginTop: 4 },
  authContent: { paddingHorizontal: 20, paddingTop: 24, paddingBottom: 35 },
  segmented: { flexDirection: 'row', backgroundColor: COLORS.card, borderRadius: 12, padding: 4, marginBottom: 24 },
  segment: { flex: 1, alignItems: 'center', paddingVertical: 10, borderRadius: 9 },
  segmentActive: { backgroundColor: COLORS.amber },
  segmentText: { color: COLORS.muted, fontSize: 12, fontWeight: '700' },
  segmentTextActive: { color: COLORS.background },
  authHeading: { color: COLORS.cream, fontSize: 32, fontWeight: '800', marginBottom: 18 },
  input: { height: 52, borderRadius: 12, backgroundColor: COLORS.card, color: COLORS.cream, paddingHorizontal: 15, marginBottom: 10 },
  errorText: { color: '#E79282', fontSize: 12, marginBottom: 12 },
  primaryButton: { height: 54, borderRadius: 12, backgroundColor: COLORS.amber, alignItems: 'center', justifyContent: 'center', marginTop: 8 },
  buttonDisabled: { opacity: 0.65 },
  primaryButtonText: { color: COLORS.background, fontSize: 13, fontWeight: '800', letterSpacing: 1 },
  profileHeader: { alignItems: 'center', paddingTop: 28, paddingBottom: 18 },
  avatar: { width: 76, height: 76, borderRadius: 38, backgroundColor: COLORS.amber, alignItems: 'center', justifyContent: 'center', marginBottom: 10 },
  avatarText: { color: COLORS.background, fontSize: 32, fontWeight: '900' },
  logoName: { color: COLORS.cream, fontSize: 22, fontWeight: '800' },
  profileRole: { color: COLORS.amber, fontSize: 9, letterSpacing: 2, marginTop: 5 },
  profileContent: { paddingHorizontal: 20, paddingBottom: 35 },
  detailsCard: { backgroundColor: COLORS.card, borderRadius: 16, padding: 16, marginBottom: 12 },
  fieldLabel: { color: COLORS.muted, fontSize: 10, letterSpacing: 1, marginBottom: 5 },
  detailValue: { color: COLORS.cream, fontSize: 15, fontWeight: '700' },
  divider: { height: 1, backgroundColor: '#45443F', marginVertical: 14 },
  buttonRow: { flexDirection: 'row' },
  flexButton: { flex: 1, marginHorizontal: 4 },
  secondaryButton: { height: 54, borderRadius: 12, borderWidth: 1, borderColor: '#45443F', alignItems: 'center', justifyContent: 'center', marginTop: 8 },
  secondaryButtonText: { color: COLORS.cream, fontSize: 13, fontWeight: '700' },
  logoutButton: { height: 48, borderRadius: 12, borderWidth: 1, borderColor: '#8B5B54', alignItems: 'center', justifyContent: 'center', marginTop: 12 },
  logoutText: { color: '#E79282', fontSize: 13, fontWeight: '700' },
});
