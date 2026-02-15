# Specification

## Summary
**Goal:** Enable users to populate and maintain a U.S. National Automotive Key Codex (NAKC) USA car/key reference by importing a user-supplied JSON dataset, with durable storage across upgrades and a polished, professional UI.

**Planned changes:**
- Add a backend bulk import API that accepts a user-supplied JSON-derived list of `CarEntry` records, upserts them, validates required fields, and returns a structured summary (created/updated/skipped/failed + per-row errors).
- Migrate backend `carEntries` storage from an in-memory `Map` to stable upgrade-safe storage with preupgrade/postupgrade handling so imported data persists across canister upgrades.
- Fix `getUniqueCarMakes()` to return sorted, de-duplicated `CarEntry.make` values (not internal ids/keys), compatible with imports and upgrade persistence.
- Add a frontend “Import NAKC (USA)” flow: JSON file picker with basic validation, pre-import preview (record count + sample rows), explicit confirmation, and post-import results display including row-level errors.
- Add a frontend startup empty-state prompt that guides users to import the NAKC (USA) dataset when there are 0 entries (without any external fetching).
- Apply a cohesive “shop manual” visual theme across the UI (including import flow) with intentional light/dark modes and all user-facing text in English.

**User-visible outcome:** Users can upload a NAKC (USA) JSON dataset, preview it, run a bulk import, see detailed import results/errors, and then browse/search/filter imported entries; imported data remains available after upgrades and the UI uses a consistent professional theme.
