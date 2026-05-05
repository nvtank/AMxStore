const { MongoClient } = require('mongodb');

async function seedCategories() {
  const uri = "mongodb+srv://nvtankwork2_db_user:kggSGMbuHIBooF5O@amxstore.ashoopa.mongodb.net/test?appName=AMxStore";
  const client = new MongoClient(uri);
  try {
    await client.connect();
    const db = client.db('test');
    
    const categories = [
      { name: "Vợt Cầu Lông", description: "Các loại vợt cầu lông chính hãng", slug: "vot-cau-long" },
      { name: "Giày Cầu Lông", description: "Giày cầu lông chuyên dụng", slug: "giay-cau-long" },
      { name: "Phụ Kiện", description: "Quấn cán, lưới, cước...", slug: "phu-kien" },
      { name: "Trang Phục", description: "Quần áo cầu lông", slug: "trang-phuc" },
      { name: "Balo & Túi", description: "Balo và bao vợt", slug: "balo-tui" }
    ];

    for (const cat of categories) {
      const existing = await db.collection('categories').findOne({ name: cat.name });
      if (!existing) {
        await db.collection('categories').insertOne({
          ...cat,
          createdAt: new Date(),
          updatedAt: new Date()
        });
      }
    }
    console.log("Categories seeded!");
  } catch (err) {
    console.error(err);
  } finally {
    await client.close();
  }
}

seedCategories();
