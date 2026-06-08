import { createClient } from "@supabase/supabase-js";

// Initialize Supabase client
const supabaseUrl = process.env.SUPABASE_URL || "";
const supabaseKey = process.env.SUPABASE_ANON_KEY || "";

if (!supabaseUrl || !supabaseKey) {
  console.warn(
    "⚠️  Supabase credentials not found. Using in-memory storage as fallback."
  );
}

export const supabase = createClient(supabaseUrl, supabaseKey);

export interface ServerConfig {
  id?: string;
  address: string;
  client: string;
  discord: string;
  slot: string;
  masked: string;
  created_at?: string;
  updated_at?: string;
}

/**
 * Initialize database schema
 * This creates the servers table if it doesn't exist
 */
export async function initializeDatabase() {
  if (!supabaseUrl || !supabaseKey) {
    console.log("Skipping database initialization (no credentials)");
    return;
  }

  try {
    // Check if table exists by querying it
    const { error } = await supabase.from("servers").select("id").limit(1);

    if (error && error.code === "PGRST116") {
      // Table doesn't exist, create it
      console.log("Creating servers table...");

      const { error: createError } = await supabase.rpc("create_servers_table", {});

      if (createError) {
        console.log(
          "Note: Table may already exist or you need to create it manually in Supabase"
        );
      } else {
        console.log("✅ Servers table created successfully");
      }
    } else if (!error) {
      console.log("✅ Database connection successful");
    }
  } catch (err) {
    console.error("Database initialization error:", err);
  }
}

/**
 * Get all server configurations
 */
export async function getAllServers(): Promise<ServerConfig[]> {
  if (!supabaseUrl || !supabaseKey) {
    return [];
  }

  try {
    const { data, error } = await supabase
      .from("servers")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Error fetching servers:", error);
      return [];
    }

    return data || [];
  } catch (err) {
    console.error("Error fetching servers:", err);
    return [];
  }
}

/**
 * Get server configuration by address
 */
export async function getServerByAddress(
  address: string
): Promise<ServerConfig | null> {
  if (!supabaseUrl || !supabaseKey) {
    return null;
  }

  try {
    const { data, error } = await supabase
      .from("servers")
      .select("*")
      .eq("address", address)
      .single();

    if (error && error.code !== "PGRST116") {
      console.error("Error fetching server:", error);
    }

    return data || null;
  } catch (err) {
    console.error("Error fetching server:", err);
    return null;
  }
}

/**
 * Create or update server configuration
 */
export async function upsertServer(config: ServerConfig): Promise<ServerConfig | null> {
  if (!supabaseUrl || !supabaseKey) {
    return null;
  }

  try {
    const { data, error } = await supabase
      .from("servers")
      .upsert(
        {
          address: config.address,
          client: config.client,
          discord: config.discord,
          slot: config.slot,
          masked: config.masked,
          updated_at: new Date().toISOString(),
        },
        { onConflict: "address" }
      )
      .select()
      .single();

    if (error) {
      console.error("Error upserting server:", error);
      return null;
    }

    return data;
  } catch (err) {
    console.error("Error upserting server:", err);
    return null;
  }
}

/**
 * Delete server configuration
 */
export async function deleteServer(address: string): Promise<boolean> {
  if (!supabaseUrl || !supabaseKey) {
    return false;
  }

  try {
    const { error } = await supabase.from("servers").delete().eq("address", address);

    if (error) {
      console.error("Error deleting server:", error);
      return false;
    }

    return true;
  } catch (err) {
    console.error("Error deleting server:", err);
    return false;
  }
}
