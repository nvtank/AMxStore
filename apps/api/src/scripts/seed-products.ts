import * as fs from 'fs';
import * as path from 'path';
import * as crypto from 'crypto';
import axios from 'axios';
import { v2 as cloudinary } from 'cloudinary';
import { MongoClient, ObjectId } from 'mongodb';
import * as dotenv from 'dotenv';

dotenv.config({ path: path.join(__dirname, '../../.env') });

// Configure Cloudinary
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/amxstore';
const IMG_DIR = path.join(__dirname, '../../../web/src/assets/product');

async function uploadToCloudinary(filePath: string) {
  try {
    const result = await cloudinary.uploader.upload(filePath, {
      folder: 'amxstore/products',
    });
    return result.secure_url;
  } catch (error) {
    console.error('Cloudinary upload error:', error);
    return null;
  }
}

const PRODUCT_TEMPLATES = [
  {
    name: 'Yonex Astrox 99 Pro White Tiger',
    brand: 'Yonex',
    price: 4550000,
    sale_price: 3890000,
    skill_level: 'Professional',
    weight: '4U (83g)',
    grip_size: 'G5',
    balance_point: 'Head Heavy (305mm)',
    shaft_flexibility: 'Stiff',
    max_tension: 28,
    frame_material: 'HM Graphite / Namd / Volume Cut Resin / Tungsten',
    country: 'Japan',
    release_year: 2024,
    warranty: '12 months',
    technologies: ['Namd', 'Rotational Generator System', 'Power Assist Bumper', 'Solid Feel Core'],
    attack_rating: 10,
    defense_rating: 7,
    speed_rating: 8,
    control_rating: 9,
    description: 'Vợt cầu lông Yonex Astrox 99 Pro là dòng vợt cao cấp nhất của Yonex, được thiết kế cho lối đánh tấn công mạnh mẽ. Với công nghệ Namd tiên tiến, vợt mang lại những cú smash uy lực và độ ổn định cao.',
    marketing_description: 'Nâng tầm đẳng cấp thi đấu với Yonex Astrox 99 Pro. Sự kết hợp hoàn hảo giữa sức mạnh và tốc độ, giúp bạn làm chủ mọi đường cầu trên sân đấu.',
    tags: ['Attack', 'Professional', 'Japan'],
  },
  {
    name: 'Victor Thruster Ryuga Metallic',
    brand: 'Victor',
    price: 4200000,
    sale_price: 3650000,
    skill_level: 'Professional',
    weight: '3U (88g)',
    grip_size: 'G5',
    balance_point: 'Super Head Heavy',
    shaft_flexibility: 'Stiff',
    max_tension: 31,
    frame_material: 'High Resilience Modulus Graphite + Metallic Carbon Fiber',
    country: 'Taiwan',
    release_year: 2024,
    warranty: '12 months',
    technologies: ['WES 2.0', 'Anti-Torsion System', 'Metallic Carbon Fiber', 'Power Box'],
    attack_rating: 10,
    defense_rating: 6,
    speed_rating: 7,
    control_rating: 8,
    description: 'Victor Thruster Ryuga Metallic là vũ khí tối thượng của Lee Zii Jia. Cấu trúc Metallic giúp tăng cường độ cứng cáp của khung, cho phép những cú đập cầu có tốc độ bay cực nhanh.',
    marketing_description: 'Sức mạnh hủy diệt trong tầm tay. Ryuga Metallic không chỉ là một cây vợt, nó là biểu tượng của tinh thần chiến binh quả cảm.',
    tags: ['Power', 'Metallic', 'Dragon'],
  },
  {
    name: 'Li-Ning Aeronaut 9000C (Combat)',
    brand: 'Li-Ning',
    price: 5200000,
    sale_price: 4450000,
    skill_level: 'Professional',
    weight: '3U (87g)',
    grip_size: 'S1',
    balance_point: 'Head Heavy',
    shaft_flexibility: 'Medium Stiff',
    max_tension: 32,
    frame_material: 'Military Grade Carbon Fiber',
    country: 'China',
    release_year: 2023,
    warranty: '6 months',
    technologies: ['Aeronaut Technology Portal', 'TB Nano', 'Hot Melt', 'Wing Stabilizer'],
    attack_rating: 9,
    defense_rating: 8,
    speed_rating: 8,
    control_rating: 9,
    description: 'Aeronaut 9000C sử dụng công nghệ rãnh thoát khí giúp giảm tối đa lực cản không khí, tăng tốc độ vung vợt đáng kể.',
    marketing_description: 'Xé toạc không gian với Aeronaut 9000C. Dòng Combat dành cho những người chơi thích kiểm soát trận đấu bằng những cú đánh uy lực từ cuối sân.',
    tags: ['Aeronaut', 'Combat', 'Control'],
  },
  {
    name: 'Mizuno Fortius 11 Power',
    brand: 'Mizuno',
    price: 4800000,
    sale_price: 4100000,
    skill_level: 'Professional',
    weight: '4U (84g)',
    grip_size: 'G6',
    balance_point: 'Head Heavy',
    shaft_flexibility: 'Stiff',
    max_tension: 29,
    frame_material: 'High Elastic Graphite + Graphite (Solid Carbon Concept)',
    country: 'Japan',
    release_year: 2024,
    warranty: '12 months',
    technologies: ['Beyond Force System', 'Torque Technology', 'Aero Groove', 'Solid Carbon Concept'],
    attack_rating: 9,
    defense_rating: 8,
    speed_rating: 9,
    control_rating: 9,
    description: 'Mizuno Fortius 11 Power tập trung vào việc tối ưu hóa điểm ngọt và sức mạnh bộc phát. Vợt mang lại cảm giác thoát cầu cực tốt.',
    marketing_description: 'Đẳng cấp tinh hoa từ Nhật Bản. Fortius 11 Power giúp bạn thực hiện những cú đánh sắc sảo và chính xác tuyệt đối.',
    tags: ['Premium', 'Speed', 'Mizuno'],
  },
  {
    name: 'Yonex Nanoflare 1000Z',
    brand: 'Yonex',
    price: 4600000,
    sale_price: 3950000,
    skill_level: 'Professional',
    weight: '4U (83g)',
    grip_size: 'G5',
    balance_point: 'Head Light',
    shaft_flexibility: 'Extra Stiff',
    max_tension: 28,
    frame_material: 'HM Graphite / M40X / EX-HYPER MG',
    country: 'Japan',
    release_year: 2024,
    warranty: '12 months',
    technologies: ['Sonic Flare System', 'Aero Frame', 'Highly Elastic Carbon', 'M40X'],
    attack_rating: 8,
    defense_rating: 10,
    speed_rating: 10,
    control_rating: 9,
    description: 'Siêu phẩm tốc độ Nanoflare 1000Z phá vỡ mọi kỷ lục về tốc độ vung vợt. Dành cho người chơi thích lối đánh phản tạt, bắt lưới nhanh.',
    marketing_description: 'Tốc độ ánh sáng. Làm chủ mọi tình huống phản tạt với Nanoflare 1000Z - cây vợt nhanh nhất thế giới.',
    tags: ['Speed', 'Lightning', 'Defense'],
  },
];

