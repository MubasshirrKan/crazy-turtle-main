import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient({ datasourceUrl: process.env.DATABASE_URL })

async function main() {
  const email = 'kismetglow@gmail.com'
  const password = await bcrypt.hash('kismetglow@gmail.com', 10)

  const admin = await prisma.adminUser.upsert({
    where: { email },
    update: { password },
    create: { email, password },
  })

  console.log('Admin user seeded:', admin.email)

  // Seed Brand Logos if empty
  const logoCount = await prisma.brandLogo.count()
  if (logoCount === 0) {
    console.log('Seeding 18 default brand logos...')
    const defaultLogos = Array.from({ length: 18 }, (_, i) => ({
      publicId: `static-logo-${i + 1}`,
      url: `/images/logos/${i + 1}.webp`,
      name: `Default Logo ${i + 1}`,
    }))

    await prisma.brandLogo.createMany({
      data: defaultLogos,
    })
    console.log('Default logos seeded.')
  }
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
