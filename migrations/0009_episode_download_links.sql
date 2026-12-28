-- Migration: add a separate download link for each episode
ALTER TABLE episodes ADD COLUMN download_url TEXT NOT NULL DEFAULT '';
