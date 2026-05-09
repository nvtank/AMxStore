const { MongoClient } = require('mongodb');

async function checkAdmin() {
  const uri = 'mongodb+srv://admin:TuanAnh_205@cluster0.xyyvlao.mongodb.net/?appName=Cluster0';
  const client = new MongoClient(uri);

  try {
    await client.connect();
    console.log('✅ Đã kết nối tới MongoDB');

    const db = client.db('amxstore');
    const users = db.collection('users');

    const admin = await users.findOne({ email: 'admin@amxstore.com' });
    if (admin) {
      console.log('✅ Tài khoản admin tồn tại:');
      console.log('📧 Email:', admin.email);
      console.log('👤 Name:', admin.name);
      console.log('🔒 Role:', admin.role);
      console.log('🔑 Password hash exists:', !!admin.password);
      console.log('📅 Created:', admin.createdAt);
    } else {
      console.log('❌ Tài khoản admin không tồn tại');
    }

  } catch (err) {
    console.error('❌ Lỗi:', err);
  } finally {
    await client.close();
    console.log('🔌 Đã đóng kết nối MongoDB');
  }
}

checkAdmin();