import React, { useState } from 'react';
import { Platform, Pressable, Text, View } from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { C } from '../lib/theme';

const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export const parseISO = (s: string) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };

export function DateField({ label, value, min, onChange }: { label: string; value: string; min?: string; onChange: (v: string) => void }) {
  const [open, setOpen] = useState(false);
  const box = { borderWidth: 1, borderColor: C.line, borderRadius: 12, backgroundColor: C.white, paddingHorizontal: 14, paddingVertical: 12, minHeight: 48, justifyContent: 'center' as const };
  return (
    <View style={{ flex: 1, marginTop: 14 }}>
      <Text style={{ fontSize: 14, fontWeight: '500', marginBottom: 6, color: C.ink }}>{label}</Text>
      {Platform.OS === 'web' ? (
        // @ts-ignore web-only element for the browser test build
        React.createElement('input', { type: 'date', value, min, 'aria-label': label, onChange: (e: any) => onChange(e.target.value), style: { ...box, fontSize: 16, width: '100%', boxSizing: 'border-box' } })
      ) : (
        <>
          <Pressable accessibilityRole="button" accessibilityLabel={`${label} date`} onPress={() => setOpen(true)} style={box}>
            <Text style={{ fontSize: 16, color: value ? C.ink : C.gray }}>{value || 'Select date'}</Text>
          </Pressable>
          {open && (
            <DateTimePicker value={value ? parseISO(value) : new Date()} mode="date" minimumDate={min ? parseISO(min) : new Date()}
              onChange={(e, d) => { setOpen(Platform.OS === 'ios'); if (e.type !== 'dismissed' && d) onChange(iso(d)); if (Platform.OS === 'ios' && e.type === 'set') setOpen(false); }} />
          )}
        </>
      )}
    </View>
  );
}
export const todayISO = () => iso(new Date());
