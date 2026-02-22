import "dotenv/config"
import express from "express"
import path from "path"
import { fileURLToPath } from "url"
import gameRoutes from "./routes/game.js"
import checkRoutes from "./routes/check.js"
import { PrismaClient } from "@prisma/client"

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const app = express()
const prisma = new PrismaClient()

app.use(express.json())
app.use(express.static(path.join(__dirname, "..", "public")))

// API Routes
app.get("/api/status", (req, res) => {
  res.json({ 
    status: "🎮 Where's Waldo Game Server Running",
    version: "1.0.0",
    endpoints: {
      ui: "GET /",
      startGame: "POST /api/game/start",
      checkAnswer: "POST /api/check",
      getCharacters: "GET /api/characters",
      getGameStatus: "GET /api/game/:gameId"
    }
  })
})

// Get all characters
app.get("/api/characters", async (req, res) => {
  try {
    const characters = await prisma.character.findMany()
    res.json(characters)
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: "Failed to fetch characters" })
  }
})

// Get game status
app.get("/api/game/:gameId", async (req, res) => {
  try {
    const game = await prisma.game.findUnique({
      where: { id: req.params.gameId },
      include: {
        foundCharacters: {
          include: { character: true }
        }
      }
    })
    
    if (!game) {
      return res.status(404).json({ error: "Game not found" })
    }

    const allCharacters = await prisma.character.findMany()
    const foundCharacterIds = game.foundCharacters.map(fc => fc.characterId)
    const remaining = allCharacters.filter(c => !foundCharacterIds.includes(c.id))

    res.json({
      gameId: game.id,
      startTime: game.startTime,
      endTime: game.endTime,
      found: game.foundCharacters.map(fc => ({ id: fc.character.id, name: fc.character.name, foundAt: fc.foundAt })),
      remaining: remaining.map(c => c.name),
      totalCharacters: allCharacters.length,
      foundCount: game.foundCharacters.length
    })
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: "Failed to fetch game status" })
  }
})

app.use("/api/game", gameRoutes)
app.use("/api/check", checkRoutes)

// Serve HTML on root
app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "..", "public", "index.html"))
})

const PORT = process.env.PORT || 3000
app.listen(PORT, () => {
  console.log(`✅ Server running at http://localhost:${PORT}`)
  console.log(`🎮 Open http://localhost:${PORT} in your browser to play!`)
})
