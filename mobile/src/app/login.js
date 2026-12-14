import { useState } from 'react';
import { Image, KeyboardAvoidingView, Platform, StyleSheet, Text, TextInput, View } from 'react-native';
import { Redirect } from 'expo-router';
import { useAuth } from '../lib/auth';
import { API_URL } from '../lib/api';
import { C } from '../lib/theme';
import { Button, ErrorText } from '../components/ui';

export default function Login() {
  const { user, login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  if (user) return <Redirect href="/" />;

  const submit = async () => {
    setError('');
    setBusy(true);
    try {
      await login(email.trim(), password);
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <KeyboardAvoidingView style={s.wrap} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <View style={s.card}>
        <Image source={require('../../assets/logo.png')} style={s.logo} resizeMode="contain" accessibilityLabel="C21 лого" />
        <Text style={s.brand}>
          C21 <Text style={{ color: C.gold, fontWeight: '400' }}>Agent</Text>
        </Text>
        <Text style={s.muted}>Агентын системд нэвтрэх</Text>
        <TextInput style={s.input} placeholder="И-мэйл" autoCapitalize="none" keyboardType="email-address" value={email} onChangeText={setEmail} placeholderTextColor={C.muted} />
        <TextInput style={s.input} placeholder="Нууц үг" secureTextEntry value={password} onChangeText={setPassword} placeholderTextColor={C.muted} onSubmitEditing={submit} />
        <ErrorText>{error}</ErrorText>
        <Button title="Нэвтрэх" onPress={submit} loading={busy} />
        <Text style={[s.muted, { fontSize: 11, marginTop: 14, textAlign: 'center' }]}>Сервер: {API_URL}</Text>
      </View>
    </KeyboardAvoidingView>
  );
}

const s = StyleSheet.create({
  wrap: { flex: 1, backgroundColor: C.ink, justifyContent: 'center', padding: 20 },
  card: { backgroundColor: '#fff', borderRadius: 14, padding: 22, gap: 10 },
  logo: { width: 72, height: 92, alignSelf: 'center', marginBottom: 4 },
  brand: { fontSize: 32, fontWeight: '800', color: C.ink, textAlign: 'center' },
  muted: { color: C.muted, marginBottom: 6, textAlign: 'center' },
  input: { borderWidth: 1, borderColor: C.line, borderRadius: 8, padding: 12, fontSize: 16, color: C.ink },
});
