# To do

## Put the app in the Play Store

Plan: wrap the live site in a TWA (Trusted Web Activity), a small Android app that opens it full screen. Pushing to `main` then updates the app too. Switch to Capacitor only if iOS or native features are needed.

Start early, these take time:

- [ ] Search the Play Store for "Tiki Taka" and decide on the name
- [ ] Check that we have the rights to the question images (player photos, club logos)
- [ ] Create a Play Console developer account ($25, one time)
- [ ] Find at least 12 testers. Newer personal accounts need them opted in for 14 days in a row before a public release (check the current rule in Play Console)

Build:

- [ ] Add a web manifest and PNG icons (192px and 512px)
- [ ] Test on a real phone: "Add to Home screen", the back button during a match, leaving the app and coming back
- [ ] Save the open question, so a refresh or Android closing the app doesn't let the player pick again
- [ ] Generate the Android package with PWABuilder or Bubblewrap
- [ ] Add `public/.well-known/assetlinks.json` to prove we own the site; without it the app shows a browser bar
  - `firebase.json` ignores `**/.*`, which skips this folder. Change that first, then open the file's URL on the live site: it must show JSON, not the app

Publish:

- [ ] Write a privacy policy and put it on a public page
- [ ] Fill in the store listing: screenshots, description, data safety form, content rating
- [ ] Run the closed test, then apply for public release

new helper with reroll
