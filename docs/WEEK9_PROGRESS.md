# Tiến độ kiểm thử và triển khai tuần 9 — 03/12/2026

## Phạm vi và cách ghi nhận

Đây là tiến độ giữa tuần, không phải xác nhận hoàn thành toàn bộ kế hoạch. Kiểm tra tự động/REST do assistant thực hiện; thao tác Windows/IIS và giao diện trên máy cá nhân do người dùng thực hiện. Các xác nhận trong trao đổi được ghi rõ là người dùng báo đạt. Chưa đối chiếu SHA của bản đang phục vụ trên máy đó; không gán bằng chứng cũ cho các sửa đổi xuất hiện sau ảnh.

## Công việc đã thực hiện

1. Chia mã theo module, sửa lỗi truy vấn/quyền/CSV và bổ sung CI. Kết quả kiểm tra trước đợt sửa màu: 27 test, lint và build đạt.
2. Chủ dự án tạo hosted view Public, tắt editing, chia sẻ Everyone. Đọc ẩn danh 2.004 cây thành công; nguồn biên tập vẫn yêu cầu token. Kiểm tra ID/schema, thống kê, phân trang và Top 30 được ghi trong `verification/public-read-2026-12-03.json`.
3. Người dùng xác nhận các bước người dân đã thử hoạt động: hiển thị cây, popup, lọc phường, so sánh số liệu, đặt lại và không có chức năng cán bộ.
4. Người dùng xác nhận các bước cán bộ được hướng dẫn hoạt động: đăng nhập, thêm/sửa cây thử, tải lại, thêm ảnh/nhật ký và đăng xuất. Chưa có nhật ký chi tiết từng thao tác hoặc thử hết các tình huống lỗi.
5. Người dùng build thành công và cấu hình IIS trên Windows cá nhân, dùng thư mục `dist` trong dự án ở ổ D. Ảnh HTTP `127.0.0.1:8080` cho thấy bản đồ, bảng 2.004 cây và Editor.
6. Tạo chứng chỉ tự ký `localhost`, cài tin cậy cho tài khoản Windows, thêm HTTPS cổng 8443. Curl ép IPv4 trả HTTP 200; curl mặc định tới IPv6 `::1` lỗi reset. Sau bổ sung binding IPv6 loopback, người dùng xác nhận truy cập được.
7. Ảnh tại localhost:8443 cho thấy đăng nhập cán bộ và kết xuất xem trước bản đồ. Ảnh xuất lúc 08:49 ngày 03/12 có tiêu đề, phạm vi, 2.004 cây, chú giải và nguồn OpenStreetMap. Người dùng báo đã hoàn tất tải PNG/in PDF; chỉ ảnh xuất đã được cung cấp, chưa xem tệp PDF.

## Lỗi phát hiện từ ảnh xuất

Ảnh cho thấy Nguy hiểm và Cần cắt tỉa cùng màu vàng. Mã điểm chuẩn/gom cụm trước đó khôi phục renderer từ dịch vụ, trong khi cỡ tán và biểu đồ dùng bảng màu ứng dụng. Đã chuyển các chế độ điểm sang cùng bảng màu: tốt xanh lá, cần cắt tỉa vàng, sâu bệnh cam, nguy hiểm đỏ. Chú giải và ảnh in đọc renderer hiện tại nên dùng cùng màu. Nguồn dữ liệu và cấu hình ArcGIS Pro/Portal không bị thay đổi.

Thêm test hồi quy đổi chế độ để bảo đảm màu không quay lại trùng nhau. Cần người dùng pull, build lại và xuất ảnh mới để xác nhận trực quan; ảnh đã gửi là minh chứng phát hiện lỗi, không phải bằng chứng bản sửa đã đạt.

Kiểm tra sau sửa: lint đạt, 29 test đạt, production build đạt (vẫn có cảnh báo chunk ArcGIS lớn). Hai test mới kiểm tra màu sau chuyển điểm/cỡ tán/nhiệt/gom cụm và việc tạo renderer độc lập giữa các chế độ.

## Phần còn lại

- Thử lại màu ở điểm/cỡ tán/gom cụm khi phóng to và bản in sau build mới.
- Viewer có đăng nhập nhưng không được ghi; từ chối ghi ở server bằng dịch vụ thử; sai mật khẩu/hết phiên; xóa cây thử và kiểm tra quan hệ.
- CSV tải từ trình duyệt và đối chiếu bản ghi; các trường hợp dữ liệu thay đổi, rỗng, ký tự đặc biệt.
- Truy vấn không gian, thao tác nhanh/mất mạng, các chế độ bản đồ và PNG/PDF ở kích thước khác nhau.
- Điện thoại thật/GPS và đo hiệu năng ba lần theo cùng điều kiện.
- Kiểm tra Network/Console ở IIS HTTPS, ghi SHA và ảnh/log cho từng ca; tổng hợp báo cáo tuần 9 và xin review của người hướng dẫn.

Hạ tầng dữ liệu do người hướng dẫn cung cấp; triển khai frontend IIS cục bộ là công việc người dùng đã thực hiện. Không ghi đã tự cài enterprise geodatabase hoặc đã triển khai website Internet. Trạng thái chi tiết ở `ACCEPTANCE_WEEK9.md`.
