const axios = require('axios');
const cheerio = require('cheerio');

// ⚠️ Đổi cổng 3001 thành cổng Backend của bạn nếu khác
const API_URL = 'http://127.0.0.1:3001/products'; 

const BRANDS = [
  { name: 'Yonex', url: 'https://shopvnb.com/vot-cau-long-yonex.html' },
  { name: 'Victor', url: 'https://shopvnb.com/vot-cau-long-victor.html' },
  { name: 'Lining', url: 'https://shopvnb.com/vot-cau-long-lining.html' }
];

async function scrapeProductDetail(url, brandName) {
  try {
    // 🔥 ĐEO MẶT NẠ TRÌNH DUYỆT (Giả lập Chrome trên Windows)
    const { data } = await axios.get(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
        'Accept-Language': 'vi-VN,vi;q=0.9,en-US;q=0.8,en;q=0.7'
      }
    });
    
    const $ = cheerio.load(data);

    const name = $('h1').first().text().trim() || $('h1.title-product').text().trim();
    const priceStr = $('.price-now, .product-price, .special-price').text().replace(/\D/g, ''); 
    const price = parseInt(priceStr) || 1500000; 
    
    const imageUrl = $('.img-product img, .product-image-feature').attr('src') || 'https://via.placeholder.com/200';

    let weight = '', balance_point = '', max_tension = '', shaft_flexibility = '';
    
    $('.content-desc p, .product-summary p, .tech-specs p, table tr').each((i, el) => {
      const text = $(el).text();
      if (text.toLowerCase().includes('trọng lượng')) weight = text.split(':')[1]?.trim() || text;
      if (text.toLowerCase().includes('điểm cân bằng')) balance_point = text.split(':')[1]?.trim() || text;
      if (text.toLowerCase().includes('độ cứng')) shaft_flexibility = text.split(':')[1]?.trim() || text;
      if (text.toLowerCase().includes('sức căng')) max_tension = text.split(':')[1]?.trim() || text;
    });

    return {
      name: name || 'Vợt Cầu Lông Cao Cấp',
      brand: brandName,
      price: price + 200000, 
      sale_price: price,
      image_url: imageUrl,
      description: 'Sản phẩm chính hãng, nhập khẩu trực tiếp. Bảo hành uy tín 90 ngày.',
      weight: parseFloat((weight || '83').replace(/[^\d.]/g, '')) || 83,
      balance_point: parseFloat((balance_point || '295').replace(/[^\d.]/g, '')) || 295,
      shaft_flexibility: shaft_flexibility || 'Trung bình',
      max_tension: parseFloat((max_tension || '12.5').replace(/[^\d.]/g, '')) || 12.5,
      stock: Math.floor(Math.random() * 50) + 10,
      is_hot: Math.random() > 0.7,
      is_new: Math.random() > 0.8,
    };
  } catch (error) {
    // 🔥 BẬT LOA BÁO LỖI NẾU BỊ CHẶN HOẶC LỖI MẠNG
    console.log(`⚠️ Không thể cào link ${url}: ${error.message}`);
    return null;
  }
}

async function runScraper() {
  console.log("🚀 BẮT ĐẦU CÀO DỮ LIỆU TỪ SHOPVNB...");
  
  for (const brand of BRANDS) {
    console.log(`\n⏳ Đang quét danh mục hãng ${brand.name}...`);
    try {
      const { data } = await axios.get(brand.url);
      const $ = cheerio.load(data);
      
      const productLinks = [];
      
      // Bộ lưới quét siêu rộng tóm mọi link có đuôi .html
      $('.product-block a, .product-item a, .item a, .box-product a, .item-product a').each((i, el) => {
        let href = $(el).attr('href');
        if (href && href.includes('.html') && productLinks.length < 20) { // Lấy đủ 20 cái thì dừng
           // Chuẩn hóa link
           if (!href.startsWith('http')) {
  href = href.startsWith('/') ? `https://shopvnb.com${href}` : `https://shopvnb.com/${href}`;
}
           // Tránh trùng lặp link
           if (!productLinks.includes(href)) productLinks.push(href);
        }
      });

      console.log(`➡️ Tóm được ${productLinks.length} link sản phẩm của ${brand.name}. Bắt đầu bóc tách...`);

      // Chui vào từng link lấy thông tin và ném vào DB
      for (const link of productLinks) {
        const productData = await scrapeProductDetail(link, brand.name);
        
        if (productData) {
          try {
            // Bắn lên NestJS
            await axios.post(API_URL, productData);
            console.log(`✅ Thành công: ${productData.name}`);
          } catch (postError) {
            // 🔥 NẾU BACKEND TỪ CHỐI, NÓ SẼ IN RA LỖI Ở ĐÂY
            console.log(`❌ Backend đá văng [${productData.name}]:`, postError.response?.data || postError.message);
          }
        }
      }
    } catch (err) {
      console.log(`❌ Lỗi mạng khi tải trang ${brand.name}:`, err.message);
    }
  }
  console.log('\n🎉 HOÀN THÀNH TOÀN BỘ QUÁ TRÌNH CÀO DỮ LIỆU!');
}

runScraper();