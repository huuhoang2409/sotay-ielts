# Sổ Tay Từ Vựng IELTS (Pastel Stationery Web App)

Website học từ vựng IELTS đa chủ đề theo phong cách sổ tay pastel / sticky-note, chạy trực tiếp qua link **GitHub Pages** (không cần tải file HTML về máy):

🔗 **Link học trực tiếp:** https://huuhoang2409.github.io/sotay-ielts/

## Tính năng chính
- **Hôm nay (Dashboard sổ tay pastel):** Mục tiêu IELTS với 10 hạt tiến độ, Từ của ngày, Checklist việc hôm nay có băng dính washi tape & thưởng `+5 ♡`, 3 thẻ sticky-note thống kê, **Ôn nhanh 3 từ** lật tại chỗ, **Chủ đề của mình**, Lịch xé tờ kèm quote hàng ngày và 4 ô truy cập nhanh.
- **Thẻ từ (Flashcards 3D):** Lật thẻ mượt mà, hình minh họa pastel, tự tải ảnh riêng, phát âm chuẩn/chậm giọng Anh-Anh hoặc Anh-Mỹ, ví dụ thực tế và mẹo IELTS/Paraphrase.
- **Luyện (Mini-Game & Ngữ pháp):** Trắc nghiệm tốc độ, Ghép cặp thần tốc, Nghe đoán từ và bộ 50 câu Ngữ pháp, Giới từ & Collocation có giải thích chi tiết.
- **Nghe (Luyện Nghe 4 bước):** 12 bài hội thoại theo lộ trình (Bước 1: Nghe & Quiz IELTS • Bước 2: Chép chính tả • Bước 3: Soi lời thoại song ngữ • Bước 4: Nhại giọng Shadowing nghỉ 3 giây).
- **Kho từ & Quản lý đa chủ đề:** Tự thêm chủ đề mới, thêm từ mới, nạp/xuất file CSV & JSON, sao lưu tiến độ giữa máy tính và điện thoại.

## Cấu trúc cập nhật thêm chủ đề mới
Mỗi chủ đề nằm trong một file JSON riêng tại `data/topics/<ten-chu-de>.json` và được đăng ký trong `data/topics.json`. Khi đẩy chủ đề mới lên nhánh `main`, link GitHub Pages sẽ tự cập nhật mà không làm mất tiến độ học đã lưu trên trình duyệt của bạn.
