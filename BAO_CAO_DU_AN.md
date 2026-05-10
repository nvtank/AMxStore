# Báo cáo Phân tích và Thiết kế Hệ thống Dự án AMxStore

## 1. Tổng quan dự án
- **Tên dự án**: AMxStore
- **Mô tả**: Nền tảng thương mại điện tử chuyên biệt cung cấp các sản phẩm cầu lông (vợt, giày, phụ kiện).
- **Kiến trúc**: Monorepo (sử dụng npm workspaces) giúp tối ưu hóa việc quản lý mã nguồn và chia sẻ tài nguyên.
- **Mục tiêu**: Cung cấp một hệ sinh thái mua sắm toàn diện bao gồm: App Mobile (dành cho khách hàng), Web App (dành cho khách hàng và trang quản trị Admin), và một API Server trung tâm xử lý logic.

## 2. Kiến trúc & Công nghệ cốt lõi
Dự án được chia thành 3 phần chính (apps) và các package dùng chung:

### 2.1. Backend (`apps/api`)
- **Framework**: NestJS - Cung cấp kiến trúc Module hóa (MVC) chặt chẽ, dễ bảo trì và mở rộng.
- **Cơ sở dữ liệu**: MongoDB (thông qua Mongoose ORM). Phù hợp với tính chất linh hoạt của các sản phẩm thương mại điện tử (nhiều thuộc tính động).
- **Xác thực & Bảo mật**: JWT (JSON Web Token), Passport, Bcrypt để mã hóa mật khẩu.
- **Thanh toán**: Tích hợp cổng thanh toán **PayOS** cho các giao dịch chuyển khoản nội địa.
- **Tiện ích khác**: Quản lý hình ảnh bằng Cloudinary, gửi email thông báo bằng Nodemailer, lập lịch tự động (Payment Scheduler).

### 2.2. Mobile App (`apps/mobile`)
- **Framework**: React Native thông qua Expo.
- **UI/UX**: NativeWind (sử dụng cú pháp của TailwindCSS cho React Native) giúp thiết kế giao diện nhanh chóng và nhất quán.
- **Điều hướng (Routing)**: React Navigation.
- **Chức năng**: Dành riêng cho trải nghiệm mua sắm của End-User trên thiết bị di động.

### 2.3. Web App (`apps/web`)
- **Framework**: React (Vite) - Tối ưu hóa tốc độ build và render SPA (Single Page Application).
- **UI/UX**: TailwindCSS kết hợp thư viện animation Motion, Swiper cho slider.
- **Quản lý trạng thái**: Zustand (state management) và React Hook Form (xử lý form).
- **Chức năng**: Cung cấp giao diện mua sắm trên web cho người dùng và một trang Dashboard quản trị cho Admin (`/admin`).

## 3. Phân tích Cấu trúc Dữ liệu (Database Schema)
Hệ thống lưu trữ trên MongoDB với các Schema (Collection) được thiết kế logic:
1. **User**: Lưu thông tin khách hàng/admin, thông tin xác thực, địa chỉ, và phân quyền (Roles).
2. **Category**: Quản lý phân loại sản phẩm.
3. **Product**: Chứa thông tin chi tiết của sản phẩm. Đặc biệt với Vợt cầu lông, schema lưu trữ các thông số kỹ thuật chuyên sâu như: Trọng lượng, Điểm cân bằng (Balance point), Độ cứng đũa (Shaft flexibility), Lực căng tối đa.
4. **Cart**: Giỏ hàng tạm thời của khách hàng.
5. **Order & OrderItem**: Lưu trữ hóa đơn, trạng thái giao hàng và trạng thái thanh toán (liên kết với hệ thống PayOS).
6. **Review**: Hệ thống đánh giá sao và bình luận của người dùng cho từng sản phẩm.
7. **Voucher**: Quản lý các mã giảm giá và chiến dịch khuyến mãi.
8. **Wishlist**: Danh sách sản phẩm yêu thích.

## 4. Phân tích Tính năng Hệ thống (System Features)

### 4.1. Hệ thống Khách hàng (User - Web & Mobile)
- **Xác thực người dùng**: Đăng ký, đăng nhập an toàn với JWT.
- **Luồng mua sắm (Shopping Flow)**: Tìm kiếm -> Lọc sản phẩm -> Thêm vào giỏ/Mua ngay -> Checkout -> Thanh toán PayOS -> Theo dõi đơn hàng.
- **Tương tác sản phẩm**: Đánh giá (Review), lưu vào danh sách yêu thích (Wishlist).

### 4.2. Tính năng Nổi bật / Chuyên sâu (Highlight Features)
- **Trợ lý ảo AI tư vấn vợt (ChatAssistant)**: Một chatbot thông minh trên Mobile app, hoạt động dựa trên thuật toán chấm điểm (Scoring Algorithm). Chatbot thu thập 3 thông tin từ người dùng: Trình độ, Lối chơi sở trường, và Ngân sách. Từ đó query vào kho dữ liệu và tính toán độ Match (tương thích) của từng cây vợt để đề xuất 3 sản phẩm phù hợp nhất.
- **So sánh cấu hình vợt (Compare Tool)**: Cho phép khách hàng chọn song song 2 cây vợt để hiển thị bảng so sánh trực quan các thông số kỹ thuật như Độ cứng, Điểm cân bằng, Trọng lượng. Giúp người chơi dễ dàng đưa ra quyết định mua hàng.

### 4.3. Hệ thống Quản trị (Admin Dashboard - Web)
- **Admin Overview**: Bảng điều khiển thống kê trực quan về doanh thu, số lượng đơn hàng, lượng người dùng mới.
- **Quản lý Sản phẩm (Product Management)**: Thêm mới/chỉnh sửa thông tin, thông số kỹ thuật sản phẩm, upload ảnh.
- **Quản lý Đơn hàng (Order Management)**: Xác nhận đơn, cập nhật trạng thái vận chuyển.
- **Quản lý Người dùng & Voucher**: Theo dõi tài khoản khách hàng, tạo và phân phát mã giảm giá.

## 5. Tổng kết và Đánh giá Kiến trúc
- **Ưu điểm**:
  - Kiến trúc Monorepo phân chia ứng dụng rất rõ ràng và chuẩn mực, dễ dàng chia sẻ các `types` hoặc cấu hình chung (`packages/common`).
  - Lựa chọn công nghệ hiện đại, phù hợp: NestJS cho độ ổn định backend, React Native/Expo cho khả năng đa nền tảng, Tailwind/NativeWind mang lại giao diện hiện đại, đồng nhất.
  - Các tính năng đặc thù (AI Assistant, So sánh vợt) đánh rất trúng tâm lý của khách hàng trong ngách sản phẩm cầu lông.
- **Khả năng mở rộng**:
  - Chatbot Assistant hiện tại đang sử dụng hệ thống Rule-based logic. Có thể dễ dàng nâng cấp bằng cách tích hợp API của các LLMs (như OpenAI, Gemini) để có khả năng NLP hiểu ngôn ngữ tự nhiên của khách hàng tốt hơn.
  - Database MongoDB cho phép scale chiều ngang tốt, linh hoạt trong việc bổ sung thêm các ngành hàng mới (ngoài cầu lông) mà không gặp rào cản về cấu trúc bảng tĩnh như SQL.
