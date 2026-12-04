# TEST agent illustration archive

ART-02: 27 original agent pairs, stored as `<agent-id>.json`. Each file has schema=1, id, profile, fullbody and manifest. Images are optimized WebP data URLs from the user's supplied 54-image pack. The client validates all 27 IDs and loads in batches of six. This replaces the earlier unregistered monolithic aiu-art-pack.json approach. These assets are publicly readable through TEST Pages; purchase controls in-game display, not DRM. The server-side gate must remain disabled until transactional and authenticated client tests are complete.
