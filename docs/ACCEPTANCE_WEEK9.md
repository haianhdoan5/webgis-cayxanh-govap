# Phiếu nghiệm thu tuần 9

Mốc tuần 9: 30/11–04/12/2026. Đây là phiếu thao tác trên ứng dụng thật; test Node giả lập được ghi riêng ở `TESTING.md`. Không đánh dấu PASS dựa trên build hoặc chỉ đọc mã nguồn.

Trước mỗi lượt: ghi commit từ `git rev-parse HEAD`, URL ứng dụng, URL dịch vụ thử, thiết bị/trình duyệt, ngày giờ theo Việt Nam và vai trò tài khoản. Dùng ba chế độ ẩn danh/viewer/editor, dữ liệu có mã TEST riêng, cây nguy hiểm thấp, cây cần cắt tỉa cao, trường rỗng và nhật ký quan hệ.

Trạng thái: NOT_RUN = chưa thực hiện; BLOCKED = thiếu điều kiện; PASS/FAIL = đã thực hiện và có bằng chứng. Một kiểm tra API chỉ xác nhận bước API đó, không thay thế toàn bộ ca giao diện. PARTIAL = mới chạy một phần ca; PASS_REPORTED = người dùng xác nhận các bước của ca đạt, chưa có đầy đủ hồ sơ độc lập.

Cập nhật sau thử trên máy người dùng: xem [biên bản tiến độ](WEEK9_PROGRESS.md). Không tự quy xác nhận “mọi thứ oke” thành hoàn thành tất cả biến thể của 20 ca. Commit bản đang phục vụ trên máy người dùng chưa được đối chiếu bằng `git rev-parse HEAD`.

