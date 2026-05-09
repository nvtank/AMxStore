const { MongoClient } = require('mongodb');

async function addTestProduct() {
    const uri = 'mongodb+srv://admin:TuanAnh_205@cluster0.xyyvlao.mongodb.net/?appName=Cluster0';
    const client = new MongoClient(uri);

    try {
        await client.connect();
        console.log('✅ Đã kết nối tới MongoDB');

        const database = client.db('amxstore');
        const products = database.collection('products');

        const testProduct = {
            name: 'Sản phẩm test chuyển khoản',
            price: 2000,
            sale_price: 2000,
            description: 'Sản phẩm dùng để test chức năng thanh toán chuyển khoản',
            image_url: 'https://via.placeholder.com/300x300?text=Test+Product',
            images: ['https://via.placeholder.com/300x300?text=Test+Product'],
            brand: 'Test Brand',
            stock: 100,
            is_active: true,
            is_hot: false,
            is_new: false,
            tags: [],
            createdAt: new Date(),
            updatedAt: new Date()
        };

        const result = await products.insertOne(testProduct);
        console.log('✅ Đã thêm sản phẩm test thành công!');
        console.log('📦 ID sản phẩm:', result.insertedId);
        console.log('💰 Giá:', testProduct.price, 'VND');
        console.log('📝 Tên:', testProduct.name);

    } catch (error) {
        console.error('❌ Lỗi:', error);
    } finally {
        await client.close();
        console.log('🔌 Đã đóng kết nối MongoDB');
    }
}

addTestProduct();