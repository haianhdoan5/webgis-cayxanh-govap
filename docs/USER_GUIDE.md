# Hướng dẫn sử dụng WebGIS cây xanh Gò Vấp

Tài liệu tuần 9, ngày 03/12/2026, mô tả giao diện trong mã nguồn. Các thao tác ghi dữ liệu cần được kiểm thử với tài khoản và dịch vụ thử trước khi nghiệm thu. Bản thử trên máy cá nhân: `https://localhost:8443/`. Địa chỉ localhost chỉ dùng trên chính máy đang chạy IIS, không phải URL công khai để gửi cho người khác.

## Mở ứng dụng

Mở URL WebGIS do người triển khai cung cấp. Trang item hoặc nhóm trên Portal là nơi quản lý tài nguyên, không phải địa chỉ ứng dụng Vite này. Khi dữ liệu sẵn sàng, bản đồ có các điểm cây và bộ đếm ở bảng điều khiển.

Người dân dùng nguồn công khai chỉ đọc. Nếu thấy thông báo dữ liệu chưa được chia sẻ công khai, xem phần xử lý lỗi cuối tài liệu; không cần đăng nhập để tra cứu khi nguồn công khai đã cấu hình đúng. Tài khoản chỉ xem không được mặc định cấp quyền cập nhật sau đăng nhập.

## Tra cứu dành cho người dân

1. Nhập mã cây, tên đường hoặc loài vào **Tìm nhanh**, bấm **Tìm** hoặc Enter. Các bộ lọc đang chọn cũng được áp dụng cùng từ khóa.
2. Chọn phường, tuyến đường, loài và tình trạng, rồi bấm **Áp dụng lọc**. Đổi lựa chọn mà chưa bấm áp dụng chưa thay đổi truy vấn. Các điều kiện được kết hợp đồng thời.
3. Xem số cây, nhấp một điểm cây để xem thuộc tính, ảnh và lịch sử chăm sóc nếu được cấp quyền đọc. Không có quyền xem nhật ký không đồng nghĩa cây không có lịch sử.
4. Bấm **Bảng thuộc tính** để mở/đóng bảng. Chọn một dòng để tìm cây trên bản đồ; khi chọn điểm cây, lựa chọn trong bảng cũng đổi theo.
5. Bấm **Đặt lại** để xóa từ khóa, bộ lọc thuộc tính, cảnh báo và vùng chọn. Nút **Xóa vùng** chỉ bỏ giới hạn không gian.

### Lọc vùng và cảnh báo

- **Chọn tâm**: nhập bán kính từ 50 đến 3.000 mét, bấm nút rồi nhấp vị trí trên bản đồ. Vùng chọn kết hợp với bộ lọc thuộc tính đã áp dụng.
- **Vẽ vùng đa giác**: nhấp các đỉnh, nhấp đúp hoặc bấm **Hoàn tất**. Dùng ít nhất ba đỉnh khác nhau. Khi đang vẽ, nhấp bản đồ là vẽ vùng, không chọn cây.
- **Cảnh báo mùa mưa bão**: lọc cây Nguy hiểm hoặc Cần cắt tỉa, kết hợp với từ khóa/phường/đường/loài hiện có. Bấm lại để tắt; **Áp dụng lọc** cũng tắt chế độ cảnh báo.
- Trong **Thống kê**, Top 30 ưu tiên cây nguy hiểm trước, rồi cây cần cắt tỉa; trong mỗi nhóm ưu tiên chiều cao giảm dần. Danh sách nằm trong phạm vi truy vấn hiện tại, không phải danh sách toàn quận khi đang lọc.

### Hiển thị, thống kê và xuất kết quả

- **Điểm chuẩn** hiển thị tình trạng; **Theo cỡ tán** thêm kích thước ký hiệu; **Gom cụm** nhóm cây gần nhau; **Mật độ nhiệt** biểu diễn mật độ, không biểu diễn mức nguy hiểm.
- Đổi nền bằng danh sách **Bản đồ nền**; bật/tắt lớp trong **Danh sách lớp bản đồ**. Bật/tắt hiển thị lớp không thay thế bộ lọc dữ liệu.
- Bấm **Thống kê** để xem số lượng, chiều cao/tán trung bình và biểu đồ theo phạm vi đã áp dụng. Bấm **Làm mới** nếu cần truy vấn lại.
- **Xuất CSV** hoặc **Xuất báo cáo CSV** đều xuất danh sách cây theo bộ lọc lúc bắt đầu. Nếu tập dữ liệu rỗng, ứng dụng thông báo và không tạo tệp. Không đổi dữ liệu nguồn trong lúc xuất nếu cần đối chiếu chính xác.
- **In bản đồ** mở bản xem trước. Sau khi sửa tiêu đề hoặc thay đổi khung nhìn, bấm **Cập nhật ảnh** rồi tải PNG hoặc in. Cho phép cửa sổ bật lên để in; kiểm tra bản xem trước A4 ngang trước khi xác nhận.
- Trên điện thoại dùng nút **☰** để mở/đóng bảng điều khiển. GPS cần quyền vị trí và môi trường trình duyệt phù hợp; từ chối quyền thì bản đồ không có vị trí của bạn.

