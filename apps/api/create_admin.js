require('dotenv').config();
const bcrypt = require('bcrypt');
const { MongoClient } = require('mongodb');

async function createAdmin() {
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error("No MONGODB_URI in .env");
  const client = new MongoClient(uri);
  try {
    await client.connect();
    const db = client.db('test');
    
    const hashedPassword = await bcrypt.hash('admin123', 10);
    
    const existing = await db.collection('users').findOne({ email: 'admin@amxstore.com' });
    if (existing) {
      await db.collection('users').updateOne(
        { email: 'admin@amxstore.com' },
        { $set: { password: hashedPassword, role: 'ADMIN' } }
      );
      console.log('Admin updated!');
    } else {
      await db.collection('users').insertOne({
        email: 'admin@amxstore.com',
        password: hashedPassword,
        name: 'Super Admin',
        role: 'ADMIN',
        createdAt: new Date(),
        updatedAt: new Date()
      });
      console.log('Admin created!');
    }
  } catch (err) {
    console.error(err);
  } finally {
    await client.close();
  }
}

createAdmin();
