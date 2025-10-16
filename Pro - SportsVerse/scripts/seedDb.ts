#!/usr/bin/env tsx

import { supabaseAdmin } from '../lib/supabase'
import { readFileSync } from 'fs'
import { join } from 'path'

async function seedDatabase() {
  try {
    console.log('🌱 Seeding SportsVerse database...')
    
    const seedPath = join(process.cwd(), 'sql', 'seed.sql')
    const seed = readFileSync(seedPath, 'utf-8')
    
    const { error } = await supabaseAdmin.rpc('exec_sql', {
      sql: seed
    })
    
    if (error) {
      console.error('❌ Seed error:', error)
      process.exit(1)
    }
    
    console.log('✅ Database seeded successfully')
    
  } catch (error) {
    console.error('❌ Database seeding failed:', error)
    process.exit(1)
  }
}

// Run if called directly
if (require.main === module) {
  seedDatabase()
}