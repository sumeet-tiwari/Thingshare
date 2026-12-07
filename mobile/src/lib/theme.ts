export const C = {
  sage: '#4a7c59', sageDark: '#2f5239', sageLight: '#d4e8da', ink: '#1a1a18', paper: '#f7f5f0',
  cream: '#ede9e0', accent: '#e8611a', gray: '#6b6a64', line: '#e0dccf', bad: '#b3261e', white: '#ffffff',
};
export const EMOJI: Record<string, string> = {
  Photography: '📷', Outdoors: '🏕️', Tools: '🔨', Music: '🎵', Sports: '🚲', Gaming: '🎮', Events: '🎪',
};
export const CATEGORIES = ['Photography', 'Outdoors', 'Tools', 'Music', 'Sports', 'Gaming', 'Events', 'Other'];
export type Listing = {
  id: string; title: string; category: string | null; location: string | null; description?: string | null;
  condition?: string | null; price_day: number | string | null; price_week?: number | string | null;
  price_month?: number | string | null; deposit?: number | string | null; rules?: string | null;
  cancel_policy?: string | null; photos: string[] | null;
};
export type Booking = {
  id: string; renter_name: string; renter_email: string; renter_phone: string | null; message: string | null;
  start_date: string; end_date: string; days: number | null; total: number | string | null; status: 'pending' | 'approved' | 'declined';
  listings: { title: string } | null;
};
export const money = (n: unknown) => {
  const v = Number(n || 0);
  return '$' + (v % 1 ? v.toFixed(2) : String(v));
};
export const httpsOnly = (u?: string | null) => (u && /^https:\/\//.test(u) ? u : null);
