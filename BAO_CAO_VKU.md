# BÁO CÁO ĐỒ ÁN - HỆ THỐNG THƯƠNG MẠI ĐIỆN TỬ AMX STORE

---

## 1. PHÂN TÍCH CẤU TRÚC PROJECT
Qua quá trình ingest codebase, dự án **AMxStore** được xác định là một hệ thống **Hybrid E-commerce Platform** (Web + Mobile App + Backend API + Rule-based AI). Dự án sử dụng kiến trúc **Monorepo** (NPM Workspaces) với cấu trúc như sau:
- `apps/api/`: Backend server xây dựng bằng **NestJS**.
- `apps/mobile/`: Ứng dụng di động Cross-platform xây dựng bằng **React Native (Expo)**.
- `apps/web/`: Ứng dụng Web SPA quản trị và mua sắm xây dựng bằng **React (Vite)**.
- `packages/common/` & `packages/database/`: Các module dùng chung, chứa định nghĩa type và schema cơ sở dữ liệu.

## 2. TÓM TẮT CHỨC NĂNG HỆ THỐNG
Hệ thống giải quyết bài toán bán lẻ thiết bị thể thao (cầu lông) với 3 phân hệ chính:
- **Mobile App (End-user)**: Đăng nhập/Đăng ký, Tìm kiếm sản phẩm, Xem chi tiết thông số kỹ thuật vợt cầu lông, Thêm vào giỏ hàng, Thanh toán trực tuyến (PayOS), So sánh vợt (Compare), Trợ lý ảo tư vấn vợt (AI Chatbot), Quản lý đơn hàng.
- **Web App (Admin/User)**: Cung cấp giao diện mua sắm trên web và trang Dashboard cho Admin (`/admin`) để quản lý Sản phẩm, Đơn hàng, Mã giảm giá (Voucher), Người dùng và Đánh giá.
- **Backend (API)**: Cung cấp RESTful API, quản lý xác thực JWT, tương tác CSDL MongoDB, xử lý logic thanh toán qua PayOS webhook, lập lịch tự động kiểm tra trạng thái thanh toán (Payment Scheduler).

## 3. XÁC ĐỊNH STACK CÔNG NGHỆ
- **Backend**: NestJS, MongoDB (Mongoose ORM), JWT, PayOS, Cloudinary, Nodemailer.
- **Frontend Web**: ReactJS (Vite), TailwindCSS, Zustand, React Hook Form, React Router DOM.
- **Mobile App**: React Native (Expo), NativeWind (Tailwind for RN), React Navigation, Async Storage.
- **Architecture & Tooling**: Monorepo NPM, TypeScript, ESLint, Prettier.

---
---

# NỘI DUNG BÁO CÁO CHI TIẾT (CHUẨN VKU)

# MỞ ĐẦU

### 1. Lý do chọn đề tài
Cầu lông đang là một trong những môn thể thao phát triển mạnh mẽ nhất. Tuy nhiên, việc lựa chọn một cây vợt phù hợp với trình độ, lối chơi và thể trạng đòi hỏi người mua phải có kiến thức chuyên sâu về các thông số kỹ thuật (điểm cân bằng, độ cứng đũa vợt, trọng lượng...). Các nền tảng thương mại điện tử hiện tại thường chỉ dừng ở mức lọc sản phẩm cơ bản, thiếu sự tư vấn chuyên sâu. Do đó, việc xây dựng hệ thống **AMxStore** - nền tảng mua sắm chuyên biệt cho môn cầu lông tích hợp hệ thống trợ lý ảo tư vấn và công cụ so sánh thông số vợt là cực kỳ cần thiết.

### 2. Mục tiêu đề tài
- Xây dựng thành công kiến trúc hệ thống đa nền tảng (Backend, Web Admin, Mobile App).
- Tích hợp cổng thanh toán trực tuyến tự động (PayOS).
- Phát triển hệ thống AI Chatbot (Rule-based) hỗ trợ tư vấn chọn vợt cầu lông theo cá nhân hóa.
- Quản lý cơ sở dữ liệu phi cấu trúc tối ưu cho sản phẩm đa thuộc tính.

### 3. Phạm vi đề tài
- Hệ thống hỗ trợ ứng dụng di động trên Android/iOS và ứng dụng Web.
- Quản lý quy trình mua sắm từ lúc chọn sản phẩm đến khi thanh toán thành công.
- Không bao gồm các nghiệp vụ Logistics phức tạp (Giao hàng bên thứ ba).

