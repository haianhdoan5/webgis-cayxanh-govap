# Phiếu nghiệm thu tuần 9

Mốc tuần 9: 30/11–04/12/2026. Đây là phiếu thao tác trên ứng dụng thật; test Node giả lập được ghi riêng ở `TESTING.md`. Không đánh dấu PASS dựa trên build hoặc chỉ đọc mã nguồn.

Trước mỗi lượt: ghi commit từ `git rev-parse HEAD`, URL ứng dụng, URL dịch vụ thử, thiết bị/trình duyệt, ngày giờ theo Việt Nam và vai trò tài khoản. Dùng ba chế độ ẩn danh/viewer/editor, dữ liệu có mã TEST riêng, cây nguy hiểm thấp, cây cần cắt tỉa cao, trường rỗng và nhật ký quan hệ.

Trạng thái: NOT_RUN = chưa thực hiện; BLOCKED = thiếu điều kiện; PASS/FAIL = đã thực hiện và có bằng chứng. Một kiểm tra API chỉ xác nhận bước API đó, không thay thế toàn bộ ca giao diện.

| Mã   | Thao tác cần thực hiện                                             | Điều kiện đạt                                                   | Trạng thái ngày 03/12 | Bằng chứng / ghi chú                                                        |
| ---- | ------------------------------------------------------------------ | --------------------------------------------------------------- | --------------------- | --------------------------------------------------------------------------- |
| TC01 | Mở ứng dụng ẩn danh, tải cây, popup và đếm                         | Nguồn công khai đọc được không cần token                        | NOT_RUN               | View Public đã đọc được metadata/count 2.004 cây; chưa chạy đủ ca giao diện |
| TC02 | Thử ghi ẩn danh vào dịch vụ thử                                    | Máy chủ từ chối; dữ liệu không đổi                              | NOT_RUN               | Cần bản sao được phép thử ghi                                               |
| TC03 | Viewer thử thêm/sửa/xóa/ảnh                                        | Máy chủ từ chối; UI không cấp quyền ghi                         | NOT_RUN               | Cần tài khoản viewer                                                        |
| TC04 | Editor: sai mật khẩu, đăng nhập, hết phiên, đăng xuất              | Thông báo đúng; hết phiên không còn ghi được                    | NOT_RUN               | Cần phiên thử                                                               |
| TC05 | Thêm cây TEST, sửa tình trạng/vị trí, tải lại, xóa                 | Dữ liệu lưu đúng; bảng/đếm/thống kê cập nhật                    | NOT_RUN               | Chỉ dữ liệu thử                                                             |
| TC06 | Thêm ảnh đúng cây, tải lại; thử tệp không hỗ trợ                   | Ảnh đúng cây; lỗi tệp được thông báo                            | NOT_RUN               | Ghi giới hạn cấu hình thực tế                                               |
| TC07 | Thêm nhật ký A, chọn B, tải lại A                                  | Nhật ký thuộc A; không có bản ghi mồ côi                        | NOT_RUN               | Đối chiếu khóa quan hệ                                                      |
| TC08 | Mã/đường/tên loài, kết hợp 4 bộ lọc, dấu nháy, không kết quả       | Kết quả đúng AND, không lỗi truy vấn                            | NOT_RUN               | Test Node chỉ là bằng chứng bổ trợ                                          |
| TC09 | Chọn dòng → điểm khác → bỏ chọn                                    | Bảng/map/form cùng một cây                                      | NOT_RUN               | Thử cả thao tác nhanh                                                       |
| TC10 | Vùng 300m, đa giác, lọc thuộc tính, xóa/đặt lại                    | Map/bảng/đếm cùng phạm vi                                       | NOT_RUN               | Kiểm tra cả bỏ vùng                                                         |
| TC11 | Đổi bộ lọc, mở thống kê, sửa cây thử; đổi ô lọc nhưng chưa áp dụng | Tổng nhóm khớp đếm; nhãn đúng truy vấn đã áp dụng; null rõ ràng | NOT_RUN               | Có test hồi quy nhãn phạm vi; chưa chạy giao diện                           |
| TC12 | 30 cây cần cắt tỉa cao và cây nguy hiểm thấp                       | Nguy hiểm vẫn được ưu tiên Top 30                               | NOT_RUN               | Đã có test Node; cần dữ liệu thử thật                                       |
| TC13 | Xuất 0/1/1.000/2.001/3.000 cây và đối chiếu ID/count               | Không thiếu/trùng; tiếng Việt/ký tự đúng; tập 0 có thông báo    | NOT_RUN               | Đã có test Node                                                             |
| TC14 | Xuất rồi đổi lọc; thử tập trên 21.000 cây                          | Tệp theo truy vấn lúc bắt đầu; không cắt âm thầm                | NOT_RUN               | Đã có test Node 22.000 ID                                                   |
| TC15 | Lưu chuỗi `<b>ghi chú</b>` trong dữ liệu thử                       | Hiển thị nguyên văn                                             | NOT_RUN               | Kiểm tra popup và nhật ký                                                   |
| TC16 | Điểm → cỡ tán → cụm → nhiệt → điểm; đổi ba nền                     | Hiển thị/chú giải đúng, số liệu không đổi sai                   | NOT_RUN               | Cần trình duyệt                                                             |
| TC17 | PNG/in từng chế độ, tiêu đề dài, màn hình hẹp                      | Không cắt chữ; chú giải/phạm vi/nguồn đúng                      | NOT_RUN               | Lưu ảnh kết quả                                                             |
| TC18 | Điện thoại thật khoảng 390px, xoay màn hình, cấp/từ chối GPS       | Nút truy cập được, không giả lập vị trí khi từ chối             | NOT_RUN               | Ghi mẫu máy và trình duyệt                                                  |
| TC19 | Ngắt/nối mạng, lọc nhanh liên tiếp                                 | Có thông báo; kết quả cuối không bị ghi đè bởi phản hồi cũ      | NOT_RUN               | Kiểm tra lại trước khi lặp thao tác ghi                                     |
| TC20 | IIS HTTPS: tab mới/ẩn danh, tải lại, Network/Console               | JS/CSS/font/worker tải đúng, không CORS/mixed content/404       | BLOCKED               | Chưa có URL ứng dụng IIS                                                    |

