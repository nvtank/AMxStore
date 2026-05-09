const bcrypt = require('bcrypt');
const { MongoClient } = require('mongodb');

async function createAdmin() {
  const uri = 'mongodb+srv://admin:TuanAnh_205@cluster0.xyyvlao.mongodb.net/?appName=Cluster0';
  const client = new MongoClient(uri);

  try {
    await client.connect();
    console.log('✅ Đã kết nối tới MongoDB');

    const db = client.db('amxstore');
    const hashedPassword = await bcrypt.hash('admin123', 10);

    const existing = await db.collection('users').findOne({ email: 'admin@amxstore.com' });
    if (existing) {
      await db.collection('users').updateOne(
        { email: 'admin@amxstore.com' },
        { $set: { password: hashedPassword, role: 'ADMIN' } }
      );
      console.log('✅ Admin đã được cập nhật!');
    } else {
      await db.collection('users').insertOne({
        email: 'admin@amxstore.com',
        password: hashedPassword,
        name: 'Super Admin',
        role: 'ADMIN',
        createdAt: new Date(),
        updatedAt: new Date()
      });
      console.log('✅ Admin đã được tạo!');
    }

    console.log('📧 Email: admin@amxstore.com');
    console.log('🔑 Password: admin123');

  } catch (err) {
    console.error('❌ Lỗi:', err);
  } finally {
    await client.close();
    console.log('🔌 Đã đóng kết nối MongoDB');
  }
}

createAdmin();