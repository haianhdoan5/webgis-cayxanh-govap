# Cấu trúc dự án

Ứng dụng giữ Vite và JavaScript ES Modules. Không cần chuyển sang React hoặc viết lại backend để chia nhỏ mã nguồn.

| Thư mục / tệp       | Trách nhiệm                                              | Ví dụ khi cần sửa                     |
| ------------------- | -------------------------------------------------------- | ------------------------------------- |
| `src/main.js`       | Nạp CSS, gắn giao diện, khởi động ứng dụng               | Thay điểm khởi động                   |
| `src/app.js`        | Tạo trạng thái chung, nối các chức năng, làm mới dữ liệu | Thay luồng đồng bộ                    |
| `src/config/`       | URL Portal/service, ID lớp, nhãn domain                  | Đổi máy chủ bằng `.env.local`         |
| `src/data/`         | Truy vấn, schema, quyền và tải dữ liệu                   | Sửa SQL, phân trang CSV, khóa quan hệ |
| `src/map/`          | MapView, basemap, renderer, popup                        | Thêm kiểu ký hiệu hoặc nền            |
| `src/features/`     | Mỗi tệp là một chức năng có bộ điều khiển riêng          | `auth.js`, `care.js`, `statistics.js` |
| `src/ui/templates/` | HTML tĩnh cho header, sidebar, các hộp thoại             | Thay nội dung/nhãn giao diện          |
| `src/styles/`       | CSS theo khu vực giao diện                               | `responsive.css` cho điện thoại       |
| `src/utils/`        | DOM an toàn, CSV và định dạng ngày                       | Thêm hàm dùng chung nhỏ               |
| `tests/`            | Kiểm thử logic nghiệp vụ và lỗi hồi quy                  | Chạy `npm test`                       |
| `docs/`             | Kiến trúc, triển khai, danh sách kiểm tra                | Tra cứu khi bàn giao                  |

## Luồng khởi động

1. `main.js` gắn các template tĩnh rồi gọi `createApplication()`.
2. `app.js` tạo bản đồ, trạng thái và các controller. Mỗi controller nhận `app`, không import ngược `app.js`.
3. `loadService.js` kiểm tra quyền đọc metadata trước khi đưa lớp vào bản đồ. Dịch vụ bị khóa trả thông báo rõ ràng; không tự đăng nhập hoặc nhúng token vào mã.
4. Schema và domain được nhận diện từ metadata. Khóa chăm sóc lấy từ **hai phía của relationship**, không đoán theo tên `MaCay`/`GlobalID`.
5. Thay bộ lọc hoặc vùng chọn gọi `app.refresh()`. Bộ đếm, bảng, thống kê và bản in cùng dùng trạng thái hiện tại; kết quả bất đồng bộ cũ bị bỏ qua.
6. Đăng nhập đổi sang nguồn biên tập. Đăng xuất dọn lớp riêng, Editor, lựa chọn và số liệu trước khi tải lại nguồn chỉ đọc.

## Quy tắc khi mở rộng

- URL và ID lớp thuộc `config`, không rải trong từng chức năng.
- Hàm nghiệp vụ thuần ở `data`/`utils` có thể kiểm thử bằng Node, không cần ArcGIS Server.
- Mỗi controller sở hữu trạng thái ngắn hạn của nó, ví dụ phiên xuất CSV hoặc các biểu đồ. Chỉ bộ lọc, lựa chọn, phiên và lớp dữ liệu dùng chung mới ở `app`.
- Template HTML chỉ chứa nội dung tĩnh trong kho mã. Nội dung từ dịch vụ/người dùng phải gắn bằng `textContent`, không dùng `innerHTML`.
- Không suy ra quyền cập nhật từ việc có token. UI giao với privileges và effective capabilities; ArcGIS Server vẫn là nơi cưỡng chế quyền.
- Thêm regression test cho lỗi dữ liệu trước khi đổi thuật toán, rồi chạy `npm test` và `npm run build`.

## Những thay đổi có chủ ý

- Top 30 lấy cây `NguyHiem` trước, sau đó bổ sung `CanCatTia`; trong mỗi nhóm xếp chiều cao giảm dần và ObjectID tăng dần.
- CSV chốt truy vấn và danh sách ObjectID lúc bắt đầu. Đọc từng nhóm ID, tự chia nhỏ khi bị giới hạn; báo lỗi nếu thiếu bản ghi. Không còn chốt ngầm 21.000 cây.
- Chọn cây trên bản đồ được phản ánh vào bảng. Chế độ vẽ dùng SketchViewModel và chặn luồng chọn cây chăm sóc.
- Editor và Chart.js chỉ tải khi cần. Không thêm framework giao diện hoặc thay đổi phiên bản SDK trong lần sửa này.
