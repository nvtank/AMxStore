const axios = require('axios');

async function createTestUser() {
  try {
    console.log('Creating test user...');
    const res = await axios.post('http://localhost:3001/auth/register', {
      email: 'test@amxstore.com',
      password: 'test123',
      name: 'Test User'
    });
    console.log('✅ Test user created!');
    console.log('Email: test@amxstore.com');
    console.log('Password: test123');
  } catch (error) {
    console.error('❌ Failed to create test user:');
    console.error('Message:', error.response?.data?.message || error.message);
  }
}

createTestUser();