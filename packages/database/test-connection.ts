import { createClient } from '@supabase/supabase-js';
import * as dotenv from 'dotenv';

// Load environment variables
dotenv.config({ path: '.env' });

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseAnonKey = process.env.SUPABASE_ANON_KEY;

async function testConnection() {
  console.log('🔌 Testing Supabase connection...');
  console.log(`📡 URL: ${supabaseUrl}`);
  
  if (!supabaseUrl || !supabaseAnonKey) {
    console.error('❌ Missing environment variables!');
    console.log('Please set SUPABASE_URL and SUPABASE_ANON_KEY in .env file');
    return;
  }

  const supabase = createClient(supabaseUrl, supabaseAnonKey);

  try {
    // Test 1: Check if we can connect to Supabase
    console.log('\n📊 Test 1: Checking API connection...');
    const { data, error } = await supabase.from('products').select('count', { count: 'exact', head: true });
    
    if (error) {
      console.error('❌ Connection failed:', error.message);
      return;
    }
    
    console.log('✅ API connection successful!');
    console.log(`📦 Total products in database: ${data?.count || 0}`);

    // Test 2: Try to fetch some data
    console.log('\n📊 Test 2: Fetching sample data...');
    const { data: products, error: productsError } = await supabase
      .from('products')
      .select('*')
      .limit(5);
    
    if (productsError) {
      console.error('❌ Failed to fetch products:', productsError.message);
    } else {
      console.log(`✅ Found ${products?.length || 0} products:`);
      products?.forEach(product => {
        console.log(`   - ${product.name} (${product.brand}) - $${product.price}`);
      });
    }

    // Test 3: Check Supabase Auth
    console.log('\n📊 Test 3: Checking Auth service...');
    const { data: authData, error: authError } = await supabase.auth.getSession();
    
    if (authError) {
      console.error('❌ Auth service error:', authError.message);
    } else {
      console.log('✅ Auth service is working!');
      console.log(`👤 Current session: ${authData.session ? 'Active' : 'None'}`);
    }

    // Test 4: Check Storage
    console.log('\n📊 Test 4: Checking Storage service...');
    const { data: buckets, error: storageError } = await supabase.storage.listBuckets();
    
    if (storageError) {
      console.error('❌ Storage service error:', storageError.message);
    } else {
      console.log('✅ Storage service is working!');
      console.log(`📁 Available buckets: ${buckets?.map(b => b.name).join(', ') || 'None'}`);
    }

    console.log('\n🎉 All tests completed! Supabase connection is working!');
    
  } catch (error) {
    console.error('❌ Unexpected error:', error);
  }
}

// Run the test
testConnection();