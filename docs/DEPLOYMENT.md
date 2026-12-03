# Triển khai IIS và kiểm tra quyền

Trước khi cấu hình: xem [tài nguyên Portal và chẩn đoán 499](PORTAL_SETUP.md). Sau triển khai: ghi kết quả [TC01–TC20](ACCEPTANCE_WEEK9.md) và bàn giao [hướng dẫn sử dụng](USER_GUIDE.md). URL ứng dụng IIS và quyền quản trị máy chủ chưa được xác nhận trong lần làm việc ngày 03/12/2026.

## Phân tách truy cập đọc và ghi

1. Giữ nguồn biên tập ở phạm vi nhóm cán bộ được cấp quyền. Không bật editing công khai để xử lý lỗi 499.
2. Tạo/cấu hình nguồn hoặc view chỉ đọc tương thích schema cho người dân; chia sẻ cho Everyone nếu đó là phạm vi công khai được duyệt.
3. Điền nguồn đọc vào `VITE_READ_SERVICE_URL`, nguồn cán bộ vào `VITE_EDIT_SERVICE_URL`; build lại.
4. Thử bằng cửa sổ ẩn danh: metadata và query của lớp cây phải đọc được. Lịch sử chăm sóc có thể hạn chế riêng theo yêu cầu nghiệp vụ.
5. Dùng dịch vụ thử để chứng minh anonymous và viewer bị Server từ chối add/update/delete/attachments/nhật ký; editor chỉ thực hiện được các thao tác đã cấp.

Ứng dụng xác thực Portal, đọc `/community/self`, rồi giao privileges với `effectiveCapabilities` của lớp hiện tại. Kiểm tra phía UI chỉ giúp trải nghiệm đúng quyền; đây **không** phải biện pháp thay thế bảo mật phía ArcGIS Server. Nếu người dùng có quyền đặc thù không được phản ánh bằng privileges này, cần kiểm tra metadata và điều chỉnh chính sách một cách tường minh, không cấp mặc định toàn quyền.

## Build

```bash
npm ci
npm run lint
npm test
npm run build
npm run preview
```

Nếu URL là `https://ten-may/webgis/`, đặt `VITE_BASE_PATH=/webgis/` trong `.env.local` trước khi build. Các giá trị môi trường được đóng gói lúc build, không đọc lại khi chỉ sửa `.env.local` trên IIS.

## Đưa lên IIS

- Cấu hình Static Content và HTTPS với chứng chỉ hợp lệ.
- Sao chép **nội dung** `dist/` vào thư mục website/application tương ứng; default document là `index.html`.
- Kiểm tra JS, CSS, font, ảnh và worker ở Network. Chỉnh MIME cho phần mở rộng thật sự bị IIS từ chối. Không cần rewrite SPA vì hiện chưa có client router.
- Origin/referer cấp token phải khớp URL web và CORS của Portal/Server phải cho phép origin đó.
- Mở ứng dụng ở tab mới và cửa sổ ẩn danh, chạy lại nhóm kiểm thử trong `TESTING.md`.
- Giữ một bản `dist` và cấu hình hoạt động trước đó để rollback. Sao lưu dữ liệu ArcGIS là công việc riêng, không thực hiện bằng việc phục hồi frontend.

## Chẩn đoán

| Triệu chứng                              | Kiểm tra                                                                           |
| ---------------------------------------- | ---------------------------------------------------------------------------------- |
| HTTP 200 nhưng JSON có `error.code: 499` | Chưa có token/quyền đọc công khai; HTTP 200 không nghĩa là query thành công        |
| `498`, token hết hạn                     | Đăng nhập lại; kiểm tra thời gian máy chủ và referer                               |
| Không hiện lớp sau đăng nhập             | URL nguồn biên tập, quyền item/group, federation và token phía ArcGIS Server       |
| Viewer không được biên tập               | Đây là hành vi đúng; cần tài khoản có quyền cập nhật để test Editor                |
| Nhật ký bị khóa                          | Kiểm tra relationship ID, `keyField` cả lớp cha và bảng con, quyền thêm bảng con   |
| JS/CSS 404 ở `/assets/`                  | Build lại với `VITE_BASE_PATH` khớp thư mục con                                    |
| Lỗi CORS                                 | Cấu hình origin ở Portal/Server; không giải quyết bằng việc tắt bảo vệ trình duyệt |

Tham khảo chính thức: [FeatureLayer effectiveCapabilities](https://developers.arcgis.com/javascript/latest/references/core/layers/FeatureLayer/#effectiveCapabilities), [quyền ArcGIS Enterprise](https://developers.arcgis.com/documentation/security-and-authentication/reference/privileges/enterprise/).
