
import { createClient } from '@supabase/supabase-js';
import * as fs from 'fs';
import * as path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load env from parent directory
const envPath = path.resolve(__dirname, '../.env');
if (fs.existsSync(envPath)) {
    const envConfig = fs.readFileSync(envPath, 'utf-8');
    envConfig.split('\n').forEach(line => {
        const [key, value] = line.split('=');
        if (key && value) {
            process.env[key.trim()] = value.trim();
        }
    });
} else {
    console.error('.env file not found at', envPath);
    process.exit(1);
}

const supabaseUrl = process.env.VITE_SUPABASE_URL;
const supabaseKey = process.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
    console.error('Missing Supabase credentials in .env');
    process.exit(1);
}

console.log('Connecting to Supabase at:', supabaseUrl);
const supabase = createClient(supabaseUrl, supabaseKey);

async function debug() {
    console.log('\n--- Probing Profiles Table ---');
    // Generate a random UUID
    const fakeId = '00000000-0000-0000-0000-' + Date.now().toString().slice(-12);

    console.log(`Attempting insert into profiles with fake ID: ${fakeId}`);

    // Attempt 1: Try with 'role' column
    const { error: insertError1 } = await supabase.from('profiles').insert({
        id: fakeId,
        name: 'Probe',
        role: 'student'
    });

    if (insertError1) {
        console.log('Insert WITH role failed:', insertError1.message);
        // Check if message mentions missing column
        if (insertError1.message.includes('column "role" of relation "profiles" does not exist')) {
            console.error('CONFIRMED: "role" column is missing!');
        }
    } else {
        console.log('Insert passed (unexpected due to FK)');
    }

    // Attempt 2: Try WITHOUT 'role' column
    const { error: insertError2 } = await supabase.from('profiles').insert({
        id: fakeId,
        name: 'Probe'
    });

    if (insertError2) {
        console.log('Insert WITHOUT role failed:', insertError2.message);
        if (insertError2.message.includes('violates not-null constraint')) {
            console.error('CONFIRMED: A column is missing a default value!');
        }
    }

    console.log('\n--- Done ---');
}

debug().catch(console.error);
