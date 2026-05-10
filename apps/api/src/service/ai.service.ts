import { Injectable } from '@nestjs/common';
import { GoogleGenerativeAI } from '@google/generative-ai';

@Injectable()
export class AiService {
  private genAI: GoogleGenerativeAI | null = null;
  private model: any = null;

  constructor() {
    this.initialize();
  }

  private currentApiKey: string | null = null;
  private currentModelName: string | null = null;

  private initialize() {
    const apiKey = process.env.GEMINI_API_KEY;
    const modelName = process.env.GEMINI_MODEL || 'gemini-1.5-flash';
    
    if (apiKey && (apiKey !== this.currentApiKey || modelName !== this.currentModelName)) {
      this.genAI = new GoogleGenerativeAI(apiKey);
      this.model = this.genAI.getGenerativeModel({ model: modelName });
      this.currentApiKey = apiKey;
      this.currentModelName = modelName;
    }
  }

  async compareProducts(p1: any, p2: any) {
    this.initialize();
    if (!this.model) {
      return {
        comparison_summary: "Gemini API Key chưa được cấu hình hoặc server chưa khởi động lại.",
        p1_pros: ["N/A"],
        p1_cons: ["N/A"],
        p2_pros: ["N/A"],
        p2_cons: ["N/A"],
        beginner_suitability: "Chưa có đánh giá",
        pro_suitability: "Chưa có đánh giá",
        recommendation: "Vui lòng kiểm tra lại file .env và restart server."
      };
    }

    const prompt = `
      Bạn là một chuyên gia về cầu lông. Hãy so sánh chi tiết hai sản phẩm sau đây:
      
      Sản phẩm 1:
      - Tên: ${p1.name}
      - Thương hiệu: ${p1.brand}
      - Giá: ${p1.price} VNĐ
      - Trọng lượng: ${p1.weight || 'Không rõ'}
      - Điểm cân bằng: ${p1.balance_point || 'Không rõ'}
      - Độ cứng: ${p1.shaft_flexibility || 'Không rõ'}
      - Mô tả: ${p1.description || 'Không có mô tả'}
      
      Sản phẩm 2:
      - Tên: ${p2.name}
      - Thương hiệu: ${p2.brand}
      - Giá: ${p2.price} VNĐ
      - Trọng lượng: ${p2.weight || 'Không rõ'}
      - Điểm cân bằng: ${p2.balance_point || 'Không rõ'}
      - Độ cứng: ${p2.shaft_flexibility || 'Không rõ'}
      - Mô tả: ${p2.description || 'Không có mô tả'}

      Hãy phân tích và trả về kết quả dưới dạng JSON (chỉ trả về code JSON, không kèm văn bản nào khác) với cấu trúc:
      {
        "comparison_summary": "string",
        "p1_pros": ["string"],
        "p1_cons": ["string"],
        "p2_pros": ["string"],
        "p2_cons": ["string"],
        "beginner_suitability": "string",
        "pro_suitability": "string",
        "recommendation": "string"
      }
    `;

    try {
      const result = await this.model.generateContent(prompt);
      const response = await result.response;
      const text = response.text();
      
      const extractJson = (str: string) => {
        try {
          const firstOpen = str.indexOf('{');
          const lastClose = str.lastIndexOf('}');
          if (firstOpen !== -1 && lastClose !== -1) {
            const candidate = str.substring(firstOpen, lastClose + 1);
            return JSON.parse(candidate);
          }
          return JSON.parse(str);
        } catch (e) {
          return null;
        }
      };

      const data = extractJson(text);
      if (data) return data;
      
      return {
        comparison_summary: "AI phản hồi không đúng định dạng.",
        p1_pros: [], p1_cons: [], p2_pros: [], p2_cons: [],
        beginner_suitability: "N/A",
        pro_suitability: "N/A",
        recommendation: "Hãy thử lại"
      };
    } catch (error) {
      console.error('Gemini AI Error:', error);
      return {
        comparison_summary: "Lỗi khi kết nối với AI (404 hoặc Invalid Key).",
        p1_pros: [], p1_cons: [], p2_pros: [], p2_cons: [],
        beginner_suitability: "Lỗi hệ thống",
        pro_suitability: "Lỗi hệ thống",
        recommendation: "Vui lòng kiểm tra lại API Key và Model trong .env"
      };
    }
  }

  async getRecommendations(user: any, products: any[]) {
    this.initialize();
    if (!this.model) return null;

    const prompt = `
      Bạn là một chuyên gia tư vấn vợt cầu lông chuyên nghiệp. 
      Dựa trên hồ sơ người dùng và danh sách sản phẩm của cửa hàng, hãy chọn ra 3 sản phẩm phù hợp nhất.

      Hồ sơ người dùng:
      - Tên: ${user.name}
      - Trình độ: ${user.skill_level || 'Người mới chơi'}
      - Lối chơi ưu thích: ${user.play_style || 'Cân bằng'}

      Danh sách sản phẩm hiện có:
      ${products.map(p => `- ID: ${p._id}, Tên: ${p.name}, Thương hiệu: ${p.brand}, Giá: ${p.price}, Trình độ: ${p.skill_level || 'Mọi cấp độ'}`).join('\n')}

      Hãy trả về kết quả dưới dạng JSON (chỉ trả về code JSON):
      {
        "reason": "Giải thích ngắn gọn tại sao bạn gợi ý những sản phẩm này dựa trên trình độ người dùng (1-2 câu)",
        "recommended_product_ids": ["id1", "id2", "id3"]
      }
    `;

    try {
      const result = await this.model.generateContent(prompt);
      const response = await result.response;
      const text = response.text();
      
      // Hàm bóc tách JSON cực mạnh
      const extractJson = (str: string) => {
        try {
          const firstOpen = str.indexOf('{');
          const lastClose = str.lastIndexOf('}');
          if (firstOpen !== -1 && lastClose !== -1) {
            const candidate = str.substring(firstOpen, lastClose + 1);
            return JSON.parse(candidate);
          }
          return JSON.parse(str);
        } catch (e) {
          console.error('Failed to parse AI JSON:', str);
          return null;
        }
      };

      const data = extractJson(text);
      if (data && data.recommended_product_ids) return data;
      return null;
    } catch (error) {
      console.error('Gemini Recommendation Error:', error);
      return null;
    }
  }
}
