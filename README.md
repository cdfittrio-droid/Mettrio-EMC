# Mettrio EMC — ECT/ALS Field Reference (deployed static site)

This repo holds the auto-generated static web build of the **Mettrio
ECT/ALS Field Reference** app, served here via GitHub Pages so it can be
installed on a phone's home screen with no app-store account needed.

**Source now lives in this same repo, on the `source` branch** (`mettrio-ect-als-app`, a proper Expo + expo-router project with full git history). To update this deployed site: make changes on the `source` branch, run `npx expo export --platform web`, and copy the `dist/` output here.
`mettrio-ect-als-app` (a separate project, delivered directly). To update
this deployed site, rebuild there (`npx expo export --platform web`) and
replace this repo's contents with the new `dist/` output.

Live at: https://cdfittrio-droid.github.io/Mettrio-EMC/
