# WebGIS quản lý cây xanh Gò Vấp

Ứng dụng tra cứu, cập nhật, ghi nhận chăm sóc và thống kê cây xanh bằng ArcGIS Enterprise. Mã nguồn được chia theo chức năng; bắt đầu đọc ở `src/main.js` rồi `src/app.js`.

## Chạy tại máy cá nhân

Yêu cầu Node.js `^20.19.0`, `^22.13.0` hoặc `>=24.0.0` (tương thích cả Vite và ESLint). Dùng một phiên bản Node LTS tương thích. Các phiên bản chính trong `package-lock.json`: Vite 8.3.5, ArcGIS Maps SDK 5.1.27, Chart.js 4.6.1.

```bash
npm ci
npm test
npm run dev
```

Mở địa chỉ Vite in trong terminal, thông thường `http://localhost:5173`.

Muốn đổi dịch vụ, sao chép `.env.example` thành `.env.local`, sửa URL rồi khởi động lại Vite. Không bắt buộc tạo `.env.local` nếu dùng các URL mặc định.

**Nguồn đọc mặc định đã chuyển sang view Public chỉ đọc ngày 03/12/2026.** Kiểm tra không đăng nhập đã đọc được 2.004 cây. Nguồn biên tập vẫn dùng lớp gốc và cần tài khoản Portal có quyền. Không gửi mật khẩu hoặc token lên GitHub.

Nếu đã tạo `.env.local` từ bản cũ, đổi `VITE_READ_SERVICE_URL` thành `https://hcmgis.esrivn.net/server/rest/services/Hosted/CayXanh_GoVap_HaiAnh_Public/FeatureServer`, rồi khởi động lại Vite hoặc build lại. File môi trường cũ sẽ ghi đè URL mặc định trong mã nguồn.

## Cấu hình nguồn dữ liệu

| Biến                    | Ý nghĩa                                                      |
| ----------------------- | ------------------------------------------------------------ |
| `VITE_PORTAL_URL`       | Portal dùng để xác thực                                      |
| `VITE_READ_SERVICE_URL` | Feature Service/view chỉ đọc cho người dân                   |
| `VITE_EDIT_SERVICE_URL` | Feature Service dành cho cán bộ                              |
| `VITE_TREE_LAYER_ID`    | ID lớp cây, mặc định 0                                       |
| `VITE_CARE_TABLE_ID`    | ID bảng chăm sóc, mặc định 4                                 |
| `VITE_BASE_PATH`        | `/` ở gốc website; `/webgis/` nếu chạy trong thư mục con IIS |

Hai nguồn cần cùng schema và ID lớp tương ứng (các lớp nền hiện là 1, 2, 3). Nguồn công khai có thể không cho đọc nhật ký; ứng dụng vẫn cho xem cây nếu lớp cây đọc được. Nếu xuất bản view có ID khác, chỉnh cấu hình/ánh xạ lớp cho đúng trước khi chạy.

Các biến `VITE_*` xuất hiện trong bundle trình duyệt. Chỉ đặt URL và cấu hình công khai; không đặt bí mật.

## Cấu trúc và chức năng

- `src/config`: cấu hình dịch vụ và domain.
- `src/data`: REST, truy vấn, schema, phân quyền, tải lớp.
- `src/map`: tạo bản đồ, nền, popup và renderer.
- `src/features`: auth, bộ lọc, vùng chọn, bảng, chăm sóc, thống kê, CSV, in.
- `src/ui/templates`: HTML theo thành phần; `src/styles`: CSS theo khu vực.
- `tests`: ca hồi quy chạy bằng Node test runner; `docs`: hướng dẫn kỹ thuật.

Đọc [kiến trúc và luồng dữ liệu](docs/ARCHITECTURE.md), [triển khai và quyền truy cập](docs/DEPLOYMENT.md), [kiểm thử](docs/TESTING.md).

Tài liệu tuần 9: [hướng dẫn người dân/cán bộ](docs/USER_GUIDE.md), [cấu hình Portal và xử lý 499](docs/PORTAL_SETUP.md), [20 ca nghiệm thu trên môi trường thật](docs/ACCEPTANCE_WEEK9.md).

[Tiến độ triển khai IIS HTTPS và minh chứng tuần 9](docs/WEEK9_PROGRESS.md): bản thử trên máy cá nhân dùng `https://localhost:8443/`. Các chế độ điểm chuẩn/cỡ tán và điểm trong chế độ gom cụm dùng chung màu tình trạng; nguy hiểm đỏ, cần cắt tỉa vàng. Sau khi pull, build lại và Ctrl+F5 trên trang IIS để nhận bản mới.

Kiểm tra nguồn đọc ẩn danh bằng `npm run check:services` (mode production) hoặc `npm run check:services -- development`. Lệnh chỉ đọc metadata/count, không gửi token và không ghi dữ liệu. Nguồn Public đã đạt metadata/count khi đọc ẩn danh ngày 03/12/2026; lớp gốc dành cho biên tập được cấu hình riêng. Nếu còn 499, kiểm tra biến môi trường có đang trỏ tới lớp gốc không.

## Build và thử bản production

```bash
npm run build
npm run preview
```

Đưa nội dung `dist/` lên IIS. Xem hướng dẫn triển khai trước khi đặt vào thư mục con. Không đưa `node_modules` lên máy chủ web.

## Giới hạn cần kiểm tra tại môi trường thật

- Frontend không thể sửa `499 Token Required` bằng cách tự cấp quyền. Quản trị viên phải cấu hình chia sẻ nguồn đọc và quyền ghi ở Portal/Server.
- Chưa nghiệm thu vòng đời tài khoản, Editor, attachments và nhật ký trên máy chủ thật trong lần sửa này; cần tài khoản viewer/editor và bộ dữ liệu thử.
- CSV chốt bộ lọc và tập ID, không cung cấp transaction snapshot của database; nếu dữ liệu bị xóa/thay đổi trong lúc đọc và bản ghi không còn khớp, ứng dụng báo lỗi để xuất lại.
- Khi số nhóm thống kê hoặc danh mục distinct vượt giới hạn server, ứng dụng thông báo thay vì hiển thị dữ liệu thiếu. Cần mở rộng phân trang thống kê nếu quy mô tăng tới giới hạn này.
- Các thư viện ArcGIS vẫn có chunk lớn; cảnh báo bundle không phải lỗi build. Cần đo mạng/thiết bị thật trước khi tối ưu tiếp.
- Basemap phụ thuộc nhà cung cấp. Giữ attribution và kiểm tra điều kiện sử dụng khi triển khai thực tế.
