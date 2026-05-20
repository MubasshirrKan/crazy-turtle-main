import { PrismaClient } from '@prisma/client'
const prisma = new PrismaClient()

async function main() {
  const privacyPolicy = "<h1>Privacy Policy</h1><p>Last Updated: April 2026</p><p>Welcome to Crazy Turtle ('we,' 'our,' or 'us'). We are committed to protecting your privacy.</p><h2>1. Information We Collect</h2><p>We collect information you provide directly to us when you request a meeting or use our AI services, including your name, email, and social media configuration details.</p><h2>2. Use of AI and Third Parties</h2><p>Our 'AI Poster Architect' uses Google Gemini. Prompts are shared with Google for content generation. We also integrate with Facebook, Instagram, LinkedIn, and Cloudinary to facilitate asset distribution.</p><h2>3. Data Security</h2><p>We implement industry-standard security measures to protect your tokens and personal information.</p>";

  const termsConditions = "<h1>Terms and Conditions</h1><p>By using Crazy Turtle services, you agree to these terms.</p><h2>1. Creative Services</h2><p>Crazy Turtle provides 360-degree marketing consultation. All AI-generated assets are provided 'as-is' based on user prompts.</p><h2>2. Social Media Distribution</h2><p>You are responsible for ensuring that content published via our platform complies with the terms of Facebook, Instagram, and LinkedIn.</p><h2>3. Limitation of Liability</h2><p>Crazy Turtle is not liable for any account restrictions or content takedowns by third-party social networks.</p>";

  await prisma.settings.upsert({
    where: { id: 1 },
    update: {
      privacyPolicy,
      termsConditions
    },
    create: {
      id: 1,
      privacyPolicy,
      termsConditions
    }
  })
  console.log('Legal content seeded successfully')
}

main()
  .catch(e => console.error(e))
  .finally(async () => await prisma.$disconnect())
