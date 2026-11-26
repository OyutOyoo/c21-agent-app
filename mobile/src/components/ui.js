import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { C } from '../lib/theme';
import { statusColor } from '../lib/labels';

export function Button({ title, onPress, variant = 'primary', loading, disabled, style }) {
  const secondary = variant === 'secondary';
  const danger = variant === 'danger';
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled || loading}
      style={({ pressed }) => [
        s.btn,
        secondary && s.btnSecondary,
        danger && s.btnDanger,
        (pressed || disabled) && { opacity: 0.6 },
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={secondary ? C.ink : '#fff'} />
      ) : (
        <Text style={[s.btnText, secondary && { color: C.ink }]}>{title}</Text>
      )}
    </Pressable>
  );
}

export function Badge({ status, label }) {
  const [bg, fg] = statusColor(status);
  return (
    <View style={[s.badge, { backgroundColor: bg }]}>
      <Text style={[s.badgeText, { color: fg }]}>{label}</Text>
    </View>
  );
}

export function Chip({ label, active, onPress }) {
  return (
    <Pressable onPress={onPress} style={[s.chip, active && s.chipActive]}>
      <Text style={[s.chipText, active && { color: '#fff' }]}>{label}</Text>
    </Pressable>
  );
}

export function ErrorText({ children }) {
  if (!children) return null;
  return <Text style={s.error}>{children}</Text>;
}

export function Empty({ text = 'Мэдээлэл алга' }) {
  return <Text style={s.empty}>{text}</Text>;
}

const s = StyleSheet.create({
  btn: { backgroundColor: C.ink, borderRadius: 8, paddingVertical: 13, paddingHorizontal: 16, alignItems: 'center' },
  btnSecondary: { backgroundColor: '#fff', borderWidth: 1, borderColor: C.line },
  btnDanger: { backgroundColor: C.danger },
  btnText: { color: '#fff', fontWeight: '600', fontSize: 15 },
  badge: { borderRadius: 999, paddingHorizontal: 8, paddingVertical: 3, alignSelf: 'flex-start' },
  badgeText: { fontSize: 12, fontWeight: '600' },
  chip: { borderWidth: 1, borderColor: C.line, backgroundColor: '#fff', borderRadius: 999, paddingHorizontal: 12, paddingVertical: 6, marginRight: 6 },
  chipActive: { backgroundColor: C.ink, borderColor: C.ink },
  chipText: { fontSize: 13, color: C.ink },
  error: { color: C.danger, backgroundColor: '#fde8e6', padding: 10, borderRadius: 8, marginVertical: 8 },
  empty: { textAlign: 'center', color: C.muted, marginTop: 40 },
});
