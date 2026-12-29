-- Allow marking a published title as "Coming Soon" (قريباً سيعرض):
-- it appears in the catalogue with a badge, but episodes and playback stay unavailable.
ALTER TABLE content ADD COLUMN coming_soon INTEGER NOT NULL DEFAULT 0;
