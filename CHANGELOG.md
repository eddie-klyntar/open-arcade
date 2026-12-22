# Open Arcade — Changelog

All notable changes to Open Arcade are recorded here. Versions describe the arcade release, not the npm tooling package.

## 0.0.0.2 — Polish & Stability

**Release focus:** refine the Founding Five without expanding the game catalogue or adding new modes and content.

### Shared experience
- Added a visible arcade version to the launcher and every standalone game page.
- Added the What's New release-notes section and this changelog.
- Refined page, button and result transitions across the collection.
- Added reduced-motion support for players who request less animation.
- Made local-save status report when browser storage is unavailable.
- Hardened save loading against malformed or unexpected stored data.

### Chronology
- Added drag-and-drop ordering on desktop while retaining the arrow controls for precise moves and touch devices.
- Clarified the instruction text and improved card handling, focus and review transitions.
- Fixed the personal-best display so it refreshes correctly when replaying during the same visit.

### Atlas Blitz
- Preserved the existing India vector map, clue set and answer flow.
- Refined map entrance, clue, feedback and focus transitions without changing the map layout.

### The Archive
- Improved case-file, exhibit and deduction hierarchy with restrained motion and clearer hover/focus states.
- Added best score tracking per case and a combined campaign record.
- Prevented the same already-completed campaign from being repeatedly counted as a new completed run.

### Metro Architect
- Added station relocation for a construction fee, preserving existing route connections.
- Added removal tools for stations, individual track segments and additional railway lines.
- Added selected-district inspection with population and line-service details.
- Added line-ID protection so deleting and creating lines cannot reuse an existing identifier.
- Included relocation fees in saved construction-budget calculations.
- Improved construction-tool states, line management, result feedback and narrow-screen layout.

### Empire Ledger
- Added previous-turn resource deltas to each resource panel.
- Refined action, resource, journal and year-progress transitions without changing the economy or event pool.

## 0.0.0.1 — The Founding Five

- Published the Open Arcade launcher and five standalone browser games.
- Added local progress, personal-best records and result sharing.
- Added the Atlas Blitz vector map of India's states and Union Territories.
- Established the first Metro Architect city-network builder.
- Added the first three investigative case files to The Archive.
- Added the initial twelve-year stewardship campaign to Empire Ledger.
- Added Chronology's first historical timeline challenge.
