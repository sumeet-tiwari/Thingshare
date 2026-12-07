import React, { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, FlatList, Linking, Pressable, RefreshControl, Text, TextInput, View } from 'react-native';
import { ListingCard } from '../../components/ListingCard';
import { Button, Empty, H2 } from '../../components/ui';
import { supabase, SITE } from '../../lib/supabase';
import { C, CATEGORIES, Listing } from '../../lib/theme';

export default function Browse() {
  const [q, setQ] = useState('');
  const [debounced, setDebounced] = useState('');
  const [cat, setCat] = useState('');
  const [rows, setRows] = useState<Listing[] | null>(null);
  const [err, setErr] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => { const t = setTimeout(() => setDebounced(q.trim()), 300); return () => clearTimeout(t); }, [q]);

  const load = useCallback(async () => {
    setErr(false);
    let query = supabase.from('listings').select('id,title,category,location,price_day,photos,condition').order('created_at', { ascending: false }).limit(60);
    if (cat) query = query.eq('category', cat);
    if (debounced) query = query.ilike('title', '%' + debounced.replace(/[%,]/g, ' ') + '%');
    const { data, error } = await query;
    if (error) { setErr(true); setRows([]); } else setRows((data as Listing[]) || []);
  }, [cat, debounced]);
  useEffect(() => { setRows(null); load(); }, [load]);

  const header = (
    <View>
      <H2>Rent from your neighbours</H2>
      <TextInput value={q} onChangeText={setQ} placeholder="Search cameras, tools, kayaks…" placeholderTextColor={C.gray} returnKeyType="search" clearButtonMode="while-editing" accessibilityLabel="Search listings"
        style={{ borderWidth: 1, borderColor: C.line, borderRadius: 12, backgroundColor: '#fff', paddingHorizontal: 14, paddingVertical: 12, fontSize: 16 }} />
      <FlatList horizontal showsHorizontalScrollIndicator={false} data={['', ...CATEGORIES]} keyExtractor={(c) => c || 'all'} style={{ marginVertical: 12, flexGrow: 0 }}
        renderItem={({ item: c }) => (
          <Pressable accessibilityRole="button" accessibilityState={{ selected: cat === c }} onPress={() => setCat(c)}
            style={{ marginRight: 8, paddingHorizontal: 14, minHeight: 40, justifyContent: 'center', borderRadius: 99, borderWidth: 1, borderColor: cat === c ? C.sage : C.line, backgroundColor: cat === c ? C.sage : '#fff' }}>
            <Text style={{ color: cat === c ? '#fff' : C.ink, fontSize: 14 }}>{c || 'All'}</Text>
          </Pressable>
        )} />
    </View>
  );
  return (
    <FlatList data={rows || []} keyExtractor={(i) => i.id} renderItem={({ item }) => <ListingCard item={item} />}
      ListHeaderComponent={header} contentContainerStyle={{ padding: 16 }} keyboardShouldPersistTaps="handled"
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={async () => { setRefreshing(true); await load(); setRefreshing(false); }} />}
      ListEmptyComponent={rows === null ? <ActivityIndicator color={C.sage} style={{ marginTop: 40 }} />
        : err ? <View><Empty icon="📡" text="Couldn't load listings. Check your connection." /><Button title="Try again" kind="ghost" onPress={load} /></View>
        : <View><Empty icon="🔎" text={q || cat ? 'Nothing matches that search yet.' : 'No listings yet.'} />
            <Button title="List an item on thingshare.ca" kind="ghost" onPress={() => Linking.openURL(SITE + '/thingshare-list-item.html')} /></View>} />
  );
}
