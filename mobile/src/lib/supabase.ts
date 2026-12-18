import 'react-native-url-polyfill/auto';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient } from '@supabase/supabase-js';

export const SUPABASE_URL = 'https://bhwvuukvnnolpenachjv.supabase.co';
// Public anon key: safe in client code; access is enforced by Row Level Security.
const SUPABASE_ANON =
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJod3Z1dWt2bm5vbHBlbmFjaGp2Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzYxOTc2MTMsImV4cCI6MjA5MTc3MzYxM30.9veooJ0318mjomqOiMqPFOLsBAfD2ezJXFU49GattZI';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON, {
  auth: { storage: AsyncStorage, autoRefreshToken: true, persistSession: true, detectSessionInUrl: false },
});

export const SITE = 'https://thingshare.ca';
