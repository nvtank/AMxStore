const { MongoClient } = require('mongodb');

async function testCreateProduct() {
    const uri = 'mongodb+srv://admin:TuanAnh_205@cluster0.xyyvlao.mongodb.net/?appName=Cluster0';
    const client = new MongoClient(uri);

    try {
        await client.connect();
        console.log('✅ Đã kết nối tới MongoDB');

        const database = client.db('amxstore');
        const products = database.collection('products');

        // Test tạo sản phẩm với minimal data
        const testProduct = {
            name: 'Test Product Minimal',
            price: 2000
        };

        console.log('📤 Đang tạo sản phẩm trong MongoDB...');
        const result = await products.insertOne(testProduct);
        console.log('✅ Đã tạo sản phẩm thành công trong MongoDB!');
        console.log('📦 ID:', result.insertedId);

        // Kiểm tra sản phẩm vừa tạo
        const createdProduct = await products.findOne({ _id: result.insertedId });
        console.log('📦 Sản phẩm vừa tạo:', createdProduct);

    } catch (error) {
        console.error('❌ Lỗi khi tạo sản phẩm trong MongoDB:', error);
    } finally {
        await client.close();
        console.log('🔌 Đã đóng kết nối MongoDB');
    }
}

testCreateProduct();