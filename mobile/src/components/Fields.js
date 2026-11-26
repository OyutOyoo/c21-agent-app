import { useEffect, useState } from 'react';
import { FlatList, Modal, Platform, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import DateTimePicker, { DateTimePickerAndroid } from '@react-native-community/datetimepicker';
import { api, fmtDate } from '../lib/api';
import { C } from '../lib/theme';
import { Button } from './ui';

function Picker({ visible, title, options, onPick, onClose }) {
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <Pressable style={s.backdrop} onPress={onClose} />
      <View style={s.sheet}>
        <Text style={s.sheetTitle}>{title}</Text>
        <FlatList
          data={options}
          keyExtractor={(o) => o.value}
          style={{ maxHeight: 420 }}
          renderItem={({ item }) => (
            <Pressable style={s.option} onPress={() => onPick(item.value)}>
              <Text style={{ fontSize: 16 }}>{item.label}</Text>
            </Pressable>
          )}
          ListEmptyComponent={<Text style={{ color: C.muted, padding: 12 }}>Хоосон байна. Эхлээд нэмнэ үү.</Text>}
        />
        <Button title="Хаах" variant="secondary" onPress={onClose} style={{ marginTop: 8 }} />
      </View>
    </Modal>
  );
}

function SelectField({ field, value, onChange, options }) {
  const [open, setOpen] = useState(false);
  const current = options.find((o) => o.value === value);
  return (
    <>
      <Pressable style={s.input} onPress={() => setOpen(true)}>
        <Text style={{ fontSize: 15, color: current ? C.ink : C.muted }}>{current ? current.label : '-- сонгох --'}</Text>
      </Pressable>
      <Picker
        visible={open}
        title={field.label}
        options={options}
        onClose={() => setOpen(false)}
        onPick={(v) => {
          onChange(v);
          setOpen(false);
        }}
      />
    </>
  );
}

function RefField({ field, value, onChange }) {
  const [options, setOptions] = useState([]);
  useEffect(() => {
    api(`${field.ref}?limit=100`)
      .then((r) => setOptions(r.items.map((o) => ({ value: o._id, label: o[field.refLabel] }))))
      .catch(() => {});
  }, [field.ref, field.refLabel]);
  const id = value && typeof value === 'object' ? value._id : value;
  return <SelectField field={field} value={id} onChange={onChange} options={options} />;
}

function DateTimeField({ value, onChange }) {
  const [iosOpen, setIosOpen] = useState(false);
  const date = value ? new Date(value) : new Date();

  const openPicker = () => {
    if (Platform.OS === 'android') {
      DateTimePickerAndroid.open({
        value: date,
        mode: 'date',
        onChange: (e, d) => {
          if (e.type !== 'set' || !d) return;
          DateTimePickerAndroid.open({
            value: d,
            mode: 'time',
            is24Hour: true,
            onChange: (e2, t) => {
              if (e2.type === 'set' && t) onChange(t.toISOString());
            },
          });
        },
      });
    } else {
      setIosOpen(true);
    }
  };

  return (
    <>
      <Pressable style={s.input} onPress={openPicker}>
        <Text style={{ fontSize: 15, color: value ? C.ink : C.muted }}>{value ? fmtDate(value) : 'Огноо, цаг сонгох'}</Text>
      </Pressable>
      {iosOpen && (
        <View>
          <DateTimePicker value={date} mode="datetime" display="inline" onChange={(_e, d) => d && onChange(d.toISOString())} />
          <Button title="Болсон" variant="secondary" onPress={() => setIosOpen(false)} />
        </View>
      )}
    </>
  );
}

/** Renders one input for a field config. */
export function Field({ field, value, onChange }) {
  let input;
  if (field.type === 'select') {
    const options = Object.entries(field.options).map(([k, v]) => ({ value: k, label: v }));
    input = <SelectField field={field} value={value ?? field.default} onChange={onChange} options={options} />;
  } else if (field.type === 'ref') {
    input = <RefField field={field} value={value} onChange={onChange} />;
  } else if (field.type === 'datetime') {
    input = <DateTimeField value={value} onChange={onChange} />;
  } else {
    const text = Array.isArray(value) ? value.join(', ') : value == null ? '' : String(value);
    input = (
      <TextInput
        style={[s.input, field.type === 'textarea' && { minHeight: 80, textAlignVertical: 'top' }]}
        value={text}
        onChangeText={onChange}
        multiline={field.type === 'textarea'}
        keyboardType={field.type === 'number' ? 'numeric' : field.type === 'phone' ? 'phone-pad' : field.type === 'email' ? 'email-address' : 'default'}
        autoCapitalize={field.type === 'email' ? 'none' : 'sentences'}
        placeholderTextColor={C.muted}
      />
    );
  }
  return (
    <View style={{ marginBottom: 12 }}>
      <Text style={s.label}>
        {field.label}
        {field.required ? ' *' : ''}
      </Text>
      {input}
    </View>
  );
}

const s = StyleSheet.create({
  label: { color: C.muted, fontSize: 13, marginBottom: 4 },
  input: { backgroundColor: '#fff', borderWidth: 1, borderColor: C.line, borderRadius: 8, padding: 11, fontSize: 15, color: C.ink },
  backdrop: { flex: 1, backgroundColor: '#0006' },
  sheet: { backgroundColor: '#fff', padding: 16, paddingBottom: 32, borderTopLeftRadius: 16, borderTopRightRadius: 16 },
  sheetTitle: { fontSize: 17, fontWeight: '700', marginBottom: 8 },
  option: { paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: C.line },
});
