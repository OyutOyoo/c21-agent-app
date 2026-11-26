import { useCallback, useState } from 'react';
import { Linking, Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useFocusEffect } from 'expo-router';
import { api, fmtDate, fmtMoney } from '../../lib/api';
import { useAuth } from '../../lib/auth';
import { L } from '../../lib/labels';
import { C } from '../../lib/theme';
import { Button, ErrorText } from '../../components/ui';

function Breakdown({ title, data, labels }) {
  const total = Object.values(data).reduce((a, b) => a + b, 0);
  return (
    <View style={s.card}>
      <Text style={s.h3}>
        {title} <Text style={s.muted}>({total})</Text>
      </Text>
      {Object.entries(labels).map(([k, label]) => (
        <View key={k} style={s.barRow}>
          <Text style={{ width: 120 }} numberOfLines={1}>{label}</Text>
          <View style={s.bar}>
            <View style={[s.barFill, { width: total ? `${((data[k] || 0) / total) * 100}%` : 0 }]} />
          </View>
          <Text style={{ width: 28, textAlign: 'right', fontWeight: '700' }}>{data[k] || 0}</Text>
        </View>
      ))}
    </View>
  );
}

export default function Dashboard() {
  const { user, logout } = useAuth();
  const [d, setD] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    try {
      setD(await api('/dashboard'));
      setError('');
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, []);
  useFocusEffect(
    useCallback(() => {
      load();
    }, [load])
  );

  return (
    <ScrollView style={{ backgroundColor: C.bg }} contentContainerStyle={{ padding: 12, gap: 12 }} refreshControl={<RefreshControl refreshing={loading} onRefresh={load} />}>
      <View style={s.hello}>
        <View>
          <Text style={{ fontSize: 18, fontWeight: '700' }}>Сайн байна уу, {user?.name}</Text>
          <Text style={s.muted}>{L.role[user?.role]}</Text>
        </View>
        <Button title="Гарах" variant="secondary" onPress={logout} style={{ paddingVertical: 8 }} />
      </View>
      <ErrorText>{error}</ErrorText>
      {d && (
        <>
          <View style={s.stats}>
            <Stat label="Хаасан хэлцэл (сар)" value={d.thisMonth.dealsWon} />
            <Stat label="Идэвхтэй зар" value={d.propertiesByStatus.active || 0} />
            <Stat label="Борлуулалт (сар)" value={fmtMoney(d.thisMonth.volume)} />
            <Stat label="Шимтгэл (сар)" value={fmtMoney(d.thisMonth.commission)} />
          </View>
          <View style={s.card}>
            <Text style={s.h3}>Ойрын 7 хоногийн үзлэг</Text>
            {d.upcomingShowings.length === 0 && <Text style={s.muted}>Товлосон үзлэг алга</Text>}
            {d.upcomingShowings.map((sh) => (
              <View key={sh._id} style={s.showRow}>
                <View style={{ flex: 1 }}>
                  <Text style={{ fontWeight: '700' }}>{fmtDate(sh.scheduledAt)}</Text>
                  <Text>{sh.property?.title}</Text>
                  <Text style={s.muted}>{sh.client?.name}</Text>
                </View>
                {!!sh.client?.phone && (
                  <Pressable onPress={() => Linking.openURL(`tel:${sh.client.phone}`)} style={s.call}>
                    <Text style={{ fontSize: 18 }}>📞</Text>
                  </Pressable>
                )}
              </View>
            ))}
          </View>
          <Breakdown title="Хэлцлийн шат" data={d.dealsByStage} labels={L.dealStage} />
          <Breakdown title="Харилцагчид" data={d.clientsByStatus} labels={L.clientStatus} />
          <Breakdown title="Үл хөдлөх" data={d.propertiesByStatus} labels={L.propertyStatus} />
        </>
      )}
    </ScrollView>
  );
}

function Stat({ label, value }) {
  return (
    <View style={s.stat}>
      <Text style={s.muted} numberOfLines={1}>{label}</Text>
      <Text style={{ fontSize: 18, fontWeight: '800' }} numberOfLines={1} adjustsFontSizeToFit>{value}</Text>
    </View>
  );
}

const s = StyleSheet.create({
  hello: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  muted: { color: C.muted },
  stats: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  stat: { flexBasis: '47%', flexGrow: 1, backgroundColor: '#fff', borderRadius: 10, padding: 12, borderTopWidth: 3, borderTopColor: C.gold },
  card: { backgroundColor: '#fff', borderRadius: 10, padding: 14 },
  h3: { fontSize: 16, fontWeight: '700', marginBottom: 8 },
  barRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginVertical: 4 },
  bar: { flex: 1, height: 8, backgroundColor: '#f0eee8', borderRadius: 4, overflow: 'hidden' },
  barFill: { height: '100%', backgroundColor: C.gold },
  showRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: C.line },
  call: { padding: 8, borderRadius: 999, backgroundColor: '#f0eee8' },
});
