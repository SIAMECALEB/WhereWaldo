import express from "express"
import { PrismaClient } from "@prisma/client"

const router = express.Router()
const prisma = new PrismaClient()

router.post("/start", async (req, res) => {
  try {
    // Get all characters to include in response
    const characters = await prisma.character.findMany()
    
    // Create new game
    const game = await prisma.game.create({})
    
    res.json({ 
      gameId: game.id, 
      startTime: game.startTime,
      characters: characters.map(c => ({ id: c.id, name: c.name })),
      totalToFind: characters.length,
      message: "Game started! Find all the characters by clicking on the image."
    })
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: "Could not start game" })
  }
})

export default router
