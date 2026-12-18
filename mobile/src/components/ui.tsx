import React from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, TextInput, TextInputProps, View, ViewStyle } from 'react-native';
import { C } from '../lib/theme';

export function Button({ title, onPress, kind = 'primary', disabled, loading, style }: {
  title: string; onPress: () => void; kind?: 'primary' | 'sage' | 'ghost' | 'danger'; disabled?: boolean; loading?: boolean; style?: ViewStyle;
}) {
  const bg = kind === 'primary' ? C.accent : kind === 'sage' ? C.sage : C.white;
  const fg = kind === 'ghost' ? C.sageDark : kind === 'danger' ? C.bad : C.white;
  const border = kind === 'ghost' ? C.line : kind === 'danger' ? C.bad : 'transparent';
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={title} onPress={onPress} disabled={disabled || loading}
      style={({ pressed }) => [s.btn, { backgroundColor: bg, borderColor: border, opacity: disabled || loading ? 0.55 : pressed ? 0.85 : 1 }, style]}>
      {loading ? <ActivityIndicator color={fg} /> : <Text style={[s.btnText, { color: fg }]}>{title}</Text>}
    </Pressable>
  );
}
export function Field({ label, ...p }: TextInputProps & { label: string }) {
  return (
    <View style={{ marginTop: 14 }}>
      <Text style={s.label}>{label}</Text>
      <TextInput placeholderTextColor={C.gray} {...p} style={[s.input, p.multiline && { minHeight: 90, textAlignVertical: 'top' }]} accessibilityLabel={label} />
    </View>
  );
}
export const Note = ({ children }: { children: React.ReactNode }) => (
  <View style={s.note}><Text style={{ color: C.sageDark, fontSize: 14 }}>{children}</Text></View>
);
export const Empty = ({ icon, text }: { icon: string; text: string }) => (
  <View style={{ alignItems: 'center', padding: 36 }}>
    <Text style={{ fontSize: 44 }}>{icon}</Text>
    <Text style={{ color: C.gray, textAlign: 'center', marginTop: 8, fontSize: 15 }}>{text}</Text>
  </View>
);
export const H2 = ({ children }: { children: React.ReactNode }) => <Text style={s.h2}>{children}</Text>;
export const Muted = ({ children, style }: { children: React.ReactNode; style?: object }) => <Text style={[{ color: C.gray, fontSize: 14 }, style]}>{children}</Text>;

const s = StyleSheet.create({
  btn: { minHeight: 48, borderRadius: 12, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 16, borderWidth: 1, marginTop: 10 },
  btnText: { fontSize: 16, fontWeight: '600' },
  label: { fontSize: 14, fontWeight: '500', color: C.ink, marginBottom: 6 },
  input: { borderWidth: 1, borderColor: C.line, borderRadius: 12, backgroundColor: C.white, paddingHorizontal: 14, paddingVertical: 12, fontSize: 16, color: C.ink },
  note: { backgroundColor: C.sageLight, borderRadius: 12, padding: 12, marginVertical: 14 },
  h2: { fontSize: 26, color: C.ink, marginTop: 4, marginBottom: 6, fontWeight: '600' },
});
