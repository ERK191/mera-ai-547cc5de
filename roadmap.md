# Roadmap

- [x] Add Mera's iPhone app: screens for sign-in, age check, parental setup, chat, settings, privacy and account deletion, plus the account and chat services it calls.
- [ ] Connect phone sign-in to Mera accounts — waits for the phone's account client, which Lovable writes at the start of the next message; then install the sign-in binding, swap `expo/lib/session.ts` to it, and verify sign-in, age check and a chat reply in Quick view.
- [ ] Replace the placeholder app icon and write the store listing before a TestFlight upload (needs Erick's paid Apple Developer membership).
- [ ] Phone voice replies and the 3D avatar are not in the phone app yet.

- [ ] Require parent/guardian setup before under-13 access, keep those accounts in safe mode, and apply Erick's owner-only unblock without removing safety filters.

- [x] Add a settings button for voice replies, chat mode and account-safety status; verify the controls and saved voice preference.

- [ ] Add a per-account, per-version “What’s changed” note when Mera starts after an update.
- [ ] Let Assistant mode create images and downloadable app/game source projects with build instructions; do not claim unsigned source is an APK, IPA or EXE.
- [ ] Make generated apps/games playable instantly in Mera without user API keys, paid add-ons or local setup.
- [ ] Verify update-note persistence and creation flows without spending AI credits.

- [x] Add clearly marked operator, contact, retention and governing-law placeholders to the legal pages.

- [x] Add Terms and Privacy pages and link them from sign-in.

- [ ] Save account profile names and create profiles automatically on signup.

- [ ] Add login and account creation, secure chat, and enforce 300 messages per account per UTC week.
- [ ] Verify account access and weekly-limit enforcement end to end.

- [x] Add opt-in screen sharing and recurring AI comments with consent, stop controls, and screenshot privacy.
- [ ] Verify live screen commentary and speech — requires consent to existing paid AI usage; capture and transport checked without paid calls.

- [x] Diagnose "Something went wrong" in chat — AI credits exhausted (14.66 of 10 used this month); both chat and voice now say "out of AI credits" plainly.
- [x] Finish file support: paperclip button, attachment chips, text/PDF/image reading, documents sent with the message.
- [ ] Blocked: confirm Mera answers from an attached file and speaks again — needs AI credits topped up (or the monthly grant on Nov 1).

- [ ] Improve the homepage intro and add a birth-date prompt, safe chat for under-18 accounts, server content filters, and verified owner admin status.
