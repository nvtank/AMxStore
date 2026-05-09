const axios = require('axios');

async function test() {
  try {
    const loginRes = await axios.post('http://localhost:3001/auth/login', {
      email: 'admin@amxstore.com',
      password: 'admin123'
    });
    const token = loginRes.data.access_token;
    console.log('Token:', token);

    const ordersRes = await axios.get('http://localhost:3001/orders/my-orders', {
      headers: { Authorization: `Bearer ${token}` }
    });
    console.log('Orders:', ordersRes.data);
  } catch (error) {
    console.error('Error:', error.response?.data || error.message);
  }
}

test();