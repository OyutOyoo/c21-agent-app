import { useCallback, useEffect, useState } from 'react';
import { FlatList, Image, Linking, Pressable, RefreshControl, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { api } from '../lib/api';
import { RESOURCES } from '../lib/resources';
import { C } from '../lib/theme';
import { Badge, Chip, Empty, ErrorText } from './ui';

/** Searchable, filterable, paginated list for one resource. Tap opens detail/edit. */
export default function ResourceList({ resource }) {
  const cfg = RESOURCES[resource];
  const [items, setItems] = useState([]);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [q, setQ] = useState('');
  const [debouncedQ, setDebouncedQ] = useState('');
  const [filter, setFilter] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const load = useCallback(
    async (p = 1) => {
      setLoading(true);
      try {
        const qs = new URLSearchParams({ page: String(p), limit: '20' });
        if (debouncedQ) qs.set('q', debouncedQ);
        if (filter) qs.set(cfg.filter.name, filter);
        const r = await api(`${cfg.endpoint}?${qs}`);
        setItems((prev) => (p === 1 ? r.items : [...prev, ...r.items]));
        setPage(r.page);
        setPages(r.pages);
        setError('');
      } catch (e) {
        setError(e.message);
      } finally {
        setLoading(false);
      }
    },
    [cfg, debouncedQ, filter]
  );

  useEffect(() => {
    const t = setTimeout(() => setDebouncedQ(q.trim()), 350);
    return () => clearTimeout(t);
  }, [q]);

  // Loads on focus (e.g. after saving a form) and whenever the search/filter changes.
  useFocusEffect(
    useCallback(() => {
      load(1);
    }, [load])
  );

  const open = (row) =>
    cfg.detail
      ? router.push({ pathname: '/client/[id]', params: { id: row._id } })
      : router.push({ pathname: '/form/[resource]', params: { resource, id: row._id } });

  return (
    <View style={s.wrap}>
      {cfg.search && (
        <TextInput style={s.search} placeholder={cfg.search} value={q} onChangeText={setQ} placeholderTextColor={C.muted} />
      )}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={s.chips} contentContainerStyle={{ paddingHorizontal: 12 }}>
        <Chip label="Бүгд" active={!filter} onPress={() => setFilter('')} />
        {Object.entries(cfg.filter.options).map(([k, v]) => (
          <Chip key={k} label={v} active={filter === k} onPress={() => setFilter(k)} />
        ))}
      </ScrollView>
      <View style={{ paddingHorizontal: 12 }}>
        <ErrorText>{error}</ErrorText>
      </View>
      <FlatList
        data={items}
        keyExtractor={(r) => r._id}
        contentContainerStyle={{ padding: 12, paddingBottom: 90 }}
        refreshControl={<RefreshControl refreshing={loading} onRefresh={() => load(1)} />}
        onEndReached={() => !loading && page < pages && load(page + 1)}
        onEndReachedThreshold={0.4}
        ListEmptyComponent={!loading && <Empty />}
        renderItem={({ item }) => {
          const it = cfg.item(item);
          return (
            <Pressable style={({ pressed }) => [s.card, pressed && { opacity: 0.7 }]} onPress={() => open(item)}>
              {it.image ? <Image source={{ uri: it.image }} style={s.img} /> : null}
              <View style={{ flex: 1 }}>
                <Text style={s.title} numberOfLines={1}>{it.title}</Text>
                {!!it.subtitle && <Text style={s.sub} numberOfLines={2}>{it.subtitle}</Text>}
                <View style={s.row}>
                  <Badge status={it.status} label={it.statusLabel} />
                  {!!it.right && <Text style={s.right}>{it.right}</Text>}
                </View>
              </View>
              {!!it.phone && (
                <Pressable hitSlop={8} onPress={() => Linking.openURL(`tel:${it.phone}`)} style={s.call}>
                  <Text style={{ fontSize: 18 }}>📞</Text>
                </Pressable>
              )}
            </Pressable>
          );
        }}
      />
      <Pressable style={s.fab} onPress={() => router.push({ pathname: '/form/[resource]', params: { resource } })}>
        <Text style={s.fabText}>＋</Text>
      </Pressable>
    </View>
  );
}

const s = StyleSheet.create({
  wrap: { flex: 1, backgroundColor: C.bg },
  search: { margin: 12, marginBottom: 6, backgroundColor: '#fff', borderWidth: 1, borderColor: C.line, borderRadius: 8, padding: 10, fontSize: 15 },
  chips: { flexGrow: 0, paddingVertical: 6 },
  card: { flexDirection: 'row', gap: 10, backgroundColor: C.card, borderRadius: 10, padding: 12, marginBottom: 10, alignItems: 'center' },
  img: { width: 64, height: 64, borderRadius: 6, backgroundColor: C.line },
  title: { fontSize: 16, fontWeight: '600', color: C.ink },
  sub: { color: C.muted, marginTop: 2 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 6 },
  right: { fontWeight: '700', color: C.ink },
  call: { padding: 8, borderRadius: 999, backgroundColor: '#f0eee8' },
  fab: { position: 'absolute', right: 20, bottom: 24, width: 56, height: 56, borderRadius: 28, backgroundColor: C.gold, alignItems: 'center', justifyContent: 'center', elevation: 4, shadowColor: '#000', shadowOpacity: 0.2, shadowRadius: 4, shadowOffset: { width: 0, height: 2 } },
  fabText: { fontSize: 28, color: C.ink, marginTop: -2 },
});