### 4. Ý nghĩa thực tiễn
Đề tài mang tính ứng dụng cao, cung cấp một công cụ bán hàng hoàn chỉnh cho các cửa hàng thể thao, đồng thời nâng cao trải nghiệm mua sắm của người dùng cuối thông qua sự tư vấn tự động hóa.

---

# CHƯƠNG 1: TỔNG QUAN

### 1.1 Giới thiệu bài toán
Mua sắm trực tuyến thiết bị thể thao đặc thù như cầu lông đòi hỏi thông tin kỹ thuật cao. Người dùng thường gặp khó khăn trong việc đối chiếu các thông số như `balance_point`, `shaft_flexibility`, `max_tension`. Hệ thống AMxStore sinh ra để số hóa quy trình này.

### 1.2 Công nghệ liên quan
- **NestJS**: Framework Node.js tiên tiến áp dụng kiến trúc MVC và Dependency Injection, giúp backend dễ bảo trì, mở rộng.
- **MongoDB**: Cơ sở dữ liệu NoSQL, linh hoạt với các schema sản phẩm thay đổi thường xuyên.
- **React Native (Expo)**: Công nghệ Cross-platform tối ưu hiệu suất, giúp phát triển đồng thời iOS/Android từ một source code.

### 1.3 Phân tích giải pháp
Thay vì sử dụng các CMS có sẵn, dự án chọn xây dựng từ đầu (from scratch) sử dụng kiến trúc Monorepo để đảm bảo tính đồng bộ dữ liệu (TypeScript sharing) giữa các frontend client và backend, đồng thời dễ dàng custom logic tích hợp thanh toán PayOS qua Webhook.

---

# CHƯƠNG 2: PHÂN TÍCH VÀ THIẾT KẾ

### 2.1 Yêu cầu chức năng (Functional Requirements)
- **Module User**: Đăng nhập, đăng ký, quên mật khẩu. Xem lịch sử đơn hàng, cập nhật thông tin cá nhân.
- **Module Product**: Xem danh sách, chi tiết, tìm kiếm, lọc, so sánh 2 sản phẩm (Compare).
- **Module Cart & Order**: Thêm giỏ hàng, áp dụng Voucher, đặt hàng, thanh toán qua QR Code (PayOS).
- **Module ChatAssistant**: Khảo sát người dùng (Trình độ, Lối chơi, Ngân sách), trả về danh sách sản phẩm gợi ý (Top 3).
- **Module Admin**: Quản lý CRUD Sản phẩm, Người dùng, Đơn hàng, Voucher. Thống kê doanh thu.

### 2.2 Yêu cầu phi chức năng (Non-functional Requirements)
- **Bảo mật**: Mã hóa mật khẩu (Bcrypt), phân quyền Admin/User bằng JWT.
- **Hiệu năng**: Tốc độ phản hồi API < 500ms. Khởi tạo app < 3s.
- **Độ tin cậy**: Hệ thống xử lý đồng bộ trạng thái thanh toán chính xác.

### 2.3 Sơ đồ Use Case
```mermaid
usecaseDiagram
    actor Khách Hàng as User
    actor Quản Trị Viên as Admin

    User --> (Đăng nhập/Đăng ký)
    User --> (Tìm kiếm & Lọc Sản phẩm)
    User --> (So sánh vợt)
    User --> (Tư vấn qua AI Chatbot)
    User --> (Đặt hàng & Thanh toán PayOS)
    User --> (Đánh giá Sản phẩm)

    Admin --> (Đăng nhập)
    Admin --> (Quản lý Sản phẩm)
    Admin --> (Quản lý Đơn hàng)
    Admin --> (Quản lý Voucher)
    Admin --> (Xem Thống kê Dashboard)
```
*[Hình 2.1: Sơ đồ Use Case tổng quát của hệ thống]*

### 2.4 Thiết kế Cơ sở dữ liệu (Database Design)
Hệ thống sử dụng MongoDB. Dưới đây là lược đồ quan hệ logic giữa các collection cốt lõi:

