import express, { Request, Response } from "express";
import { createServer } from "http";
import path from "path";
import { fileURLToPath } from "url";
import { getAllServers, getServerByAddress, upsertServer, deleteServer, initializeDatabase, ServerConfig } from "./db.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// In-memory fallback database (used when Supabase is not configured)
const fallbackDatabase: { [key: string]: ServerConfig } = {
  "127.0.0.1:7777": {
    address: "127.0.0.1:7777",
    client: "1055101091504717924",
    discord: "YOUR_DISCORD_INVITE_CODE",
    slot: "1000",
    masked: "_masked",
  },
};

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_ANON_KEY;
const useDatabase = !!supabaseUrl && !!supabaseKey;

async function startServer() {
  const app = express();
  const server = createServer(app);

  // Initialize database if Supabase is configured
  if (useDatabase) {
    console.log("🗄️  Initializing Supabase database...");
    await initializeDatabase();
  } else {
    console.log("⚠️  Supabase not configured. Using in-memory storage.");
  }

  // Middleware
  app.use(express.json());

  // CORS middleware
  app.use((req, res, next) => {
    res.header("Access-Control-Allow-Origin", "*");
    res.header("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS");
    res.header("Access-Control-Allow-Headers", "Content-Type");
    if (req.method === "OPTIONS") {
      res.sendStatus(200);
    } else {
      next();
    }
  });

  // Health check endpoint
  app.get("/health", (req: Request, res: Response) => {
    res.status(200).json({
      status: "ok",
      database: useDatabase ? "supabase" : "memory",
      timestamp: new Date().toISOString(),
    });
  });

  // API Endpoint: Get server configuration
  app.get("/server/:address", async (req: Request, res: Response) => {
    const address = req.params.address;

    try {
      let config: ServerConfig | null = null;

      if (useDatabase) {
        config = await getServerByAddress(address);
      } else {
        config = fallbackDatabase[address] || null;
      }

      if (config) {
        res.status(200).json(config);
      } else {
        res.status(404).json({
          error: "Server not found",
          message: `No configuration found for ${address}`,
        });
      }
    } catch (error) {
      console.error("Error fetching server:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  // API Endpoint: Get all servers (for admin panel)
  app.get("/api/servers", async (req: Request, res: Response) => {
    try {
      let servers: ServerConfig[] = [];

      if (useDatabase) {
        servers = await getAllServers();
      } else {
        servers = Object.values(fallbackDatabase);
      }

      // Convert to object format for backward compatibility
      const serversObject: { [key: string]: Omit<ServerConfig, "address" | "id" | "created_at" | "updated_at"> } = {};
      servers.forEach((server) => {
        const { address, id, created_at, updated_at, ...config } = server;
        serversObject[address] = config;
      });

      res.status(200).json(serversObject);
    } catch (error) {
      console.error("Error fetching servers:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  // API Endpoint: Add or update a server configuration
  app.post("/api/servers", async (req: Request, res: Response) => {
    const { address, client, discord, slot, masked } = req.body;

    if (!address) {
      res.status(400).json({ error: "Address is required" });
      return;
    }

    try {
      const config: ServerConfig = {
        address,
        client: client || "1055101091504717924",
        discord: discord || "",
        slot: slot || "1000",
        masked: masked || "_masked",
      };

      let result: ServerConfig | null = null;

      if (useDatabase) {
        result = await upsertServer(config);
      } else {
        fallbackDatabase[address] = config;
        result = config;
      }

      if (result) {
        res.status(201).json({
          message: "Server configuration added/updated",
          address,
          config: result,
        });
      } else {
        res.status(500).json({ error: "Failed to save configuration" });
      }
    } catch (error) {
      console.error("Error adding server:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  // API Endpoint: Delete a server configuration
  app.delete("/api/servers/:address", async (req: Request, res: Response) => {
    const address = req.params.address;

    try {
      let success = false;

      if (useDatabase) {
        success = await deleteServer(address);
      } else {
        if (fallbackDatabase[address]) {
          delete fallbackDatabase[address];
          success = true;
        }
      }

      if (success) {
        res.status(200).json({ message: "Server configuration deleted", address });
      } else {
        res.status(404).json({ error: "Server not found" });
      }
    } catch (error) {
      console.error("Error deleting server:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  // Serve static files from dist/public in production
  const staticPath =
    process.env.NODE_ENV === "production"
      ? path.resolve(__dirname, "public")
      : path.resolve(__dirname, "..", "dist", "public");

  app.use(express.static(staticPath));

  // Handle client-side routing - serve index.html for all routes
  app.get("*", (_req, res) => {
    res.sendFile(path.join(staticPath, "index.html"));
  });

  const port = process.env.PORT || 3000;

  server.listen(port, () => {
    console.log(`🚀 RPC Omega Server running on http://localhost:${port}/`);
    console.log(`📡 API endpoint: http://localhost:${port}/server/[IP:PORT]`);
    console.log(`💾 Database: ${useDatabase ? "Supabase (PostgreSQL)" : "In-Memory (Fallback)"}`);
  });
}

startServer().catch(console.error);
