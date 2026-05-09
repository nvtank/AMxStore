const xlsx = require('xlsx');
const axios = require('axios');

async function importData() {
    const workbook = xlsx.readFile('vnb_data_final.xlsx'); // Tên file của bạn
    const sheet = workbook.Sheets[workbook.SheetNames[0]];
    const data = xlsx.utils.sheet_to_json(sheet);

    for (const item of data) {
        try {
            // 1. Xử lý giá bị dính (48900004.890.000 -> 4890000)
            const rawPrice = String(item['Giá hiện tại']);
            const cleanPrice = parseInt(rawPrice.replace(/\s/g, '').match(/^\d+/)[0]);

            // 2. Xử lý max_tension (12.5kg -> 12.5)
            const rawTension = String(item['Sức căng tối đa'] || '12.5');
            const cleanTension = parseFloat(rawTension.replace(/[^\d.]/g, '')) || 12.5;

            const product = {
                name: item['Tên sản phẩm'],
                price: cleanPrice + 200000, // Giá gốc
                sale_price: cleanPrice,      // Giá bán
                description: item['Nội dung'],
                image_url: item['Link ảnh'],
                images: [item['Link ảnh']],
                max_tension: cleanTension,
                category: "ID_CATEGORY_VOT_CAU_LONG", // Lấy ID từ Compass/Atlas dán vào
                brand: item['Hãng'] || 'Khác',
                stock: 50,
                rating: 5
            };

            await axios.post('http://localhost:3001/products', product);
            console.log(`✅ Đã nhập: ${product.name}`);
        } catch (error) {
            console.error(`❌ Lỗi tại: ${item['Tên sản phẩm']}`, error.response?.data || error.message);
        }
    }
}

importData();