```mermaid
erDiagram
    USER ||--o{ ORDER : "đặt"
    USER ||--o{ REVIEW : "viết"
    USER ||--o{ WISHLIST : "có"
    USER ||--|| CART : "sở hữu"
    PRODUCT ||--o{ ORDER_ITEM : "nằm trong"
    PRODUCT ||--o{ REVIEW : "được"
    CATEGORY ||--o{ PRODUCT : "phân loại"
    ORDER ||--o{ ORDER_ITEM : "bao gồm"
    VOUCHER ||--o{ ORDER : "áp dụng cho"

    USER {
        string _id
        string email
        string password
        string role
    }
    PRODUCT {
        string _id
        string name
        number price
        string weight
        string balance_point
        string shaft_flexibility
    }
    ORDER {
        string _id
        string user_id
        string status
        string payment_status
        string payos_order_id
    }
```
*[Hình 2.2: Sơ đồ quan hệ thực thể (ERD)]*

### 2.5 Kiến trúc hệ thống (System Architecture)
```mermaid
graph TD
    A[Mobile App - React Native] -->|REST API/JSON| C(NestJS API Gateway / Backend)
    B[Web App - React Vite] -->|REST API/JSON| C
    C --> D[(MongoDB)]
    C -->|Webhook/API| E[PayOS Payment Gateway]
    C -->|Upload| F[Cloudinary]
```
*[Hình 2.3: Sơ đồ Kiến trúc tổng thể]*

---

# CHƯƠNG 3: XÂY DỰNG HỆ THỐNG

### 3.1 Cấu trúc Project (Source Code Organization)
Dự án được ứng dụng chuẩn kiến trúc Monorepo:
- `apps/api/src`: Các module của backend (`auth`, `product`, `order`, `cart`, `payment`, `wishlist`, `schemas`). Áp dụng chặt chẽ Design Pattern **Dependency Injection** và **Decorator** của NestJS.
- `apps/mobile/src`: Tổ chức theo cấu trúc `screens/`, `components/`, `navigation/`, `services/`.
- `apps/web/src`: Tổ chức theo `pages/`, `components/`, `store/`, `api/`.

### 3.2 Luồng xác thực (Authentication Flow)
1. Client gửi `email` và `password` đến `POST /auth/login`.
2. Backend (AuthModule) kiểm tra cơ sở dữ liệu. Nếu hợp lệ, sử dụng `JwtService` sinh ra **Access Token**.
3. Client lưu token vào `AsyncStorage` (Mobile) hoặc `LocalStorage/Cookie` (Web).
4. Các request sau đó (ví dụ: lấy hồ sơ), Client gửi kèm header `Authorization: Bearer <token>`.
5. `JwtAuthGuard` tại backend sẽ giải mã token, xác thực quyền (User/Admin) và cho phép truy cập.

### 3.3 Tích hợp Thanh toán PayOS (Payment Flow)
```mermaid
sequenceDiagram
    participant User
    participant App
    participant NestJS
    participant PayOS
    
    User->>App: Bấm "Thanh toán"
    App->>NestJS: POST /order/create
    NestJS->>NestJS: Lưu Order (Status: PENDING)
    NestJS->>PayOS: Gọi API tạo link thanh toán (amount, orderCode)
    PayOS-->>NestJS: Trả về checkoutUrl & QR Code
    NestJS-->>App: Trả thông tin thanh toán cho Client
    App->>User: Hiển thị mã QR
    User->>PayOS: Quét mã chuyển khoản
    PayOS->>NestJS: Webhook: Xử lý giao dịch thành công
    NestJS->>NestJS: Cập nhật Order (Status: PAID)
```
*[Hình 3.1: Sequence Diagram luồng thanh toán]*

### 3.4 Phân tích Module AI Trợ Lý Tư Vấn (ChatAssistantScreen.tsx)
Mặc dù không sử dụng Machine Learning Model truyền thống, hệ thống tích hợp một **Rule-based Recommendation Engine** trực tiếp trên ứng dụng.
- **Thu thập Dữ liệu**: Chatbot lần lượt đặt câu hỏi lấy `Preferences`:
  1. Trình độ (`level`): Mới tập / Phong trào / Chuyên nghiệp.
  2. Lối chơi (`style`): Thiên công / Toàn diện / Phản tạt.
  3. Ngân sách (`price`): Dưới 1tr / 1-2.5tr / Trên 2.5tr.
