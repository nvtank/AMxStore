const axios = require('axios');

async function addTestProduct() {
    try {
        const product = {
            name: 'Test Product Minimal',
            price: 2000
        };

        console.log('📤 Đang gửi request tạo sản phẩm với minimal data...');
        console.log('📦 Dữ liệu:', JSON.stringify(product, null, 2));

        const response = await axios.post('http://localhost:3001/products', product);
        console.log('✅ Đã thêm sản phẩm test thành công!');
        console.log('📦 ID sản phẩm:', response.data._id);
        console.log('💰 Giá:', response.data.price, 'VND');
        console.log('📝 Tên:', response.data.name);
    } catch (error) {
        console.error('❌ Lỗi khi thêm sản phẩm:');
        if (error.response) {
            console.error('Status:', error.response.status);
            console.error('Data:', error.response.data);
        } else {
            console.error('Error:', error.message);
        }
    }
}

addTestProduct();