import React, { useState } from 'react';
import { ActivityIndicator, Alert, Linking, ScrollView, Text, View } from 'react-native';
import { Button, Field, H2, Muted } from '../../components/ui';
import { useAuth } from '../../lib/auth';
import { SITE, supabase } from '../../lib/supabase';
import { C } from '../../lib/theme';

const open = (p: string) => Linking.openURL(SITE + p);

export default function Account() {
  const { session, loading } = useAuth();
  const [mode, setMode] = useState<'in' | 'up'>('in');
  const [fullName, setFullName] = useState(''); const [email, setEmail] = useState(''); const [pw, setPw] = useState('');
  const [busy, setBusy] = useState(false); const [err, setErr] = useState(''); const [info, setInfo] = useState('');

  if (loading) return <ActivityIndicator color={C.sage} style={{ marginTop: 60 }} />;

  const legal = (
    <Text style={{ textAlign: 'center', color: C.gray, marginTop: 24, fontSize: 14 }}>
      <Text style={{ color: C.sageDark }} onPress={() => open('/thingshare-terms.html')}>Terms</Text> · <Text style={{ color: C.sageDark }} onPress={() => open('/thingshare-privacy.html')}>Privacy</Text> · <Text style={{ color: C.sageDark }} onPress={() => open('/thingshare-support.html')}>Support</Text>
    </Text>
  );

  if (session) {
    const u = session.user; const first = (u.user_metadata?.full_name as string | undefined)?.split(' ')[0];
    const deleteAccount = () => Alert.alert('Delete your account?', 'This permanently deletes your account, your listings and the booking requests on them. This cannot be undone.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: async () => {
        setBusy(true);
        const { error } = await supabase.rpc('delete_my_account');
        setBusy(false);
        if (error) return Alert.alert('Could not delete account', 'Please email support@thingshare.ca and we will delete it for you.');
        await supabase.auth.signOut();
      } }]);
    return (
      <ScrollView contentContainerStyle={{ padding: 16 }}>
        <H2>Hi{first ? ', ' + first : ''} 👋</H2><Muted>{u.email}</Muted>
        <View style={{ marginTop: 16 }}>
          <Button title="List an item (website)" kind="ghost" onPress={() => open('/thingshare-list-item.html')} />
          <Button title="Manage my listings (website)" kind="ghost" onPress={() => open('/thingshare-dashboard.html')} />
          <Button title="Sign out" kind="sage" onPress={() => supabase.auth.signOut()} />
          <Button title="Delete my account" kind="danger" onPress={deleteAccount} loading={busy} style={{ marginTop: 28 }} />
        </View>
        {legal}
      </ScrollView>
    );
  }

  const submit = async () => {
    setErr(''); setInfo('');
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) return setErr('Enter a valid email.');
    if (pw.length < 8) return setErr('Password must be at least 8 characters.');
    setBusy(true);
    const r = mode === 'in' ? await supabase.auth.signInWithPassword({ email: email.trim(), password: pw })
      : await supabase.auth.signUp({ email: email.trim(), password: pw, options: { data: { full_name: fullName.trim() } } });
    setBusy(false);
    if (r.error) return setErr(r.error.message);
    if (mode === 'up' && !r.data.session) setInfo('Check your email to confirm your address, then sign in.');
  };
  const reset = async () => {
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) return setErr('Enter your email first.');
    await supabase.auth.resetPasswordForEmail(email.trim(), { redirectTo: SITE + '/thingshare-login.html' });
    setErr(''); setInfo('If that email has an account, a reset link is on its way.');
  };
  return (
    <ScrollView contentContainerStyle={{ padding: 16 }} keyboardShouldPersistTaps="handled">
      <H2>{mode === 'in' ? 'Welcome back' : 'Create your account'}</H2><Muted>Sign in to see requests on your items.</Muted>
      {mode === 'up' && <Field label="Full name" value={fullName} onChangeText={setFullName} autoComplete="name" textContentType="name" />}
      <Field label="Email" value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" autoComplete="email" textContentType="emailAddress" />
      <Field label="Password" value={pw} onChangeText={setPw} secureTextEntry autoCapitalize="none" autoComplete={mode === 'in' ? 'current-password' : 'new-password'} textContentType={mode === 'in' ? 'password' : 'newPassword'} />
      <Button title={mode === 'in' ? 'Sign in' : 'Create account'} onPress={submit} loading={busy} style={{ marginTop: 18 }} />
      {!!err && <Text style={{ color: C.bad, marginTop: 10 }}>{err}</Text>}
      {!!info && <Text style={{ color: C.sageDark, marginTop: 10 }}>{info}</Text>}
      <Button title={mode === 'in' ? 'New here? Create an account' : 'Have an account? Sign in'} kind="ghost" onPress={() => { setMode(mode === 'in' ? 'up' : 'in'); setErr(''); setInfo(''); }} />
      {mode === 'in' && <Text style={{ textAlign: 'center', color: C.sageDark, marginTop: 14 }} onPress={reset}>Forgot password?</Text>}
      <Text style={{ textAlign: 'center', color: C.gray, marginTop: 16, fontSize: 13 }}>By continuing you agree to the Terms and Privacy Policy.</Text>
      {legal}
    </ScrollView>
  );
}
