# Python Editor — Monaco + Pyodide

Trong thư mục gốc dự án, chạy:

```sh
python3 -m http.server 8000
```

Mở http://localhost:8000/python/ trong tab trình duyệt thông thường. Không mở trực tiếp `python/index.html` bằng `file://` hoặc trong preview iframe sandbox: origin `null` chặn Service Worker và Python Worker. Khi đưa lên GitHub Pages, trang nằm tại `/learn/python/`.

- Monaco Editor: tô màu cú pháp Python, số dòng, tự thụt lề, đóng ngoặc, tìm/thay thế và gợi ý từ trong tệp. Có autocomplete hàm dựng sẵn (`print`, `input`, `len`, `range`, `sorted`, …), chữ ký tham số, mô tả ngắn và snippet gọi hàm. Tab/Enter chọn gợi ý; Ctrl+Space mở thủ công. Rê chuột lên tên hàm xem mô tả. Chưa tích hợp Python language server để phân tích kiểu hoặc gợi ý phương thức/thư viện theo đối tượng.
- Chạy bằng nút **Run** hoặc **Ctrl/⌘ + Enter**.
- Khi `input()` được gọi, gõ dữ liệu ngay sau prompt trong console rồi nhấn Enter. Có thể nhập nhiều lần; Ctrl+D gửi EOF, Ctrl+C dừng chương trình.
- Console sử dụng SharedArrayBuffer; service worker tự bật COOP/COEP. Khi mở lần đầu hoặc hard reload (Ctrl/⌘ + Shift + R), app tự điều hướng lại qua service worker để khôi phục console; tham số khởi tạo tạm được xóa khỏi URL khi thành công. Có giới hạn lần thử để tránh lặp vô hạn và không phụ thuộc sessionStorage. Phải mở bằng localhost hoặc HTTPS (hỗ trợ GitHub Pages).
- Nút **Stop** chỉ bật khi tab hiện tại là file đang chạy và ngắt được cả vòng lặp vô hạn. Chỉ có một chương trình chạy mỗi lúc; chuyển tab không đổi file của lần chạy đó. Xoá file đang chạy sẽ dừng chương trình.
- Explorer và tab giống HTML Terminal: explorer mặc định ẩn khi mở/tải lại trang; bấm icon Files để hiện. Tab chỉ hiện tên file tối đa 20 ký tự, tooltip hiện đủ đường dẫn. Đóng tab giữ nguyên file.
- Nút **+** hoặc Files → chuột phải → **New file** mở dialog nhập tên/đường dẫn `.py`. Chuột phải → **Rename** để đổi tên; kéo thả vào thư mục hoặc lên tiêu đề Files để move. Không đổi tên bằng nhấp đúp. Xoá file/thư mục bằng menu chuột phải, có custom dialog xác nhận nếu chứa code; file rỗng xoá ngay.
- Menu ba gạch: Open thêm `.py` hoặc khôi phục project ZIP; Download file tải tab hiện tại; Download ZIP chứa toàn bộ project với đường dẫn thư mục; Reset có custom dialog. Code cũ tự chuyển vào `main.py`. File, tab đang mở và tab hiện tại tự lưu trong localStorage.
- Run chạy tab hiện tại và nạp tất cả `.py` trong project vào filesystem ảo, hỗ trợ import file khác trong cùng thư mục hoặc từ gốc project. Đóng mọi tab sẽ vô hiệu hoá Run/Download file. Thay đổi code sau khi Run không ảnh hưởng bản chạy hiện tại.
- Mỗi lần Run làm mới filesystem project và module Python đã import từ project. Thư mục làm việc là thư mục chứa tab đang chạy; `input.txt`/`output.txt` của File mode cũng nằm tại đó. Các file runtime tạo ra không tự lưu vào explorer.
- Mỗi lần chạy có không gian biến mới. Python được tải từ CDN Pyodide nên cần kết nối mạng; không cần cài Python để thực thi mã trên trang.
- Đây là Python trong trình duyệt; các tính năng phụ thuộc hệ điều hành như mở cửa sổ Tkinter hoặc chạy subprocess không được hỗ trợ.

