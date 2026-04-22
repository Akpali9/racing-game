import { createClient } from '@supabase/supabase-js';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseServiceKey) {
  console.error('Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseServiceKey);

async function runMigration(filename) {
  const filePath = path.join(__dirname, filename);
  const sql = fs.readFileSync(filePath, 'utf-8');
  
  console.log(`Running migration: ${filename}`);
  
  try {
    const { error } = await supabase.rpc('exec', { sql });
    if (error) throw error;
    console.log(`✓ ${filename} completed`);
  } catch (err) {
    console.error(`✗ ${filename} failed:`, err.message);
    throw err;
  }
}

async function main() {
  try {
    // Test connection
    const { data, error } = await supabase.auth.admin.listUsers();
    if (error) throw error;
    
    console.log('Connected to Supabase');
    
    // Run migrations
    await runMigration('001_create_racing_tables.sql');
    await runMigration('002_seed_racing_data.sql');
    await runMigration('003_profile_trigger.sql');
    
    console.log('\n✓ All migrations completed successfully');
  } catch (err) {
    console.error('Migration failed:', err);
    process.exit(1);
  }
}

main();
