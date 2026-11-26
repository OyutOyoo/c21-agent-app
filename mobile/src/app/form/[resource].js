import { useEffect, useLayoutEffect, useState } from 'react';
import { ActivityIndicator, Alert, KeyboardAvoidingView, Platform, ScrollView, View } from 'react-native';
import { router, useLocalSearchParams, useNavigation } from 'expo-router';
import { api } from '../../lib/api';
import { RESOURCES } from '../../lib/resources';
import { Field } from '../../components/Fields';
import { Button, ErrorText } from '../../components/ui';

const getPath = (obj, path) => path.split('.').reduce((o, k) => (o == null ? o : o[k]), obj);
function setPath(obj, path, value) {
  const keys = path.split('.');
  const copy = { ...obj };
  let cur = copy;
  keys.slice(0, -1).forEach((k) => {
    cur[k] = { ...(cur[k] || {}) };
    cur = cur[k];
  });
  cur[keys.at(-1)] = value;
  return copy;
}

/** Create (no id) or edit (id) form for any resource in RESOURCES. */
export default function FormScreen() {
  const { resource, id } = useLocalSearchParams();
  const cfg = RESOURCES[resource];
  const navigation = useNavigation();
  const [data, setData] = useState({});
  const [loading, setLoading] = useState(!!id);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useLayoutEffect(() => {
    navigation.setOptions({ title: id ? 'Засах' : cfg?.newLabel });
  }, [navigation, id, cfg]);

  useEffect(() => {
    if (!id) return;
    api(`${cfg.endpoint}/${id}`)
      .then(setData)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [id, cfg]);

  if (!cfg) return <ErrorText>Буруу хуудас</ErrorText>;
  if (loading) return <ActivityIndicator style={{ marginTop: 40 }} />;

  const save = async () => {
    setError('');
    let body = {};
    for (const f of cfg.fields) {
      let v = getPath(data, f.name);
      if (v && typeof v === 'object' && v._id) v = v._id;
      if (v === undefined && f.default) v = f.default;
      if (f.type === 'number') v = v === '' || v == null ? undefined : Number(String(v).replace(/[^\d.]/g, ''));
      if (f.type === 'list' && typeof v === 'string') v = v.split(',').map((x) => x.trim()).filter(Boolean);
      if (f.required && (v === undefined || v === '' || Number.isNaN(v))) {
        setError(`"${f.label}" талбарыг бөглөнө үү`);
        return;
      }
      if (v !== undefined) body = setPath(body, f.name, v);
    }
    setSaving(true);
    try {
      if (id) await api(`${cfg.endpoint}/${id}`, { method: 'PATCH', body });
      else await api(cfg.endpoint, { method: 'POST', body });
      router.back();
    } catch (e) {
      setError(e.message);
    } finally {
      setSaving(false);
    }
  };

  const remove = () =>
    Alert.alert('Устгах уу?', 'Энэ үйлдлийг буцаах боломжгүй.', [
      { text: 'Болих', style: 'cancel' },
      {
        text: 'Устгах',
        style: 'destructive',
        onPress: async () => {
          try {
            await api(`${cfg.endpoint}/${id}`, { method: 'DELETE' });
            router.back();
          } catch (e) {
            setError(e.message);
          }
        },
      },
    ]);

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 40 }} keyboardShouldPersistTaps="handled">
        {cfg.fields.map((f) => (
          <Field key={f.name} field={f} value={getPath(data, f.name)} onChange={(v) => setData((d) => setPath(d, f.name, v))} />
        ))}
        <ErrorText>{error}</ErrorText>
        <View style={{ gap: 10, marginTop: 8 }}>
          <Button title="Хадгалах" onPress={save} loading={saving} />
          {!!id && <Button title="Устгах" variant="danger" onPress={remove} />}
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
