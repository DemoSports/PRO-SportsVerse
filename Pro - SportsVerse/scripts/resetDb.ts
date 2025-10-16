#!/usr/bin/env tsx

import { supabaseAdmin } from '../lib/supabase'
import { readFileSync } from 'fs'
import { join } from 'path'

async function resetDatabase() {
  try {
    console.log('📍 Resetting SportsVerse database...')
    
    // Read and execute schema
    const schemaPath = join(process.cwd(), 'sql', 'schema.sql')
    const schema = readFileSync(schemaPath, 'utf-8')
    
    console.log('📄 Applying database schema...')
    const { error: schemaError } = await supabaseAdmin.rpc('exec_sql', {
      sql: schema
    })
    
    if (schemaError) {
      console.error('❌ Schema error:', schemaError)
      process.exit(1)
    }
    
    console.log('✅ Database schema applied successfully')
    
    // Apply seed data
    const seedPath = join(process.cwd(), 'sql', 'seed.sql')
    const seed = readFileSync(seedPath, 'utf-8')
    
    console.log('🌱 Seeding database with sample data...')
    const { error: seedError } = await supabaseAdmin.rpc('exec_sql', {
      sql: seed
    })
    
    if (seedError) {
      console.error('❌ Seed error:', seedError)
      process.exit(1)
    }
    
    console.log('✅ Database seeded successfully')
    console.log('
🎆 Database reset complete!')
    console.log('Sample data includes:')
    console.log('  - 3 clubs (FC Thunder, Lightning United, Storm Athletic)')
    console.log('  - 5 players with SmartStickers')
    console.log('  - Sample telemetry and XP data')
    console.log('  - Shop items and DAO proposals')
    console.log('\nYou can now start the application with: npm run dev')
    
  } catch (error) {
    console.error('❌ Database reset failed:', error)
    process.exit(1)
  }
}

// Run if called directly
if (require.main === module) {
  resetDatabase()
}