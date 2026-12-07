import React, { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, Alert, FlatList, Linking, RefreshControl, Text, View } from 'react-native';
import { router } from 'expo-router';
import { Button, Empty, H2, Muted } from '../../components/ui';
import { useAuth } from '../../lib/auth';
import { supabase } from '../../lib/supabase';
import { Booking, C, money } from '../../lib/theme';

const tagColors = { pending: ['#fde7d6', '#9a3d08'], approved: [C.sageLight, C.sageDark], declined: ['#f3dad8', C.bad] } as const;

export default function Requests() {
  const { session, loading } = useAuth();
  const [rows, setRows] = useState<Booking[] | null>(null);
  const [err, setErr] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const uid = session?.user.id;

  const load = useCallback(async () => {
    if (!uid) return;
    setErr(false);
    const { data, error } = await supabase.from('bookings')
      .select('id,renter_name,renter_email,renter_phone,message,start_date,end_date,days,total,status,created_at,listings(title)')
      .eq('owner_id', uid).order('created_at', { ascending: false });
    if (error) { setErr(true); setRows([]); } else setRows((data as unknown as Booking[]) || []);
  }, [uid]);
  useEffect(() => { setRows(null); load(); }, [load]);

  const decide = (id: string, status: 'approved' | 'declined') => {
    const run = async () => {
      const { error } = await supabase.from('bookings').update({ status }).eq('id', id);
      if (error) Alert.alert('Could not update', error.message); else load();
    };
    Alert.alert(status === 'approved' ? 'Approve this request?' : 'Decline this request?', 'The renter will need to be contacted by you directly.', [
      { text: 'Cancel', style: 'cancel' }, { text: status === 'approved' ? 'Approve' : 'Decline', style: status === 'declined' ? 'destructive' : 'default', onPress: run }]);
  };

  if (loading) return <ActivityIndicator color={C.sage} style={{ marginTop: 60 }} />;
  if (!session) return (<View style={{ padding: 24 }}><Empty icon="🔒" text="Sign in to see booking requests on your items." /><Button title="Sign in" kind="sage" onPress={() => router.push('/account')} /></View>);

  return (
    <FlatList data={rows || []} keyExtractor={(b) => b.id} contentContainerStyle={{ padding: 16 }}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={async () => { setRefreshing(true); await load(); setRefreshing(false); }} />}
      ListHeaderComponent={<H2>Booking requests</H2>}
      ListEmptyComponent={rows === null ? <ActivityIndicator color={C.sage} style={{ marginTop: 30 }} /> : err ? <Empty icon="📡" text="Couldn't load requests. Pull down to retry." /> : <Empty icon="📭" text="No requests yet. When someone asks to rent one of your items, it shows up here." />}
      renderItem={({ item: b }) => {
        const [bg, fg] = tagColors[b.status] || tagColors.pending;
        return (
          <View style={{ backgroundColor: '#fff', borderRadius: 14, borderWidth: 1, borderColor: C.line, padding: 14, marginBottom: 12 }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
              <Text style={{ fontWeight: '700', fontSize: 16, flex: 1 }}>{b.listings?.title || 'Item'}</Text>
              <Text style={{ backgroundColor: bg, color: fg, borderRadius: 99, paddingHorizontal: 10, paddingVertical: 2, fontSize: 12, fontWeight: '600', overflow: 'hidden' }}>{b.status}</Text>
            </View>
            <Muted>{b.start_date} → {b.end_date} · {b.days} day{(b.days || 0) > 1 ? 's' : ''}{b.total != null ? ' · est. ' + money(b.total) : ''}</Muted>
            <Text style={{ fontWeight: '700', marginTop: 8 }}>{b.renter_name}</Text>
            <Text style={{ color: C.sageDark }} onPress={() => Linking.openURL('mailto:' + b.renter_email)}>{b.renter_email}</Text>
            {!!b.renter_phone && <Text style={{ color: C.sageDark }} onPress={() => Linking.openURL('tel:' + b.renter_phone)}>{b.renter_phone}</Text>}
            {!!b.message && <Muted style={{ fontStyle: 'italic', marginTop: 6 }}>“{b.message}”</Muted>}
            {b.status === 'pending' && (<View style={{ flexDirection: 'row', gap: 10 }}>
              <View style={{ flex: 1 }}><Button title="Approve" kind="sage" onPress={() => decide(b.id, 'approved')} /></View>
              <View style={{ flex: 1 }}><Button title="Decline" kind="ghost" onPress={() => decide(b.id, 'declined')} /></View></View>)}
          </View>
        );
      }} />
  );
}
