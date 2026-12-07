# ThingShare mobile app (installable PWA)

Phone-first app on the same Supabase backend as thingshare.ca. No build step: plain HTML/CSS/JS plus a vendored supabase-js (v2.45.4).

## What it does
- Browse and search listings, filter by category (Photography, Outdoors, Tools, Music, Sports, Gaming, Events, Other)
- Listing detail with prices, deposit set by the owner, rules, cancellation policy
- "Request to book" via the existing `create_booking_request` function (server-validated). No payment is taken, and the app says so.
- Email/password sign-in, sign-up, password reset
- Owners see booking requests on their items and can approve or decline (RLS limits this to the owner)
- Installable to the home screen (manifest, icons, offline app shell). API calls are never cached.

## Not included yet (use the website)
Creating/editing listings with photos, Google sign-in, payments, reviews, push notifications.

## Run locally
    python3 -m http.server 8765   # then open http://localhost:8765 on a phone-sized window

## Deploy (needs your approval; nothing has been deployed)
Lives at Pages/app/ in the repo and is served at https://thingshare.ca/app/ by the Netlify git deploy.
Auth redirect: add https://thingshare.ca/app/ to Supabase Auth > URL Configuration > Redirect URLs before enabling Google sign-in or email-confirm links back to the app.

## Store apps (later)
Wrap this PWA with Capacitor for iOS/Android once there is traction. Needs Apple Developer (US$99/yr) and Google Play (US$25 one-off) accounts, and Terms/Privacy review first.

## Verified / not verified
Verified in a phone-size browser with the two real listings mocked in: browse, filter, search, empty state, detail, booking form validation and the exact RPC call. Not verified: live Supabase calls from this build environment (network blocked) and sign-in/approve flows. Do a real test after deploy.
