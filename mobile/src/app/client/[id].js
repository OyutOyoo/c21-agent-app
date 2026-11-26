import { useCallback, useState } from 'react';
import { ActivityIndicator, Linking, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { api, fmtDate, fmtMoney } from '../../lib/api';
import { L } from '../../lib/labels';
import { C } from '../../lib/theme';
import { Badge, Button, ErrorText } from '../../components/ui';

export default function ClientDetail() {
  const { id } = useLocalSearchParams();
  const [c, setC] = useState(null);
  const [text, setText] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useFocusEffect(
    useCallback(() => {
      api(`/clients/${id}`).then(setC).catch((e) => setError(e.message));
    }, [id])
  );

  const addNote = async () => {
    if (!text.trim()) return;
    setBusy(true);
    try {
      setC(await api(`/clients/${id}/notes`, { method: 'POST', body: { text: text.trim() } }));
      setText('');
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  };

  if (!c) return error ? <ErrorText>{error}</ErrorText> : <ActivityIndicator style={{ marginTop: 40 }} />;

  return (
    <ScrollView contentContainerStyle={{ padding: 16, gap: 12 }} keyboardShouldPersistTaps="handled">
      <View style={s.card}>
        <Text style={s.name}>{c.name}</Text>
        <Badge status={c.status} label={L.clientStatus[c.status]} />
        <Text style={s.line}>{L.clientType[c.type]}{c.source ? ` · ${c.source}` : ''}</Text>
        {!!c.email && <Text style={s.line}>{c.email}</Text>}
        {!!(c.budgetMin || c.budgetMax) && (
          <Text style={s.line}>Төсөв: {fmtMoney(c.budgetMin || 0)} – {fmtMoney(c.budgetMax)}</Text>
        )}
        {!!c.preferences && <Text style={[s.line, { color: C.ink }]}>{c.preferences}</Text>}
        <View style={s.actions}>
          <Button title="📞 Залгах" onPress={() => Linking.openURL(`tel:${c.phone}`)} style={{ flex: 1 }} />
          <Button title="💬 SMS" variant="secondary" onPress={() => Linking.openURL(`sms:${c.phone}`)} style={{ flex: 1 }} />
        </View>
        <Button title="Засах" variant="secondary" onPress={() => router.push({ pathname: '/form/[resource]', params: { resource: 'clients', id } })} />
      </View>

      <View style={s.card}>
        <Text style={s.h3}>Тэмдэглэл</Text>
        <TextInput style={s.input} value={text} onChangeText={setText} placeholder="Ярьсан зүйл, дараагийн алхам..." multiline placeholderTextColor={C.muted} />
        <Button title="Нэмэх" onPress={addNote} loading={busy} />
        <ErrorText>{error}</ErrorText>
        {[...c.notes].reverse().map((n) => (
          <View key={n._id} style={s.note}>
            <Text style={{ color: C.muted, fontSize: 12 }}>{fmtDate(n.createdAt)}</Text>
            <Text>{n.text}</Text>
          </View>
        ))}
      </View>
    </ScrollView>
  );
}

const s = StyleSheet.create({
  card: { backgroundColor: '#fff', borderRadius: 10, padding: 14, gap: 8 },
  name: { fontSize: 22, fontWeight: '800' },
  line: { color: C.muted },
  actions: { flexDirection: 'row', gap: 10, marginTop: 4 },
  h3: { fontSize: 16, fontWeight: '700' },
  input: { borderWidth: 1, borderColor: C.line, borderRadius: 8, padding: 10, minHeight: 60, textAlignVertical: 'top', color: C.ink },
  note: { borderLeftWidth: 3, borderLeftColor: C.gold, paddingLeft: 10, paddingVertical: 4, backgroundColor: '#faf9f6' },
});
