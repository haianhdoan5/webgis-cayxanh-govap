# Xác định tài nguyên và xử lý 499 trên Portal

## Các địa chỉ của dự án

| Tài nguyên                 | Địa chỉ / ý nghĩa                                                                                                                                          |
| -------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Nhóm dự án                 | [Nhom_QuanLyCayXanh_GoVap](https://hcmgis.esrivn.net/portal/home/group.html?id=2956f4adb47a41069f4e7ba4843b4901) — tập hợp/chia sẻ tài nguyên              |
| Item do chủ dự án cung cấp | [Trang chi tiết item](https://hcmgis.esrivn.net/portal/home/item.html?id=27304ba3caac4da6966eb750efd95853) — cần xác nhận loại item, chủ sở hữu, URL nguồn |
| Nguồn trong mã hiện tại    | `https://hcmgis.esrivn.net/server/rest/services/Hosted/CayXanh_GoVap_HaiAnh/FeatureServer`                                                                 |
| Ứng dụng IIS               | Chưa xác nhận URL; không thay bằng link item/nhóm ở trên                                                                                                   |

Ảnh do chủ dự án cung cấp ngày 03/12 cho thấy tài khoản `haianhdoan` đăng nhập và nhóm dự án xuất hiện ở Nhóm của tôi, hiển thị phạm vi Tổ chức. Ảnh bổ sung xác nhận `haianhdoan` là chủ sở hữu nhóm và item nguồn; đã tạo view và tắt editing trên view. Chưa xác nhận role quản trị Portal hoặc quyền quản trị máy Windows/IIS. Thông tin liên hệ Portal Admin không phải vai trò của tài khoản đang đăng nhập.

Item nguồn ban đầu trả 403 khi đọc ẩn danh. Sau khi chủ dự án chia sẻ view, item Public `5923528de90a49b9a05855d6925f2d00` trả `access: public` và URL `https://hcmgis.esrivn.net/server/rest/services/Hosted/CayXanh_GoVap_HaiAnh_Public/FeatureServer`. Metadata dịch vụ, 4 lớp và bảng chăm sóc đều có capability `Query`. ID vẫn là 0/1/2/3/4, schema cây và quan hệ tương thích mã nguồn.

## Xác nhận quyền trước khi cấu hình

1. Mở trang item ở trên trong trình duyệt đã đăng nhập, kiểm tra tiêu đề, loại item, chủ sở hữu và URL dịch vụ. Nguồn cần là Feature Service tương ứng lớp cây; nếu item là Web Map thì xem các lớp bên trong để tìm đúng nguồn.
2. Kiểm tra có các nút **Create View Layer / Tạo lớp dạng xem**, **Share / Chia sẻ** và tab **Settings / Cài đặt** hay không. Tên giao diện có thể khác theo phiên bản/ngôn ngữ.
3. Xác nhận role/privileges qua trang tài khoản hoặc nhờ quản trị viên kiểm tra. Tạo được nhóm hay xem được nhóm không đủ chứng minh quyền quản trị Portal, quyền tạo view, hoặc quyền quản trị IIS.

## Phương án đọc công khai, ghi nội bộ

Nếu chủ sở hữu/quản trị viên có quyền và dữ liệu được phép công khai: tạo hosted feature layer view từ nguồn, giữ các trường/lớp cần đọc, tắt editing trên view rồi chia sẻ view cho Everyone. Nguồn biên tập giữ trong nhóm cán bộ phù hợp; kiểm tra quyền tài khoản và khả năng chỉnh sửa của từng lớp/bảng. Không bật public editing để giải quyết lỗi 499.

Theo tài liệu Esri, quyền thực tế còn phụ thuộc role, nhóm và cấu hình lớp; chủ sở hữu/quản trị viên có ngoại lệ quyền. Vì vậy không dùng tài khoản chủ sở hữu để chứng minh tài khoản viewer không thể ghi.

Chủ dự án đã tự tạo view và chia sẻ Everyone theo hướng dẫn. Assistant chỉ đọc kiểm tra dịch vụ và sửa cấu hình frontend; không thay đổi quyền máy chủ hoặc ghi dữ liệu GIS. Kết quả REST đọc thành công không thay cho nghiệm thu giao diện hoặc kiểm thử ghi bị từ chối.

## Nối nguồn đã cấu hình với ứng dụng

1. Sao chép `.env.example` thành `.env.local`.
2. Điền URL **FeatureServer** của nguồn đọc vào `VITE_READ_SERVICE_URL`; giữ nguồn biên tập đúng ở `VITE_EDIT_SERVICE_URL`. Không dùng URL `home/item.html` hoặc `home/group.html` vào hai biến này.
3. Kiểm tra ID lớp cây/bảng chăm sóc. Hai nguồn hiện dùng chung `VITE_TREE_LAYER_ID`, `VITE_CARE_TABLE_ID`; lớp nền là 1/2/3. Nếu view thay ID/schema, cần sửa ánh xạ trước khi dùng; không đoán ID theo thứ tự hiển thị.
4. Chạy `npm run check:services`. Metadata và count phải PASS cho đọc ẩn danh. Chạy `npm run check:services -- development` để kiểm tra biến ở mode development; mặc định là production như build. Script dùng cấu hình `.env*` theo Vite, không nhận token.
5. Khởi động lại Vite hoặc build lại trước khi triển khai. Chạy TC01–TC07 và TC20 ở `ACCEPTANCE_WEEK9.md` trong trình duyệt thật.

## Đọc kết quả chẩn đoán

| Kết quả                    | Ý nghĩa                                                                                              |
| -------------------------- | ---------------------------------------------------------------------------------------------------- |
| PASS cho metadata và count | Node đọc ẩn danh được tại thời điểm kiểm tra; chưa chứng minh trình duyệt, CORS hoặc toàn bộ dữ liệu |
| BLOCKED_AUTH, code 499/498 | Thiếu token hoặc phiên không hợp lệ; không phải lỗi CSS/HTML                                         |
| FAIL                       | HTTP lỗi hoặc JSON ArcGIS báo lỗi khác                                                               |
| INVALID_RESPONSE           | JSON không có cấu trúc metadata/count mong đợi                                                       |
| NETWORK_OR_RESPONSE_ERROR  | Mạng, TLS, timeout, redirect hoặc phản hồi không phải JSON; cần xem môi trường kết nối               |
| editingAdvertised=true     | Metadata quảng bá khả năng biên tập; rà soát nguồn đọc, chưa kết luận thử ghi thành công             |

Mã thoát 0: hai bước đọc đạt và không thấy capability ghi; 1: chưa đạt hoặc cấu hình lỗi; 2: đọc đạt nhưng cần rà soát capability ghi. Script chỉ GET metadata và count, không thay đổi dữ liệu. Không dùng nó thay cho kiểm thử quyền server bằng tài khoản thử.

Tài liệu đối chiếu: [Esri — Manage hosted feature layer editing](https://enterprise.arcgis.com/en/portal/11.2/use/manage-editing-hfl.htm), [Esri — Create hosted feature layer views](https://enterprise.arcgis.com/en/portal/11.2/use/create-hosted-views.htm). Cần đối chiếu giao diện với phiên bản Portal thực tế.
