# ThingShare native app: store launch guide

Expo (React Native) app, same Supabase backend as thingshare.ca. Bundle ID / package: `ca.thingshare.app` (change in app.json before the first build if you want another).

## State today
- Built and type-checked. The Android JavaScript bundle compiles. The screens run in a phone-size web render with the two real listings mocked in (browse, filter, listing, booking request incl. exact server call, sign-in screen).
- NOT yet run on a real phone or emulator. NOT tested against live Supabase, sign-in, or approve/decline. Do this first via a preview build (below).
- Screens: Browse, Listing, Request to book (no payment, says so), Sign in/up/reset, Owner requests (approve/decline), Account (incl. Delete my account).
- Not included: creating listings with photos (links to website), Google sign-in, payments, push notifications, reviews.

## Before you submit (blocking)
1. **Delete account (Apple rule 5.1.1(v))**: the button calls `delete_my_account`, which does not exist yet. Proposed SQL is in `supabase/delete_my_account.sql`. It is a database migration, so it needs your approval before I apply it.
2. **Terms of Service**: section 8 (deposits) and the payments section still describe things the product does not do. Needs your or a lawyer's review. Store reviewers and users read this.
3. **Demo account for the Apple reviewer**: create one test user + one listing and put the login in App Review notes.
4. **Support/privacy URLs**: use https://thingshare.ca/thingshare-privacy.html and /thingshare-support.html (both exist). Support email support@thingshare.ca must work.
5. **Content**: only 2 listings exist. Apple can reject thin apps (guideline 4.2). More real listings first helps.

## Accounts and costs (your decisions; I cannot create these)
- Apple Developer Program: US$99/year. Needed for the App Store. Enrol as individual or as your company (company needs a D-U-N-S number).
- Google Play Console: US$25 one-time. For new personal accounts Google has required a closed test with about 12 testers for 14 days before production access; check current rules when you register.
- Expo account (free) for EAS cloud builds. No Mac needed.

## Build and submit
    npm install
    npx eas-cli@latest login
    npx eas-cli@latest build:configure
    npx eas-cli@latest build --platform android --profile preview     # installable test APK
    npx eas-cli@latest build --platform ios --profile preview          # needs Apple account
    npx eas-cli@latest build --platform all --profile production
    npx eas-cli@latest submit --platform android
    npx eas-cli@latest submit --platform ios

## Store listing material still to prepare
Screenshots (phone sizes), short + full description, category (Lifestyle or Shopping), age rating questionnaire, privacy answers (collects: email, name, phone for booking requests, listing data; linked to the user; not used for tracking), content rights, support URL.

## Later
Photo upload + listing creation in-app, Google/Apple sign-in (Apple sign-in becomes mandatory if you add Google), push notifications for new requests, payments (physical-item rentals are outside Apple/Google in-app purchase rules, Stripe is fine).