Runtime: [Pyodide](https://pyodide.org/en/0.27.4/usage/index.html), chạy trong Web Worker.

Monaco dùng bản CDN cố định 0.52.2 (AMD) để giữ trang HTML tĩnh không cần build. Nếu CDN Monaco không tải được, trình soạn thảo văn bản thường vẫn hoạt động. Cần mạng để tải Monaco và Pyodide. Nếu browser chặn service worker hoặc khởi tạo console lỗi, app hiện nguyên nhân cụ thể và nút Retry console; Test cases và File mode vẫn chạy được trong lúc console tương tác chưa sẵn sàng.

## Input / Output modes

- **Console** (mặc định): nhập trực tiếp sau prompt trong khi chương trình chạy.
- **Test cases**: tạo nhiều test case, mỗi case có Input và Expected output nhập trước. Chương trình đọc bằng `input()` hoặc `sys.stdin`; kết quả `print()` (kể cả prompt) được so sánh để báo Pass/Fail. Hết dữ liệu sẽ gặp EOF.
- **File**: cùng bố cục test cases. Mỗi Input được ghi vào `input.txt` trong hệ thống tệp ảo. Code phải đọc `input.txt` và ghi `output.txt`; nội dung `output.txt` được so sánh với Expected output. Không tạo `output.txt` sẽ báo Error; không dùng kết quả cũ. Console output và lỗi hiện trong phần chi tiết của case.

Ví dụ cho chế độ File:

```python
with open("input.txt") as f:
    numbers = list(map(int, f.read().split()))

with open("output.txt", "w") as f:
    print(sum(numbers), file=f)
```

## Test cases

- **Add test case** thêm cặp Input / Expected output; **Remove** xóa case (giữ ít nhất một case).
- **Run** chạy lần lượt tất cả case của chế độ đang chọn với cùng một bản chụp mã nguồn, mỗi lần có không gian biến mới. Case lỗi vẫn cho phép case tiếp theo chạy.
- Kết quả từng case: **Pass**, **Fail**, **Error**; mở **Actual output** để xem kết quả và lỗi. **Stop** ngắt cả đợt chạy và để các case chưa chạy ở trạng thái **Not run**.
- So sánh chuẩn hóa CRLF thành LF và bỏ qua một dấu xuống dòng cuối. Các dấu cách và dòng trống còn lại được giữ nguyên. Giới hạn hiển thị không được tính là Pass nếu dữ liệu bị cắt.
- Test cases tự lưu trong localStorage, riêng cho Test cases và File.

## Kiểm tra

Cài Playwright, fflate và `pyodide@0.27.4`, rồi chạy `NODE_PATH=/path/to/node_modules node python/tests/files.cjs`. Dùng Chrome (hoặc đặt `CHROME_PATH`). Test dùng Pyodide thật và Monaco vendored trong repo qua HTTP có COOP/COEP để kiểm tra import, console input, Test cases/File mode, Stop, explorer/tab, ZIP và fallback editor.

Files → right-click a file → Download exports that exact file without opening it or changing the current tab.

Chạy thêm `PYTHON_NO_ISOLATION=1 NODE_PATH=/path/to/node_modules node python/tests/files.cjs` để kiểm tra host tĩnh không cấp COOP/COEP, service worker tự phục hồi, lỗi quyền storage và Retry console.

Files → right-click → New folder opens a dialog for a folder name or nested path (for example `assets/images/icons`). Empty folders persist across reloads and ZIP export/import. Right-click a folder to create files/subfolders within it or delete the entire subtree.

- Trên giao diện mobile/tablet (rộng tối đa 1024px) hoặc thiết bị cảm ứng, chạm **⋯** cạnh file để mở Rename / Download / Delete; cạnh thư mục hoặc tiêu đề Files để tạo file/thư mục. Desktop tiếp tục dùng chuột phải.
- Kiểm tra menu cảm ứng: `NODE_PATH=/path/to/node_modules node python/tests/touch-menu.cjs`; thêm `BROWSER=webkit` để chạy bằng WebKit.
