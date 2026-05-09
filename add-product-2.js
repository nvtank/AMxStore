const { MongoClient } = require('mongodb');

async function addAnotherTestProduct() {
    const uri = 'mongodb+srv://admin:TuanAnh_205@cluster0.xyyvlao.mongodb.net/?appName=Cluster0';
    const client = new MongoClient(uri);

    try {
        await client.connect();
        console.log('✅ Đã kết nối tới MongoDB');

        const database = client.db('amxstore');
        const products = database.collection('products');

        const testProduct2 = {
            name: 'Test Product 2',
            price: 3000,
            description: 'Another test product',
            brand: 'Test Brand 2',
            stock: 50,
            is_active: true,
            is_hot: false,
            is_new: true,
            tags: ['test'],
            createdAt: new Date(),
            updatedAt: new Date()
        };

        const result = await products.insertOne(testProduct2);
        console.log('✅ Đã thêm sản phẩm test thứ 2 thành công!');
        console.log('📦 ID sản phẩm:', result.insertedId);

        // Kiểm tra tổng số sản phẩm
        const count = await products.countDocuments();
        console.log(`📊 Tổng số sản phẩm hiện tại: ${count}`);

    } catch (error) {
        console.error('❌ Lỗi:', error);
    } finally {
        await client.close();
        console.log('🔌 Đã đóng kết nối MongoDB');
    }
}

addAnotherTestProduct();