## Mẫu ghi chi tiết cho một ca

```text
Mã TC:
Commit:
URL ứng dụng / dịch vụ thử:
Thiết bị / trình duyệt:
Vai trò (không ghi mật khẩu/token):
Thời điểm (Asia/Ho_Chi_Minh):
Dữ liệu đầu vào / mã cây thử:
Các bước đã thực hiện:
Kết quả thực tế:
PASS / FAIL / BLOCKED:
Ảnh hoặc log đã loại bỏ thông tin xác thực:
Mã lỗi / người xử lý / ngày kiểm thử lại:
```

## Đo hiệu năng

Trên cùng máy/mạng/dữ liệu, đo ba lần cho từng thao tác: lần đầu hiện cây, áp dụng bộ lọc, mở thống kê, xuất CSV. Ghi số bản ghi, trạng thái cache, thời gian từ click đến kết quả, tổng dữ liệu truyền trong Network và trung vị. Tách kết quả desktop/điện thoại; không dùng thời gian build hay thời gian API Node làm thời gian tải giao diện. Hiện chưa có số đo thực tế.

## Điều kiện chốt

Hết lỗi chặn truy cập theo phạm vi được duyệt; các ca quyền, CRUD, nhật ký, Top 30, số liệu và IIS phải có kết quả thực tế. Lỗi còn lại phải ghi rõ giới hạn và được người hướng dẫn chấp nhận. Bàn giao URL, commit/tag đã thử, kết quả kiểm thử, hướng dẫn sử dụng, triển khai/rollback và hồ sơ dữ liệu. Trạng thái hiện tại: **chưa nghiệm thu tuần 9**.
