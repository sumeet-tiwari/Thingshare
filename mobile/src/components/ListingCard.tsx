import React from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { Link } from 'expo-router';
import { C, EMOJI, Listing, httpsOnly, money } from '../lib/theme';

export function Photo({ item, height = 190 }: { item: Pick<Listing, 'title' | 'category' | 'photos'>; height?: number }) {
  const u = httpsOnly(item.photos?.[0]);
  return (
    <View style={[s.ph, { height }]}>
      {u ? <Image source={{ uri: u }} style={{ width: '100%', height: '100%' }} resizeMode="cover" accessibilityLabel={item.title} />
        : <Text style={{ fontSize: 48 }}>{EMOJI[item.category || ''] || '📦'}</Text>}
      <View style={s.badge}><Text style={{ fontSize: 12, fontWeight: '600', color: C.sageDark }}>{item.category || 'Other'}</Text></View>
    </View>
  );
}
export function ListingCard({ item }: { item: Listing }) {
  return (
    <Link href={{ pathname: '/item/[id]', params: { id: item.id } }} asChild>
      <Pressable accessibilityRole="link" accessibilityLabel={`${item.title}, ${money(item.price_day)} per day`} style={s.card}>
        <Photo item={item} />
        <View style={{ padding: 14 }}>
          <Text style={{ fontSize: 17, fontWeight: '600', color: C.ink }}>{item.title}</Text>
          <Text style={{ color: C.gray, marginTop: 2 }}>📍 {item.location || 'Location not set'}</Text>
          <Text style={{ color: C.sageDark, fontWeight: '600', marginTop: 6 }}>{money(item.price_day)} <Text style={{ color: C.gray, fontWeight: '400' }}>/ day</Text></Text>
        </View>
      </Pressable>
    </Link>
  );
}
const s = StyleSheet.create({
  card: { backgroundColor: C.white, borderRadius: 16, overflow: 'hidden', borderWidth: 1, borderColor: C.line, marginBottom: 14 },
  ph: { backgroundColor: C.sageLight, alignItems: 'center', justifyContent: 'center' },
  badge: { position: 'absolute', top: 10, left: 10, backgroundColor: 'rgba(255,255,255,0.92)', borderRadius: 99, paddingHorizontal: 10, paddingVertical: 3 },
});
