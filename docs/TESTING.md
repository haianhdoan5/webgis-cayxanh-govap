# Kiểm thử bản tách module

## Cập nhật tuần 9 ngày 03/12/2026

- Lint đạt; 27 test Node đạt (19 ca trước đó, 2 ca nhãn phạm vi đã áp dụng, 6 ca chẩn đoán nguồn công khai).
- Production build đạt, vẫn có cảnh báo chunk ArcGIS lớn. Chưa đo hiệu năng trình duyệt/thiết bị thật.
- Đã sửa nhãn phạm vi thống kê/in: đổi dropdown hoặc từ khóa nhưng chưa áp dụng không làm nhãn lệch khỏi truy vấn hiện tại.
- `npm run check:services`: metadata và count lớp 0 nguồn mặc định đều HTTP 200 nhưng JSON `error.code=499`; `anonymousReadPassed=false`, exit code 1. Đây là kết quả bị chặn quyền, không phải test đạt.
- Portal item và nhóm do chủ dự án cung cấp trả JSON 403 khi đọc ẩn danh. Chưa xác nhận role, chủ sở hữu item hoặc cấu hình sharing bằng phiên đăng nhập.
- Chưa ghi dữ liệu, thay đổi quyền Portal/Server hoặc triển khai IIS. Chưa nghiệm thu UI, tài khoản, CRUD, ảnh, nhật ký hay mobile.
- Dùng [phiếu TC01–TC20](ACCEPTANCE_WEEK9.md) để ghi kết quả thật; đọc [hướng dẫn sử dụng](USER_GUIDE.md) và [cấu hình Portal](PORTAL_SETUP.md).

Script chẩn đoán chỉ gửi GET metadata/count và không nhận mật khẩu/token. Nó kiểm tra nguồn đọc của mode production; thêm `-- development` để dùng mode phát triển. Kết quả Node không chứng minh CORS trong trình duyệt hoặc quyền từ chối ghi của server. Không đưa lệnh phụ thuộc dịch vụ thật vào CI hồi quy.

## Kiểm thử tự động

```bash
npm run lint
npm test
npm run build
```

Bộ test kiểm tra các hành vi hồi quy: xuất đủ 0/1/1.000/2.001/3.000/22.000 cây; giới hạn mỗi trang nhỏ; bản ghi bị mất; giữ bộ lọc lúc xuất; cây nguy hiểm thấp vẫn nằm trong Top 30; kết hợp quyền người dùng/capabilities/hết phiên; khóa quan hệ có tên dễ gây nhầm; tên loài tiếng Việt; SQL có dấu nháy; CSV có dấu, dấu phẩy, xuống dòng và chuỗi công thức; JSON lỗi 499 dù HTTP 200.

Đây là test với dữ liệu và dịch vụ giả lập, không phải nghiệm thu ArcGIS Server thật.

## Các ca cần chạy khi pull về

| Ca              | Thao tác                                                   | Kết quả mong đợi                                              |
| --------------- | ---------------------------------------------------------- | ------------------------------------------------------------- |
| Công khai       | Mở ẩn danh với nguồn chỉ đọc                               | Hiện cây, không yêu cầu tài khoản                             |
| Dịch vụ bị khóa | Dùng nguồn cần token khi chưa đăng nhập                    | Thông báo rõ; vẫn thao tác được nút đăng nhập                 |
| Viewer          | Đăng nhập tài khoản chỉ xem                                | Không hiện Editor hoặc nút lưu nhật ký được phép ghi          |
| Editor          | Thêm/sửa/xóa cây thử, tải ảnh                              | Server lưu đúng; bảng, số lượng và thống kê cập nhật          |
| Phiên           | Đăng xuất; thử phiên hết hạn                               | Dọn Editor/dữ liệu riêng, yêu cầu đăng nhập lại trước khi ghi |
| Mật khẩu        | Đóng form bằng Hủy hoặc X; dùng mật khẩu chứa khoảng trắng | Form không giữ mật khẩu; không tự trim mật khẩu               |
| Chăm sóc        | Chọn cây A và lưu; mở cây B; tải lại A                     | Nhật ký đúng khóa của A, không gắn nhầm B                     |
| Nội dung HTML   | Ghi `<b>ghi chú</b>` trong dữ liệu thử                     | Hiện nguyên văn, không tạo thẻ từ dữ liệu                     |
| Chọn cây        | Chọn dòng rồi chọn điểm cây khác trên bản đồ               | Bảng và form phản ánh đúng cây đang chọn                      |
| Bộ lọc          | Tên loài hiển thị, 4 dropdown, vùng 300m/đa giác           | Bảng/bản đồ/thống kê/CSV cùng phạm vi                         |
| Lọc nhanh       | Bấm nhiều bộ lọc liên tiếp                                 | Kết quả cũ không ghi đè bộ đếm/thống kê mới                   |
| Top 30          | Cây nguy hiểm thấp cùng nhiều cây cần cắt tỉa cao          | Cây nguy hiểm vẫn được ưu tiên                                |
| CSV             | Xuất hơn một trang rồi đổi bộ lọc trong lúc xuất           | Dữ liệu theo bộ lọc lúc bắt đầu, không thiếu âm thầm          |
| In              | Điểm/cỡ tán/cluster/heatmap; tiêu đề dài                   | Chú giải phù hợp chế độ, nguồn bản đồ còn hiển thị            |
| Điện thoại      | 390px, menu, bảng, hộp thoại, GPS                          | Menu thu gọn; các nút thao tác truy cập được                  |
| IIS             | Gốc website và thư mục con                                 | Assets tải đúng, HTTPS/CORS/token phù hợp                     |

Ghi kết quả thực tế, commit, thiết bị, ảnh/log và lỗi còn mở. Các ca cần quyền ghi chỉ chạy trên dữ liệu thử hoặc bản sao được phép.

## Kết quả tại lần sửa 02/12/2026

- ESLint: đạt, không có lỗi.
- Node test runner: 19 ca đạt.
- Production build: đạt; có cảnh báo chunk lớn từ ArcGIS.
- Không sửa cấu hình Portal, không đăng nhập tài khoản cán bộ và không ghi lên dữ liệu GIS thật.
- Chưa nghiệm thu trình duyệt/mobile/IIS trong môi trường đích. Môi trường đánh giá không có Chromium chạy được và trình duyệt từ xa không truy cập localhost của workspace.
