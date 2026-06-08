-- Create servers table for RPC Omega configuration
CREATE TABLE IF NOT EXISTS servers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  address TEXT NOT NULL UNIQUE,
  client TEXT NOT NULL DEFAULT '1513302063113572532',
  discord TEXT NOT NULL DEFAULT '',
  slot TEXT NOT NULL DEFAULT '1000',
  masked TEXT NOT NULL DEFAULT '_masked',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Create index on address for faster lookups
CREATE INDEX IF NOT EXISTS idx_servers_address ON servers(address);

-- Enable Row Level Security (optional, for future auth)
ALTER TABLE servers ENABLE ROW LEVEL SECURITY;

-- Create policy to allow all reads (public API)
CREATE POLICY "Allow public read" ON servers
  FOR SELECT
  USING (true);

-- Create policy to allow all writes (can be restricted later with auth)
CREATE POLICY "Allow public write" ON servers
  FOR INSERT
  WITH CHECK (true);

-- Create policy to allow updates
CREATE POLICY "Allow public update" ON servers
  FOR UPDATE
  USING (true)
  WITH CHECK (true);

-- Create policy to allow deletes
CREATE POLICY "Allow public delete" ON servers
  FOR DELETE
  USING (true);
