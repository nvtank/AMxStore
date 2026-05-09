const axios = require('axios');

async function test() {
  try {
    const loginRes = await axios.post('http://localhost:3001/auth/login', {
      email: 'admin@amxstore.com',
      password: 'admin123'
    });
    const token = loginRes.data.access_token;

    const confirmRes = await axios.post('http://localhost:3001/orders/auto-confirm-payments', {}, {
      headers: { Authorization: `Bearer ${token}` }
    });
    console.log('Auto-confirm result:', confirmRes.data);
  } catch (error) {
    console.error('Error:', error.response?.data || error.message);
  }
}

test();