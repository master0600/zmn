-- Migration: preserve iframe dimensions for responsive episode players
ALTER TABLE episodes ADD COLUMN video_width INTEGER NOT NULL DEFAULT 640;
ALTER TABLE episodes ADD COLUMN video_height INTEGER NOT NULL DEFAULT 360;