## Cập nhật dành cho cán bộ

Chỉ thực hiện khi tài khoản được cấp quyền và đang dùng đúng dịch vụ. Khi học hoặc kiểm thử, dùng bản sao/dữ liệu thử đã được phép; không xóa cây thực tế để thử chức năng.

1. Bấm **Đăng nhập Cán bộ**, nhập tài khoản Portal của dự án. Nhãn tài khoản cho biết **Chỉ xem** hoặc **Có quyền cập nhật**; quyền cụ thể còn tùy dịch vụ.
2. Trong **Editor**, chọn thao tác được cung cấp. Khi thêm cây, đặt vị trí rồi nhập các trường bắt buộc. Khi sửa, xác nhận mã cây và vị trí trước khi lưu.
3. Sau khi lưu, tải lại hoặc tìm lại mã cây để xác nhận dữ liệu đã được máy chủ ghi nhận. Đóng hộp thoại không phải bằng chứng lưu thành công.
4. Thêm ảnh tại phần đính kèm trong Editor nếu dịch vụ và quyền tài khoản hỗ trợ. Kiểm tra lại ảnh trong popup của đúng cây.
5. Chỉ xóa khi đã kiểm tra đúng mã cây và được phép; thao tác này tác động dữ liệu trên máy chủ.

### Ghi nhật ký chăm sóc

1. Chọn cây trên bản đồ hoặc bảng. Kiểm tra dòng **Đang chọn cây**.
2. Nhập **Ngày thực hiện**, **Nội dung công việc duy tu**, **Đơn vị / Người thực hiện**, **Ghi chú chi tiết**.
3. Bấm **Lưu lịch sử chăm sóc** một lần và chờ thông báo thành công.
4. Mở lại popup của cây để đối chiếu. Chọn cây khác để kiểm tra nhật ký không bị gắn nhầm.

Nếu nút lưu bị khóa, kiểm tra cây đã chọn, phiên đăng nhập, quyền thêm ở bảng chăm sóc và cấu hình quan hệ. Người dùng không tự nhập khóa liên kết. Khi hết phiên, đăng nhập lại trước khi lưu; kết thúc công việc thì bấm **Đăng xuất**.

## Xử lý tình huống thường gặp

| Hiện tượng                                                          | Cách xử lý                                                                                                      |
| ------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------- |
| Bản đồ nền hiện nhưng không có cây, báo yêu cầu đăng nhập/quyền đọc | Quản trị viên kiểm tra nguồn công khai; cán bộ đăng nhập tài khoản có quyền. Tải lại sau khi cấu hình được sửa. |
| Không có kết quả                                                    | Bấm Đặt lại; kiểm tra vùng chọn và tổ hợp bộ lọc. Không kết luận dữ liệu đã mất.                                |
| Đăng nhập được nhưng không có Editor                                | Tài khoản có thể chỉ có quyền xem; yêu cầu người quản lý xác nhận quyền trên đúng lớp.                          |
| Lưu thất bại hoặc phiên hết hạn                                     | Ghi lại nội dung chưa lưu, đăng nhập lại, chọn lại cây và kiểm tra trước khi gửi lại để tránh trùng nhật ký.    |
| CSV báo thiếu bản ghi                                               | Dữ liệu có thể đã thay đổi trong lúc xuất; xuất lại và đối chiếu tổng số.                                       |
| Mất mạng                                                            | Khôi phục mạng; tải lại nếu nguồn chưa nạp được. Trước khi lặp thao tác ghi, kiểm tra dữ liệu đã lưu hay chưa.  |
| GPS không hoạt động                                                 | Kiểm tra quyền vị trí của trình duyệt/thiết bị và HTTPS.                                                        |

Khi báo lỗi, cung cấp bước tái hiện, thời điểm, trình duyệt, mã cây thử và ảnh thông báo. Không gửi mật khẩu, token hoặc bản HAR chưa loại bỏ thông tin xác thực.
