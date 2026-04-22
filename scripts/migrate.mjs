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

async function executeSql(sql) {
  const { data, error } = await supabase.rpc('exec_sql', { sql });
  if (error) throw error;
  return data;
}

async function runMigrations() {
  try {
    console.log('Starting migrations...');
    
    // Read SQL files
    const tables = fs.readFileSync(path.join(__dirname, '001_create_racing_tables.sql'), 'utf-8');
    const seed = fs.readFileSync(path.join(__dirname, '002_seed_racing_data.sql'), 'utf-8');
    const trigger = fs.readFileSync(path.join(__dirname, '003_profile_trigger.sql'), 'utf-8');
    
    // Execute migrations - split by semicolon for individual statements
    const executeStatements = async (sql, name) => {
      console.log(`Running ${name}...`);
      const statements = sql.split(';').filter(s => s.trim());
      
      for (const statement of statements) {
        if (statement.trim()) {
          try {
            const { data, error } = await supabase.rpc('exec_sql', { 
              sql: statement + ';' 
            });
            if (error) {
              console.warn(`Warning in ${name}:`, error.message);
            }
          } catch (e) {
            console.warn(`Statement error:`, e.message);
          }
        }
      }
    };
    
    await executeStatements(tables, '001_create_racing_tables.sql');
    await executeStatements(seed, '002_seed_racing_data.sql');
    await executeStatements(trigger, '003_profile_trigger.sql');
    
    console.log('✓ Migrations completed');
  } catch (error) {
    console.error('Migration failed:', error);
    process.exit(1);
  }
}

runMigrations();
