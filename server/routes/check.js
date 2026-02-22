import express from "express"
import { PrismaClient } from "@prisma/client"

const router = express.Router()
const prisma = new PrismaClient()

router.post("/", async (req, res) => {
  const { gameId, character, x, y } = req.body

  // Validate inputs
  if (!gameId || !character || x === undefined || y === undefined) {
    return res.status(400).json({ error: "Missing required fields: gameId, character, x, y" })
  }

  try {
    // Verify game exists
    const game = await prisma.game.findUnique({
      where: { id: gameId }
    })

    if (!game) {
      return res.status(404).json({ error: "Game not found" })
    }

    // Find character in database
    const dbCharacter = await prisma.character.findUnique({
      where: { name: character }
    })

    if (!dbCharacter) {
      return res.status(404).json({ error: `Character "${character}" not found in game` })
    }

    // Check if coordinates are within character bounds
    const isCorrect =
      x >= dbCharacter.xMin &&
      x <= dbCharacter.xMax &&
      y >= dbCharacter.yMin &&
      y <= dbCharacter.yMax

    if (!isCorrect) {
      return res.json({ 
        correct: false, 
        message: "Not quite right! Try clicking closer to the character.",
        character: dbCharacter.name
      })
    }

    // Try to record the found character
    try {
      await prisma.gameCharacter.create({
        data: {
          gameId,
          characterId: dbCharacter.id
        }
      })

      res.json({ 
        correct: true, 
        character: dbCharacter.name,
        message: `Found ${dbCharacter.name}! Great job!`
      })
    } catch (err) {
      if (err.code === "P2002") {
        // Character already found in this game
        return res.json({ 
          correct: true, 
          alreadyFound: true,
          character: dbCharacter.name,
          message: `${dbCharacter.name} was already found!`
        })
      }
      throw err
    }
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: "Check failed - please try again" })
  }
})

export default router