- **Thuật toán Scoring (Chấm điểm tương thích)**:
  - Khi thu thập đủ dữ kiện, hàm `findRackets` được gọi.
  - Vòng lặp duyệt qua toàn bộ database sản phẩm. Mỗi sản phẩm có biến `matchScore = 0`.
  - **Logic Matching**: 
    - Nếu User chọn "Mới tập", thuật toán cộng điểm cho vợt có `shaft_flexibility` chứa từ khóa "dẻo", "trung bình", trọng lượng "4U", "5U".
    - Nếu User chọn "Thiên công", cộng điểm cho vợt có `balance_point > 295` (nặng đầu), chứa từ khóa "smash".
    - Nếu ngân sách phù hợp, cộng trọng số cao nhất (+5 điểm).
  - **Kết quả (Inference Flow)**: Sản phẩm được sort theo `matchScore` giảm dần và lấy Top 3 trả về giao diện Chatbot.

### 3.5 Phân tích Mobile Navigation & State Management
- **Navigation Flow**: Sử dụng `@react-navigation/bottom-tabs` cho màn hình chính (Home, Search, Cart, Profile) và `@react-navigation/native-stack` cho các màn hình detail (ProductDetail, Compare, ChatAssistant).
- **State Management**: Sử dụng React Hooks (`useState`, `useEffect`) kết hợp Context API/Prop Drilling tĩnh. Storage lưu local data (như Token, giỏ hàng tạm) qua `@react-native-async-storage/async-storage`.

### 3.6 Background Services Backend
Backend tích hợp module `payment-scheduler` sử dụng `@nestjs/schedule` (Cronjob).
- Nhiệm vụ: Tự động kiểm tra trạng thái các đơn hàng đang `PENDING` quá thời gian quy định, hoặc gọi polling API PayOS để đối soát giao dịch bị miss webhook, đảm bảo tính nhất quán dữ liệu.

---

# CHƯƠNG 4: KIỂM THỬ VÀ ĐÁNH GIÁ

### 4.1 Kịch bản kiểm thử (Test Cases)
| ID | Chức năng | Hành động | Kết quả mong đợi | Trạng thái |
|---|---|---|---|---|
| TC_01 | Đăng nhập | Nhập sai mật khẩu | Báo lỗi "Sai thông tin đăng nhập" | Pass |
| TC_02 | So sánh vợt | Chọn 2 vợt từ db | Render đúng bảng thông số song song | Pass |
| TC_03 | Chatbot AI | Chọn Mới tập + Thiên công | Gợi ý vợt 4U, dẻo, nặng đầu | Pass |
| TC_04 | Thanh toán | Thanh toán đúng QR | Đơn hàng tự động cập nhật PAID | Pass |

### 4.2 Đánh giá hệ thống
**Ưu điểm:**
- Giao diện (UI) hiện đại, đồng bộ trên cả Web và App nhờ Tailwind/NativeWind.
- Chức năng tư vấn vợt và so sánh mang lại giá trị thực tiễn rất cao, đánh trúng pain-point của người chơi cầu lông.
- Kiến trúc API chuẩn xác, dễ mở rộng, bảo mật cao.

**Nhược điểm & Hạn chế:**
- Thuật toán Chatbot hiện tại là Rule-based, phụ thuộc vào dữ liệu Text nhập sẵn từ database. Khó xử lý nếu Admin nhập sai format dữ liệu (ví dụ: Điểm cân bằng không phải là số).
- Chưa tích hợp Notification (Push notification) khi có trạng thái đơn hàng mới.

---

# CHƯƠNG 5: KẾT LUẬN VÀ HƯỚNG PHÁT TRIỂN

### 5.1 Kết quả đạt được
Đồ án đã hoàn thành xuất sắc việc xây dựng hệ sinh thái thương mại điện tử chuyên biệt, hoạt động mượt mà trên nền tảng di động và web, có tích hợp thanh toán nội địa thực tế và mang lại trải nghiệm tư vấn tự động hiệu quả.

### 5.2 Hướng phát triển
1. Nâng cấp ChatAssistant từ Rule-based thành NLP (Sử dụng API của OpenAI hoặc Gemini) để có thể trò chuyện tự nhiên với khách hàng.
2. Xây dựng Data pipeline để tự động lấy dữ liệu mô tả vợt từ các trang web lớn.
3. Tích hợp Real-time Notification (Socket.io hoặc Firebase Cloud Messaging) để thông báo vận chuyển.
4. Triển khai (Deployment) hệ thống lên Docker và AWS/Vercel.

---
*(Hết báo cáo)*
