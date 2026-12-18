import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Linking, ScrollView, Text, View } from 'react-native';
import { Stack, router, useLocalSearchParams } from 'expo-router';
import { Photo } from '../../components/ListingCard';
import { Button, Empty, Muted, Note } from '../../components/ui';
import { supabase } from '../../lib/supabase';
import { C, Listing, money } from '../../lib/theme';

export default function Item() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [it, setIt] = useState<Listing | null | undefined>(undefined);
  useEffect(() => {
    supabase.from('listings').select('*').eq('id', id).maybeSingle().then(({ data, error }) => setIt(error ? null : (data as Listing | null)));
  }, [id]);
  if (it === undefined) return <ActivityIndicator color={C.sage} style={{ marginTop: 60 }} />;
  if (!it) return <Empty icon="🤷" text="This listing is no longer available." />;
  const prices: [string, unknown][] = [['Per day', it.price_day], ['Per week', it.price_week], ['Per month', it.price_month]];
  const Section = ({ t, body }: { t: string; body?: string | null }) => body ? (<><Text style={{ fontSize: 17, fontWeight: '600', marginTop: 16 }}>{t}</Text><Text style={{ marginTop: 4, lineHeight: 22 }}>{body}</Text></>) : null;
  return (
    <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 40 }}>
      <Stack.Screen options={{ title: it.title.length > 24 ? it.title.slice(0, 23) + '…' : it.title }} />
      <View style={{ borderRadius: 16, overflow: 'hidden' }}><Photo item={it} height={240} /></View>
      <Text style={{ fontSize: 26, fontWeight: '600', marginTop: 14 }}>{it.title}</Text>
      <Muted>📍 {it.location || 'Location not set'}{it.condition ? ' · ' + it.condition : ''}</Muted>
      <View style={{ backgroundColor: '#fff', borderRadius: 14, borderWidth: 1, borderColor: C.line, padding: 14, marginTop: 14 }}>
        {prices.filter(([, v]) => Number(v) > 0).map(([k, v]) => (
          <View key={k} style={{ flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 5 }}><Text>{k}</Text><Text style={{ fontWeight: '700' }}>{money(v)}</Text></View>))}
        {Number(it.deposit) > 0 && <View style={{ flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 5 }}><Text>Deposit set by owner</Text><Text style={{ fontWeight: '700' }}>{money(it.deposit)}</Text></View>}
      </View>
      <Section t="About this item" body={it.description} />
      <Section t="Owner's rules" body={it.rules} />
      <Section t="Cancellation" body={it.cancel_policy} />
      <Note>Sending a request is free. No payment is taken in the app yet; you and the owner confirm the details together.</Note>
      <Button title="Request to book" onPress={() => router.push({ pathname: '/book/[id]', params: { id: it.id } })} />
      <Text accessibilityRole="link" style={{ color: C.gray, textAlign: 'center', marginTop: 22, textDecorationLine: 'underline', fontSize: 14 }}
        onPress={() => Linking.openURL('mailto:hello@thingshare.ca?subject=' + encodeURIComponent('Report listing ' + it.id) + '&body=' + encodeURIComponent('I want to report this listing (' + it.title + '). Reason:\n'))}>
        Report this listing
      </Text>
    </ScrollView>
  );
}