| Mã   | Thao tác cần thực hiện                                             | Điều kiện đạt                                                   | Trạng thái ngày 03/12 | Bằng chứng / ghi chú                                                                                                             |
| ---- | ------------------------------------------------------------------ | --------------------------------------------------------------- | --------------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| TC01 | Mở ứng dụng ẩn danh, tải cây, popup và đếm                         | Nguồn công khai đọc được không cần token                        | PASS_REPORTED         | Người dùng xác nhận xem ẩn danh, popup và bộ đếm hoạt động; REST đếm 2.004 cây.                                                  |
| TC02 | Thử ghi ẩn danh vào dịch vụ thử                                    | Máy chủ từ chối; dữ liệu không đổi                              | NOT_RUN               | Cần bản sao được phép thử ghi                                                                                                    |
| TC03 | Viewer thử thêm/sửa/xóa/ảnh                                        | Máy chủ từ chối; UI không cấp quyền ghi                         | NOT_RUN               | Cần tài khoản viewer                                                                                                             |
| TC04 | Editor: sai mật khẩu, đăng nhập, hết phiên, đăng xuất              | Thông báo đúng; hết phiên không còn ghi được                    | PARTIAL               | Đã xác nhận đăng nhập/đăng xuất; ảnh HTTP và HTTPS có Editor. Chưa kiểm tra sai mật khẩu/hết phiên.                              |
| TC05 | Thêm cây TEST, sửa tình trạng/vị trí, tải lại, xóa                 | Dữ liệu lưu đúng; bảng/đếm/thống kê cập nhật                    | PARTIAL               | Người dùng xác nhận thêm/sửa/tải lại cây thử; chưa có bằng chứng xóa và đối chiếu từng trường.                                   |
| TC06 | Thêm ảnh đúng cây, tải lại; thử tệp không hỗ trợ                   | Ảnh đúng cây; lỗi tệp được thông báo                            | PARTIAL               | Người dùng xác nhận thêm/xem ảnh; chưa thử tệp lỗi hoặc quá giới hạn.                                                            |
| TC07 | Thêm nhật ký A, chọn B, tải lại A                                  | Nhật ký thuộc A; không có bản ghi mồ côi                        | PARTIAL               | Người dùng xác nhận thêm và xem lại nhật ký; chưa có hồ sơ đối chiếu cây A/B.                                                    |
| TC08 | Mã/đường/tên loài, kết hợp 4 bộ lọc, dấu nháy, không kết quả       | Kết quả đúng AND, không lỗi truy vấn                            | PARTIAL               | Người dùng xác nhận lọc phường/đặt lại; chưa thử đủ bốn bộ lọc và trường hợp biên.                                               |
| TC09 | Chọn dòng → điểm khác → bỏ chọn                                    | Bảng/map/form cùng một cây                                      | NOT_RUN               | Thử cả thao tác nhanh                                                                                                            |
| TC10 | Vùng 300m, đa giác, lọc thuộc tính, xóa/đặt lại                    | Map/bảng/đếm cùng phạm vi                                       | NOT_RUN               | Kiểm tra cả bỏ vùng                                                                                                              |
| TC11 | Đổi bộ lọc, mở thống kê, sửa cây thử; đổi ô lọc nhưng chưa áp dụng | Tổng nhóm khớp đếm; nhãn đúng truy vấn đã áp dụng; null rõ ràng | PARTIAL               | Người dùng xác nhận bảng/bộ đếm/thống kê sau lọc; chưa kiểm tra hết null, sửa dữ liệu và nhãn chưa áp dụng.                      |
| TC12 | 30 cây cần cắt tỉa cao và cây nguy hiểm thấp                       | Nguy hiểm vẫn được ưu tiên Top 30                               | NOT_RUN               | Đã có test Node; cần dữ liệu thử thật                                                                                            |
| TC13 | Xuất 0/1/1.000/2.001/3.000 cây và đối chiếu ID/count               | Không thiếu/trùng; tiếng Việt/ký tự đúng; tập 0 có thông báo    | NOT_RUN               | Đã có test Node                                                                                                                  |
| TC14 | Xuất rồi đổi lọc; thử tập trên 21.000 cây                          | Tệp theo truy vấn lúc bắt đầu; không cắt âm thầm                | NOT_RUN               | Đã có test Node 22.000 ID                                                                                                        |
| TC15 | Lưu chuỗi `<b>ghi chú</b>` trong dữ liệu thử                       | Hiển thị nguyên văn                                             | NOT_RUN               | Kiểm tra popup và nhật ký                                                                                                        |
| TC16 | Điểm → cỡ tán → cụm → nhiệt → điểm; đổi ba nền                     | Hiển thị/chú giải đúng, số liệu không đổi sai                   | PARTIAL               | Ảnh xuất cho thấy màu nguy hiểm/cắt tỉa bị trùng; đã sửa frontend, cần build và kiểm tra lại các chế độ.                         |
| TC17 | PNG/in từng chế độ, tiêu đề dài, màn hình hẹp                      | Không cắt chữ; chú giải/phạm vi/nguồn đúng                      | PARTIAL               | Đã có ảnh xuất đủ tiêu đề/phạm vi/nguồn; người dùng xác nhận hoàn tất PNG/PDF. Chưa nhận PDF hoặc thử đủ chế độ/kích thước.      |
| TC18 | Điện thoại thật khoảng 390px, xoay màn hình, cấp/từ chối GPS       | Nút truy cập được, không giả lập vị trí khi từ chối             | NOT_RUN               | Ghi mẫu máy và trình duyệt                                                                                                       |
| TC19 | Ngắt/nối mạng, lọc nhanh liên tiếp                                 | Có thông báo; kết quả cuối không bị ghi đè bởi phản hồi cũ      | NOT_RUN               | Kiểm tra lại trước khi lặp thao tác ghi                                                                                          |
| TC20 | IIS HTTPS: tab mới/ẩn danh, tải lại, Network/Console               | JS/CSS/font/worker tải đúng, không CORS/mixed content/404       | PARTIAL               | IIS HTTPS localhost:8443 chạy được sau bổ sung ::1; curl 200, ảnh UI/map/Editor/xuất ảnh. Chưa đối chiếu Network/Console đầy đủ. |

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
