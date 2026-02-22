import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  await prisma.character.deleteMany({})
  
  await prisma.character.createMany({
    data: [
      {
        name: "Waldo",
        xMin: 0.40,
        xMax: 0.44,
        yMin: 0.58,
        yMax: 0.63
      },
      {
        name: "Wizard",
        xMin: 0.12,
        xMax: 0.16,
        yMin: 0.34,
        yMax: 0.40
      },
      {
        name: "Red Panda",
        xMin: 0.20,
        xMax: 0.25,
        yMin: 0.45,
        yMax: 0.52
      },
      {
        name: "Odlaw",
        xMin: 0.65,
        xMax: 0.70,
        yMin: 0.25,
        yMax: 0.32
      },
      {
        name: "Wilma",
        xMin: 0.55,
        xMax: 0.60,
        yMin: 0.68,
        yMax: 0.75
      },
      {
        name: "Whitebeard",
        xMin: 0.08,
        xMax: 0.12,
        yMin: 0.15,
        yMax: 0.22
      },
      {
        name: "Charlie",
        xMin: 0.75,
        xMax: 0.80,
        yMin: 0.50,
        yMax: 0.57
      },
      {
        name: "Wendy",
        xMin: 0.35,
        xMax: 0.40,
        yMin: 0.20,
        yMax: 0.27
      }
    ]
  })
  
  console.log("✅ Added 8 characters to the game!")
}

main()
  .then(() => console.log("✅ Seed completed"))
  .catch(console.error)
  .finally(async () => {
    await prisma.$disconnect()
  })