async function seed() {
  const client = new MongoClient(MONGODB_URI);
  try {
    await client.connect();
    console.log('Connected to MongoDB');
    const db = client.db();
    const productColl = db.collection('products');
    const categoryColl = db.collection('categories');

    // Clear existing products
    console.log('Clearing existing products...');
    await productColl.deleteMany({});

    // Ensure category exists
    let cat = await categoryColl.findOne({ slug: 'vot-cau-long' });
    if (!cat) {
      const res = await categoryColl.insertOne({
        name: 'Vợt Cầu Lông',
        slug: 'vot-cau-long',
        description: 'Các loại vợt cầu lông cao cấp',
        isActive: true,
        order: 1,
        createdAt: new Date(),
        updatedAt: new Date(),
      });
      cat = { _id: res.insertedId };
    }

    // Scan images
    const files = fs.readdirSync(IMG_DIR).filter(f => f.endsWith('.webp'));
    const groups: Record<string, string[]> = {};
    
    files.forEach(f => {
      const prefix = f[0]; // Logic: first digit is product ID
      if (!groups[prefix]) groups[prefix] = [];
      groups[prefix].push(f);
    });

    console.log(`Found ${Object.keys(groups).length} product groups`);

    for (const [prefix, fileList] of Object.entries(groups)) {
      const template = PRODUCT_TEMPLATES[parseInt(prefix) - 1] || PRODUCT_TEMPLATES[0];
      console.log(`Processing: ${template.name}...`);

      const imageUrls: string[] = [];
      for (const fileName of fileList.sort()) {
        const filePath = path.join(IMG_DIR, fileName);
        console.log(`  Uploading ${fileName}...`);
        const url = await uploadToCloudinary(filePath);
        if (url) imageUrls.push(url);
      }

      if (imageUrls.length === 0) continue;

      const slug = template.name.toLowerCase().replace(/ /g, '-').replace(/[^\w-]+/g, '');
      const existing = await productColl.findOne({ slug });
      
      const productData = {
        ...template,
        idsanpham: `SP-${crypto.randomUUID()}`,
        slug: existing ? `${slug}-${Date.now()}` : slug,
        sku: `AMX-${Math.random().toString(36).substring(2, 7).toUpperCase()}`,
        image_url: imageUrls[0],
        images: imageUrls,
        category: cat._id,
        stock: Math.floor(Math.random() * 50) + 10,
        sold_count: Math.floor(Math.random() * 200),
        view_count: Math.floor(Math.random() * 1000),
        is_active: true,
        is_hot: Math.random() > 0.5,
        is_new: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      await productColl.insertOne(productData);
      console.log(`  Seeded: ${template.name}`);
    }

    console.log('Done!');
  } catch (error) {
    console.error('Seed error:', error);
  } finally {
    await client.close();
  }
}

seed();
