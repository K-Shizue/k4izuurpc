import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Trash2, Plus, Copy, Check } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";

interface ServerConfig {
  client: string;
  discord: string;
  slot: string;
  masked: string;
}

interface ServersData {
  [key: string]: ServerConfig;
}

export default function Home() {
  const [servers, setServers] = useState<ServersData>({});
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState<string | null>(null);

  // Form state for adding new server
  const [formData, setFormData] = useState({
    address: "",
    client: "1055101091504717924",
    discord: "",
    slot: "1000",
    masked: "_masked",
  });

  // Fetch all servers on mount
  useEffect(() => {
    fetchServers();
  }, []);

  const fetchServers = async () => {
    try {
      setLoading(true);
      const response = await fetch("/api/servers");
      if (response.ok) {
        const data = await response.json();
        setServers(data);
      }
    } catch (error) {
      toast.error("Failed to load servers");
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddServer = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.address.trim()) {
      toast.error("Please enter a server address");
      return;
    }

    try {
      const response = await fetch("/api/servers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      if (response.ok) {
        toast.success("Server added successfully!");
        setFormData({
          address: "",
          client: "1055101091504717924",
          discord: "",
          slot: "1000",
          masked: "_masked",
        });
        fetchServers();
      } else {
        toast.error("Failed to add server");
      }
    } catch (error) {
      toast.error("Error adding server");
      console.error(error);
    }
  };

  const handleDeleteServer = async (address: string) => {
    if (!confirm(`Delete server ${address}?`)) return;

    try {
      const response = await fetch(`/api/servers/${encodeURIComponent(address)}`, {
        method: "DELETE",
      });

      if (response.ok) {
        toast.success("Server deleted successfully!");
        fetchServers();
      } else {
        toast.error("Failed to delete server");
      }
    } catch (error) {
      toast.error("Error deleting server");
      console.error(error);
    }
  };

  const copyToClipboard = (text: string, address: string) => {
    navigator.clipboard.writeText(text);
    setCopied(address);
    setTimeout(() => setCopied(null), 2000);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-950 dark:to-slate-900 p-4 md:p-8">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-slate-900 dark:text-white mb-2">
            RPC Omega Configuration
          </h1>
          <p className="text-lg text-slate-600 dark:text-slate-400">
            Manage Discord RPC settings for your SA-MP servers
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Add Server Form */}
          <Card className="lg:col-span-1 h-fit">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Plus className="w-5 h-5" />
                Add Server
              </CardTitle>
              <CardDescription>Add a new server configuration</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleAddServer} className="space-y-4">
                <div>
                  <Label htmlFor="address">Server Address (IP:PORT)</Label>
                  <Input
                    id="address"
                    placeholder="127.0.0.1:7777"
                    value={formData.address}
                    onChange={(e) =>
                      setFormData({ ...formData, address: e.target.value })
                    }
                    className="mt-1"
                  />
                </div>

                <div>
                  <Label htmlFor="client">Discord App ID</Label>
                  <Input
                    id="client"
                    placeholder="1055101091504717924"
                    value={formData.client}
                    onChange={(e) =>
                      setFormData({ ...formData, client: e.target.value })
                    }
                    className="mt-1"
                  />
                </div>

                <div>
                  <Label htmlFor="discord">Discord Invite Code</Label>
                  <Input
                    id="discord"
                    placeholder="YOUR_CODE"
                    value={formData.discord}
                    onChange={(e) =>
                      setFormData({ ...formData, discord: e.target.value })
                    }
                    className="mt-1"
                  />
                </div>

                <div>
                  <Label htmlFor="slot">Max Players</Label>
                  <Input
                    id="slot"
                    placeholder="1000"
                    value={formData.slot}
                    onChange={(e) =>
                      setFormData({ ...formData, slot: e.target.value })
                    }
                    className="mt-1"
                  />
                </div>

                <div>
                  <Label htmlFor="masked">Mask Keyword</Label>
                  <Input
                    id="masked"
                    placeholder="_masked"
                    value={formData.masked}
                    onChange={(e) =>
                      setFormData({ ...formData, masked: e.target.value })
                    }
                    className="mt-1"
                  />
                </div>

                <Button type="submit" className="w-full">
                  Add Server
                </Button>
              </form>
            </CardContent>
          </Card>

          {/* Servers List */}
          <div className="lg:col-span-2">
            <Card>
              <CardHeader>
                <CardTitle>Configured Servers</CardTitle>
                <CardDescription>
                  {Object.keys(servers).length} server{Object.keys(servers).length !== 1 ? "s" : ""} configured
                </CardDescription>
              </CardHeader>
              <CardContent>
                {loading ? (
                  <div className="text-center py-8 text-slate-500">Loading...</div>
                ) : Object.keys(servers).length === 0 ? (
                  <div className="text-center py-8 text-slate-500">
                    No servers configured yet. Add one to get started!
                  </div>
                ) : (
                  <div className="space-y-4">
                    {Object.entries(servers).map(([address, config]) => (
                      <div
                        key={address}
                        className="border border-slate-200 dark:border-slate-700 rounded-lg p-4 hover:bg-slate-50 dark:hover:bg-slate-900/50 transition"
                      >
                        <div className="flex justify-between items-start mb-3">
                          <div>
                            <h3 className="font-semibold text-slate-900 dark:text-white">
                              {address}
                            </h3>
                            <p className="text-sm text-slate-600 dark:text-slate-400">
                              Discord: {config.discord || "Not set"}
                            </p>
                          </div>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleDeleteServer(address)}
                            className="text-red-600 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-950"
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>

                        <div className="grid grid-cols-2 gap-2 text-sm">
                          <div className="bg-slate-100 dark:bg-slate-800 p-2 rounded">
                            <p className="text-xs text-slate-600 dark:text-slate-400">
                              App ID
                            </p>
                            <div className="flex items-center justify-between mt-1">
                              <code className="text-xs font-mono text-slate-900 dark:text-white truncate">
                                {config.client}
                              </code>
                              <button
                                onClick={() => copyToClipboard(config.client, `client-${address}`)}
                                className="ml-2 text-slate-500 hover:text-slate-700 dark:hover:text-slate-300"
                              >
                                {copied === `client-${address}` ? (
                                  <Check className="w-3 h-3" />
                                ) : (
                                  <Copy className="w-3 h-3" />
                                )}
                              </button>
                            </div>
                          </div>

                          <div className="bg-slate-100 dark:bg-slate-800 p-2 rounded">
                            <p className="text-xs text-slate-600 dark:text-slate-400">
                              Max Players
                            </p>
                            <code className="text-xs font-mono text-slate-900 dark:text-white">
                              {config.slot}
                            </code>
                          </div>

                          <div className="bg-slate-100 dark:bg-slate-800 p-2 rounded col-span-2">
                            <p className="text-xs text-slate-600 dark:text-slate-400">
                              Mask Keyword
                            </p>
                            <code className="text-xs font-mono text-slate-900 dark:text-white">
                              {config.masked}
                            </code>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Documentation */}
        <Card className="mt-8">
          <CardHeader>
            <CardTitle>API Documentation</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <h3 className="font-semibold text-slate-900 dark:text-white mb-2">
                Get Server Configuration
              </h3>
              <code className="block bg-slate-100 dark:bg-slate-800 p-3 rounded text-sm text-slate-900 dark:text-white overflow-x-auto">
                GET /server/[IP:PORT]
              </code>
              <p className="text-sm text-slate-600 dark:text-slate-400 mt-2">
                Example: <code className="bg-slate-100 dark:bg-slate-800 px-2 py-1 rounded">GET /server/127.0.0.1:7777</code>
              </p>
            </div>

            <div>
              <h3 className="font-semibold text-slate-900 dark:text-white mb-2">
                Response Format
              </h3>
              <pre className="bg-slate-100 dark:bg-slate-800 p-3 rounded text-sm text-slate-900 dark:text-white overflow-x-auto">
{`{
  "client": "1055101091504717924",
  "discord": "YOUR_CODE",
  "slot": "1000",
  "masked": "_masked"
}`}
              </pre>
            </div>

            <div>
              <h3 className="font-semibold text-slate-900 dark:text-white mb-2">
                MoonLoader Script Integration
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-400">
                Update the Vercel URL in your MoonLoader script to point to this server:
              </p>
              <code className="block bg-slate-100 dark:bg-slate-800 p-3 rounded text-sm text-slate-900 dark:text-white mt-2 overflow-x-auto">
                https://your-domain.vercel.app/server/
              </code>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
