# naproboo web messenger

Restaurant conversations and private chats by nickname. This web module uses the existing menu-owner Worker and D1 database. GitHub Pages serves the guest interface; it does not store private conversations.

## Included in this release

- Guest nickname and password accounts, a one-time recovery code, expiring sessions, exact nickname search.
- Private conversations, restaurant inbox, block/report, unread counts and read receipts.
- Avatars from a small selection or a resized uploaded photo; Spanish (US), English and Russian.
- Cream/ube/plum and four additional palettes based on the supplied design boards. Sir Purple appears as a guide, profile option and digital badge.
- Owner-issued tasting invitation with dish/photo, pickup address and explicit restaurant timezone; acceptance, single-use pickup code, confirmed visit, honest review and digital progress.
- Timestamp ordering across messages and invitations. Review drafts survive incoming messages, language/theme changes and navigation within the page. A page reload clears unsent drafts.
- Header entry from the guest menu. The existing radio remains in its parent page while the chat is open.

## Boundaries

- This is a web release, not an App Store/Google Play submission.
- No end-to-end encryption. Server-side membership checks protect access; this is not a completed independent security audit.
- One verified restaurant owner uses the existing protected owner account. Guest nicknames cannot acquire owner privileges. Multi-restaurant onboarding, additional owner accounts and separate owner group chats are not part of this release.
- Digital badges track distinct confirmed restaurant visits. Only the connected restaurant is currently available; goals of 5/10 places require more restaurant onboarding. No claim that a physical pin can already be ordered.
- Recent messages and visits are capped at 100 in the current UI. No push notifications, general group chats, media messages, personalized audience campaigns, closing-time food distribution or charity integrations yet.
- Guest recovery requires the saved recovery code. Account deletion and export need completion before store submission/public-scale launch.

## Design source

Client-supplied WhatsApp boards reviewed from December 2 evening and December 3 early morning, including the cream/plum four-screen layout, color themes, Sir Purple role diagram and cross-cuisine naproboo composition. The mascot asset was adapted from the supplied board. This is not an installation of Matrix, Tinode or Rocket.Chat.
