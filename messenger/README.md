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
- For a published listing, the server checks the owner account before allowing restaurant actions. Demo listings cannot enable physical rewards.
- Digital badges count distinct places with verified tastings or signed-in reviews of paid pickups. The daily mandala includes anonymous reviews too. Demo activity does not qualify for physical pins. Owners enable handoff in Visits. Guests claim one pin per milestone at a visited counter in Badges, then show a one-use code valid for 24 hours. No shipping or supply orders.
- Recent messages and visits are capped at 100 in the current UI. Push alerts for messages and nearby closing deals require separate opt-ins. No general group chats, media messages, personalized audience campaigns, closing-time food distribution or charity integrations yet.
- Guest recovery requires the saved recovery code. Account deletion and export need completion before store submission/public-scale launch.

## Design source

Client-supplied WhatsApp boards reviewed from December 2 evening and December 3 early morning, including the cream/plum four-screen layout, color themes, Sir Purple role diagram and cross-cuisine naproboo composition. The mascot asset was adapted from the supplied board. This is not an installation of Matrix, Tinode or Rocket.Chat.


December 3 audit

Guest navigation now keeps radio centered and puts Chat in the main navigation row. Chat delivery uses per-message retry keys, guarded room requests and invitation-aware unread counts. Earlier messages load in pages. Drafts survive a page reload within the session and are cleared on explicit sign-out. Block controls distinguish your block from the other person's block. Expired invitations update without waiting for a new message. Connection failures have a visible status and request timeout.

Guests may optionally choose up to eight favorite dishes. Restaurants the guest messages can see them and the guest's confirmed tasting count. The owner gets a calendar-year summary of invitations and confirmed pickups, unique guests, repeat tasting visits and reviews. This is not a sales or tax report. Pickups made before timestamp tracking are listed separately. A reviewed dish links back to that dish's menu details, without placing an order.

Physical rewards, separate owner groups, microphone announcements, multi-venue onboarding and surplus-food campaigns remain future work.
