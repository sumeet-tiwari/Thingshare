import React, { useEffect, useMemo, useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, Text, View } from 'react-native';
import { Link, useLocalSearchParams } from 'expo-router';
import { DateField, parseISO, todayISO } from '../../components/DateField';
import { Button, Empty, Field, H2, Muted, Note } from '../../components/ui';
import { useAuth } from '../../lib/auth';
import { supabase } from '../../lib/supabase';
import { C, money } from '../../lib/theme';

type L = { id: string; title: string; price_day: number | string | null; location: string | null };

export default function Book() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { session } = useAuth();
  const [it, setIt] = useState<L | null>(null);
  const [start, setStart] = useState(''); const [end, setEnd] = useState('');
  const [name, setName] = useState(''); const [email, setEmail] = useState(''); const [phone, setPhone] = useState(''); const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false); const [err, setErr] = useState(''); const [done, setDone] = useState(false);

  useEffect(() => { supabase.from('listings').select('id,title,price_day,location').eq('id', id).maybeSingle().then(({ data }) => setIt(data as L | null)); }, [id]);
  useEffect(() => { if (session?.user) { setEmail((e) => e || session.user.email || ''); setName((n) => n || (session.user.user_metadata?.full_name as string) || ''); } }, [session]);

  const days = useMemo(() => (start && end && end >= start ? Math.round((parseISO(end).getTime() - parseISO(start).getTime()) / 864e5) + 1 : 0), [start, end]);

  const submit = async () => {
    setErr('');
    if (!start || !end || end < start) return setErr('Choose valid dates.');
    if (!name.trim()) return setErr('Please enter your name.');
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) return setErr('Enter a valid email.');
    setBusy(true);
    const { error } = await supabase.rpc('create_booking_request', { p_listing_id: id, p_renter_name: name.trim(), p_renter_email: email.trim(), p_renter_phone: phone.trim() || null, p_message: msg.trim() || null, p_start: start, p_end: end });
    setBusy(false);
    if (error) return setErr(error.message || 'Could not send. Try again.');
    setDone(true);
  };

  if (done) return (<View style={{ padding: 24 }}><Empty icon="🎉" text={`Request sent. The owner will review it and contact you at ${email}.`} /><Link href="/" asChild><Button title="Keep browsing" kind="sage" onPress={() => {}} /></Link></View>);
  if (!it) return <Empty icon="⏳" text="Loading…" />;
  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 50 }} keyboardShouldPersistTaps="handled">
        <H2>{it.title}</H2>
        <Muted>📍 {it.location || ''} · {money(it.price_day)}/day</Muted>
        <View style={{ flexDirection: 'row', gap: 10 }}>
          <DateField label="From" value={start} min={todayISO()} onChange={(v) => { setStart(v); if (end && end < v) setEnd(v); }} />
          <DateField label="To" value={end} min={start || todayISO()} onChange={setEnd} />
        </View>
        <Field label="Your name" value={name} onChangeText={setName} autoComplete="name" textContentType="name" />
        <Field label="Email" value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" autoComplete="email" textContentType="emailAddress" />
        <Field label="Phone (optional)" value={phone} onChangeText={setPhone} keyboardType="phone-pad" autoComplete="tel" textContentType="telephoneNumber" />
        <Field label="Message to the owner" value={msg} onChangeText={setMsg} multiline placeholder="What will you use it for?" />
        {days > 0 && (<View style={{ backgroundColor: '#fff', borderRadius: 14, borderWidth: 1, borderColor: C.line, padding: 14, marginTop: 14 }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}><Text>{days} day{days > 1 ? 's' : ''} × {money(it.price_day)}</Text><Text style={{ fontWeight: '700' }}>{money(days * Number(it.price_day || 0))}</Text></View>
          <Muted style={{ marginTop: 4 }}>Final amount is confirmed with the owner.</Muted></View>)}
        <Note>Estimate only. The owner sees your name, email and phone so they can reply. No payment is taken yet.</Note>
        <Button title="Send request" onPress={submit} loading={busy} />
        {!!err && <Text style={{ color: C.bad, marginTop: 10 }} accessibilityLiveRegion="polite">{err}</Text>}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
