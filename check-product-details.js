const { MongoClient } = require('mongodb');

async function checkProductDetails() {
    const uri = 'mongodb+srv://admin:TuanAnh_205@cluster0.xyyvlao.mongodb.net/?appName=Cluster0';
    const client = new MongoClient(uri);

    try {
        await client.connect();
        console.log('✅ Đã kết nối tới MongoDB');

        const database = client.db('amxstore');
        const products = database.collection('products');

        const allProducts = await products.find({}).toArray();
        console.log(`📦 Tổng số sản phẩm: ${allProducts.length}`);

        allProducts.forEach((product, index) => {
            console.log(`\n--- Sản phẩm ${index + 1} ---`);
            console.log(`ID: ${product._id}`);
            console.log(`Name: ${product.name}`);
            console.log(`Price: ${product.price}`);
            console.log(`is_active: ${product.is_active}`);
            console.log(`category: ${product.category}`);
            console.log(`createdAt: ${product.createdAt}`);
        });

    } catch (error) {
        console.error('❌ Lỗi:', error);
    } finally {
        await client.close();
        console.log('🔌 Đã đóng kết nối MongoDB');
    }
}

checkProductDetails();