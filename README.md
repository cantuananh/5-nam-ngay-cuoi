# Năm năm, một mái nhà · 19.12.2021 – 19.12.2026

Trang web tĩnh (HTML/CSS/JS thuần), không cần build, không cần backend.

## Xem thử trên máy
    python3 -m http.server 5500
rồi mở http://localhost:5500

## Đưa lên Vercel
- Cách 1: `npx vercel --prod` ngay trong thư mục này (thư mục `anh/` ảnh gốc đã được bỏ qua nhờ `.vercelignore`).
- Cách 2: đẩy lên GitHub rồi Import vào Vercel, Framework Preset chọn **Other**, không cần Build Command.

## Sửa nội dung
- Chữ, chú thích ảnh, thứ tự ảnh: `js/content.js`
- Lời mở đầu, các bức thư, lá thư chính: `index.html`
- Nhạc nền: bỏ file `audio/nhac.mp3` vào là tự có nút bật/tắt nhạc.
