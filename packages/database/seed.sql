-- Insert categories
INSERT INTO categories (name, description) VALUES
('Vợt cao cấp', 'Vợt cầu lông cao cấp cho người chơi chuyên nghiệp'),
('Vợt trung cấp', 'Vợt cầu lông trung cấp cho người chơi phong trào'),
('Vợt tập luyện', 'Vợt cầu lông cho người mới bắt đầu'),
('Phụ kiện', 'Phụ kiện cầu lông: vợt, giày, túi, ...');

-- Insert sample products
INSERT INTO products (name, slug, description, price, stock, images, brand, skill_level, category_id) VALUES
('Yonex Astrox 100ZZ', 'yonex-astrox-100zz', 'Vợt cầu lông cao cấp với công nghệ Namd mới nhất', 3500000, 10, ARRAY['https://example.com/astrox-100zz.jpg'], 'Yonex', 'PROFESSIONAL', (SELECT id FROM categories WHERE name = 'Vợt cao cấp' LIMIT 1)),
('Li-Ning Aeronaut 9000', 'li-ning-aeronaut-9000', 'Vợt cầu lông với khung hình aeronaut', 2800000, 15, ARRAY['https://example.com/aeronaut-9000.jpg'], 'Li-Ning', 'ADVANCED', (SELECT id FROM categories WHERE name = 'Vợt cao cấp' LIMIT 1));

-- Insert sample user profile (after user is created in Auth)
INSERT INTO profiles (id, email, name, role) 
VALUES ('00000000-0000-0000-0000-000000000001', 'admin@amstore.com', 'Admin User', 'ADMIN');