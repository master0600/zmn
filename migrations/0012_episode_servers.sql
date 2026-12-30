-- Multi-server playback: ordered server list per episode / movie with custom
-- button names, a primary server and automatic failover to the next server.
ALTER TABLE episodes ADD COLUMN servers TEXT NOT NULL DEFAULT '[]';
ALTER TABLE content ADD COLUMN servers TEXT NOT NULL DEFAULT '[]';
