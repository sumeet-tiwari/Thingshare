# ThingShare Blog Content Calendar

The cloud scheduled task `ThingShare blog post scheduler` reads this file (at repo root) every 2 days, picks the first row with status `pending`, writes the full HTML blog post into `Pages/blog/<slug>.html`, updates `Pages/sitemap.xml`, marks the row `done` with the publish date, commits everything to its agent branch, and pushes. Sumeet reviews the PR on GitHub and merges to `main` — merge triggers Netlify to auto-deploy to thingshare.ca.

## Rules for the writer agent
- Format: full standalone HTML page, same `<head>` structure, nav, footer, and CSS variable usage as other blog posts in the folder
- Length: 1,200–1,800 words
- Required sections: engaging intro (answer the promise in the first 2 paragraphs), 3–5 H2 sections, real earnings math or specific Canadian examples where relevant, FAQ section with 5–7 Q&As, closing CTA linking to `/thingshare-list-item.html`
- Required `<head>` tags: unique title (keep under 60 chars, keyword near front), unique meta description (~155 chars, keyword in first 60 chars), canonical, Open Graph (title, description, url, image = `/og-image.png`), Twitter card, `lang="en-CA"`, `theme-color`, favicon links, font preconnects, Article JSON-LD, FAQPage JSON-LD wrapping the FAQ section
- Internal links: at least one to `/thingshare-list-item.html`, one to `/thingshare-browse.html`, one to another relevant blog post if one exists
- Tone: earnings-first, specific, no buzzwords, no em dashes, matches ThingShare homepage voice
- After writing the file: append a new `<url>` entry to `/sitemap.xml` with today's date as `lastmod`, mark the row `done` in this file with today's date, and send a one-line completion message naming the slug.

## Calendar

| # | Status | Slug | Title | Primary keyword |
|---|--------|------|-------|-----------------|
| 1 | done 2026-12-07 | rent-camera-toronto-guide | Rent a Camera in Toronto — Full Guide to Peer-to-Peer Camera Rentals | rent a camera toronto |
| 2 | pending | earn-renting-camera-toronto | How Much Can You Earn Renting Out Your Camera in Toronto? (Real Numbers) | earn renting out camera toronto |
| 3 | done 2026-12-09 | rent-out-power-tools-gta-earnings | Rent Out Your Power Tools in the GTA: What Drills, Saws, and Mixers Actually Earn | rent out power tools gta |
| 4 | pending | rent-out-camping-gear-ontario-earnings | Rent Out Your Camping Gear in Ontario — Weekend Earnings Breakdown | rent out camping gear ontario |
| 5 | pending | rent-or-buy-pressure-washer-canada | Rent or Buy a Pressure Washer? The Honest Math for Canadian Homeowners | rent or buy pressure washer |
| 6 | pending | best-items-rent-out-canada | The Best Items to Rent Out in Canada (Ranked by Monthly Earnings Potential) | best items to rent out canada |
| 7 | pending | how-to-price-rental-listing | How to Price Your Rental Listing — The Formula GTA Listers Use | how to price rental listing |
| 8 | pending | pressure-washer-rental-mississauga | Pressure Washer Rentals in Mississauga: Prices, Pickup, Best Options | pressure washer rental mississauga |
| 9 | pending | camping-gear-rental-gta | Camping Gear Rentals in the GTA — Where to Rent a Tent, Stove, or Sleeping Bag | camping gear rental gta |
| 10 | pending | is-renting-out-stuff-thingshare-worth-it | Is Renting Out Your Stuff on ThingShare Worth It? A Lister's Honest Review | is thingshare worth it |
| 11 | pending | rent-drone-toronto | Rent a Drone in Toronto: What It Costs and How Peer-to-Peer Works | rent a drone toronto |
| 12 | pending | rent-dslr-vs-sell | Renting Out Your DSLR vs Selling It: Which Makes More Over 2 Years? | renting out dslr vs selling |
| 13 | pending | rent-power-tools-brampton | Where to Rent Power Tools in Brampton (Without Going to Home Depot) | rent power tools brampton |
| 14 | pending | kayak-canoe-rental-ontario | Kayak and Canoe Rentals in Ontario — Peer-to-Peer vs Rental Shops | kayak rental ontario |
| 15 | pending | rent-party-tent-toronto | Rent a Party Tent in Toronto for Your Backyard Wedding or Birthday | rent party tent toronto |
| 16 | pending | film-equipment-rental-toronto | Film Equipment Rental Toronto — Lenses, Gimbals, Monitors, and Lights | film equipment rental toronto |
| 17 | pending | garage-clutter-to-300-a-month | From Garage Clutter to $300/Month: 7 Things Homeowners Can Rent Out | rent out garage stuff |
| 18 | pending | buy-vs-rent-camping-setup | Buying vs Renting a Camping Setup — When Does Ownership Pay Off? | buy or rent camping gear |
| 19 | pending | buy-vs-rent-wedding-decor-toronto | Should You Buy or Rent Your Wedding Decor? A Cost Breakdown for Toronto Couples | rent wedding decor toronto |
| 20 | pending | dslr-rental-vs-purchase | DSLR Rental vs Purchase: When Renting Beats Owning | dslr rental vs purchase |
| 21 | pending | how-p2p-rental-works-canada | How Peer-to-Peer Rental Works in Canada (Pickup, Payment, Damage Protection) | how peer to peer rental works canada |
| 22 | pending | what-to-check-before-pickup | What to Check Before Picking Up a Rented Camera or Tool | rental pickup checklist |
| 23 | pending | deposits-damage-disputes-thingshare | Deposits, Damage, and Disputes: How ThingShare Handles the Hard Stuff | peer to peer rental damage protection |
| 24 | pending | 5-items-rent-from-neighbour | 5 Items You Didn't Know You Could Rent From Your Neighbour | rent from neighbour |
| 25 | pending | winter-rentals-canada | Winter Rental Season in Canada: Ski Gear, Snowblowers, and Space Heaters | rent snowblower ski gear canada |
| 26 | pending | summer-camping-essentials-rent | Summer Camping Essentials You Can Rent Instead of Buying | rent camping essentials summer |
| 27 | pending | spring-cleaning-rent-neighbour-tools | Spring Cleaning: 8 Tools Your Neighbours Have That You Don't Need to Buy | rent spring cleaning tools |
| 28 | pending | halloween-props-rental | Halloween Props and Projectors: Why Renting Beats a $200 Impulse Buy | rent halloween props toronto |
| 29 | pending | rent-out-gimbal-slider-toronto | Renting Out Your Gimbal or Camera Slider in Toronto: Is There Real Demand? | rent out gimbal toronto |
| 30 | pending | canadian-sharing-economy-platforms-2027 | How Canadian Sharing-Economy Platforms Compare in 2027 — Where ThingShare Fits | canadian peer to peer rental comparison |

## After each run

The task leaves:
- A new file at `Pages/blog/<slug>.html`
- A new `<url>` entry in `Pages/sitemap.xml`
- This file updated with `done YYYY-MM-DD` in the Status column
- A push to a Claude agent branch and a PR waiting at https://github.com/sumeet-tiwari/Thingshare/pulls

Sumeet reviews each PR (10 seconds — eyeball the post's title, voice, FAQs) and clicks Merge. Netlify auto-deploys the merge to thingshare.ca within ~60 seconds. After each publish, request indexing on the new URL in Google Search Console.
