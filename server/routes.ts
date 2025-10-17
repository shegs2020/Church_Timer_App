import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import fs from "fs/promises";
import path from "path";

export async function registerRoutes(app: Express): Promise<Server> {
  // Theme update endpoint
  app.post("/api/theme", async (req, res) => {
    try {
      const theme = req.body;
      await fs.writeFile(
        path.resolve(process.cwd(), "theme.json"),
        JSON.stringify(theme, null, 2)
      );
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: "Failed to update theme" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}