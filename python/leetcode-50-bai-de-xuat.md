# 50 bài LeetCode đề xuất bổ sung cho Python

Ngày đối chiếu: **13/12/2026**. Danh sách gồm **20 bài chuỗi, 20 bài mảng/ma trận và 10 bài thuật toán cơ bản**.

Đã đối chiếu với 38 bài trong [Bài tập tham khảo hiện có](https://luong.github.io/x26/python/#chuong-12) và các ví dụ của [Thuật toán cơ bản](https://luong.github.io/x26/python/#chuong-13). Các bài dưới đây không trùng yêu cầu bài toán với danh sách đó; một số dùng lại kỹ thuật cũ nhưng có mục tiêu hoặc điều kiện mới. Phạm vi đối chiếu là trang tham khảo được liên kết từ `python/index.html`.

Đề được diễn đạt ngắn gọn bằng tiếng Việt, giữ yêu cầu cốt lõi và giới hạn chính của nguồn. Ví dụ trong tài liệu được tự đặt để thuận tiện sử dụng. Mỗi bài có liên kết tới đề LeetCode gốc; mức độ Dễ/Trung bình theo trang nguồn lúc kiểm tra.

Quy ước: chỉ số bắt đầu từ **0**; `true`/`false` trong ví dụ tương ứng `True`/`False` trong Python. Dữ liệu được trình bày theo tham số hàm LeetCode, chưa quy định định dạng nhập/xuất qua console. Bài yêu cầu sửa tại chỗ sẽ ghi rõ kết quả là trạng thái mảng sau khi gọi hàm.

## Mục lục đề xuất

| STT | LC | Tên tiếng Việt | Mức độ | Kỹ thuật chính |
| ---: | ---: | --- | --- | --- |
| 1 | 14 | [Tiền tố chung dài nhất](#bai-01) | Dễ | Duyệt chuỗi, so khớp tiền tố |
| 2 | 20 | [Dãy ngoặc hợp lệ](#bai-02) | Dễ | Ngăn xếp |
| 3 | 28 | [Vị trí xuất hiện đầu tiên của chuỗi con](#bai-03) | Dễ | Duyệt, so khớp chuỗi |
| 4 | 58 | [Độ dài từ cuối cùng](#bai-04) | Dễ | Duyệt chuỗi từ cuối |
| 5 | 67 | [Cộng hai chuỗi nhị phân](#bai-05) | Trung bình | Mô phỏng phép cộng, số nhớ |
| 6 | 205 | [Hai chuỗi đẳng cấu](#bai-06) | Dễ | Ánh xạ hai chiều, dictionary |
| 7 | 242 | [Kiểm tra hai chuỗi hoán vị](#bai-07) | Dễ | Đếm tần suất |
| 8 | 290 | [Mẫu ký tự và dãy từ](#bai-08) | Dễ | Tách từ, ánh xạ hai chiều |
| 9 | 345 | [Đảo thứ tự các nguyên âm](#bai-09) | Dễ | Hai con trỏ |
| 10 | 383 | [Ghép thông điệp từ các chữ có sẵn](#bai-10) | Dễ | Đếm tần suất |
| 11 | 392 | [Kiểm tra dãy con ký tự](#bai-11) | Dễ | Hai con trỏ |
| 12 | 415 | [Cộng hai số thập phân dạng chuỗi](#bai-12) | Dễ | Mô phỏng phép cộng, số nhớ |
| 13 | 459 | [Chuỗi được tạo bởi một mẫu lặp](#bai-13) | Dễ | Ước của độ dài, so khớp chuỗi |
| 14 | 520 | [Kiểm tra cách viết hoa](#bai-14) | Dễ | Phân loại ký tự |
| 15 | 557 | [Đảo ký tự trong từng từ](#bai-15) | Dễ | Duyệt chuỗi, hai con trỏ |
| 16 | 680 | [Chuỗi đối xứng sau tối đa một lần xóa](#bai-16) | Dễ | Hai con trỏ, xét hai khả năng |
| 17 | 387 | [Ký tự không lặp đầu tiên](#bai-17) | Dễ | Đếm tần suất, duyệt theo thứ tự |
| 18 | 844 | [So sánh chuỗi có phím xóa](#bai-18) | Dễ | Ngăn xếp hoặc hai con trỏ |
| 19 | 917 | [Chỉ đảo các chữ cái](#bai-19) | Dễ | Hai con trỏ, phân loại ký tự |
| 20 | 1768 | [Trộn xen kẽ hai chuỗi](#bai-20) | Dễ | Hai con trỏ, mô phỏng |
| 21 | 27 | [Loại bỏ một giá trị trong mảng](#bai-21) | Dễ | Hai con trỏ, sửa tại chỗ |
| 22 | 66 | [Cộng một vào số dạng mảng chữ số](#bai-22) | Dễ | Mô phỏng, số nhớ |
| 23 | 88 | [Trộn hai mảng đã sắp xếp](#bai-23) | Dễ | Hai con trỏ từ cuối mảng |
| 24 | 118 | [Sinh tam giác Pascal](#bai-24) | Dễ | Mảng hai chiều, quy hoạch động |
| 25 | 121 | [Lợi nhuận từ một lần mua và bán](#bai-25) | Dễ | Duyệt một lượt, cực tiểu tiền tố |
| 26 | 136 | [Số xuất hiện đúng một lần](#bai-26) | Dễ | XOR |
| 27 | 228 | [Rút gọn thành các khoảng liên tiếp](#bai-27) | Dễ | Duyệt mảng, gom nhóm |
| 28 | 238 | [Tích mọi phần tử trừ chính nó](#bai-28) | Trung bình | Tích tiền tố và hậu tố |
| 29 | 268 | [Tìm số bị thiếu trong đoạn 0 đến n](#bai-29) | Dễ | Tổng số học hoặc XOR |
| 30 | 283 | [Dồn các số 0 về cuối](#bai-30) | Dễ | Hai con trỏ, sửa tại chỗ |
| 31 | 448 | [Liệt kê các số không xuất hiện](#bai-31) | Dễ | Đánh dấu theo chỉ số |
| 32 | 485 | [Dãy số 1 liên tiếp dài nhất](#bai-32) | Dễ | Đếm liên tiếp |
| 33 | 561 | [Ghép cặp để tổng các giá trị nhỏ hơn lớn nhất](#bai-33) | Dễ | Sắp xếp, tham lam |
| 34 | 605 | [Trồng thêm hoa không kề nhau](#bai-34) | Dễ | Tham lam, kiểm tra lân cận |
| 35 | 724 | [Chỉ số cân bằng tổng hai phía](#bai-35) | Dễ | Tổng tiền tố |
| 36 | 747 | [Phần tử lớn nhất có gấp đôi mọi số khác không](#bai-36) | Dễ | Duyệt mảng, so sánh cực trị |
| 37 | 832 | [Lật ngang và đảo màu ảnh nhị phân](#bai-37) | Dễ | Ma trận, hai con trỏ |
| 38 | 867 | [Chuyển vị ma trận](#bai-38) | Dễ | Mảng hai chiều, chỉ số |
| 39 | 977 | [Bình phương mảng đã sắp xếp](#bai-39) | Dễ | Hai con trỏ |
| 40 | 1089 | [Nhân đôi số 0 trong mảng cố định](#bai-40) | Dễ | Hai con trỏ, dịch phần tử |
| 41 | 33 | [Tìm kiếm trong mảng tăng đã xoay](#bai-41) | Trung bình | Tìm kiếm nhị phân biến thể |
| 42 | 78 | [Sinh mọi tập con](#bai-42) | Trung bình | Quay lui hoặc bitmask |
| 43 | 35 | [Tìm vị trí cần chèn](#bai-43) | Dễ | Tìm kiếm nhị phân, cận dưới |
| 44 | 50 | [Lũy thừa với số mũ nguyên](#bai-44) | Trung bình | Chia để trị, lũy thừa nhanh |
| 45 | 69 | [Căn bậc hai lấy phần nguyên](#bai-45) | Dễ | Tìm kiếm nhị phân trên đáp án |
| 46 | 733 | [Tô màu vùng liên thông](#bai-46) | Dễ | DFS hoặc BFS trên ma trận |
| 47 | 198 | [Lấy tiền từ các ngôi nhà không kề nhau](#bai-47) | Trung bình | Quy hoạch động một chiều |
| 48 | 162 | [Tìm một phần tử đỉnh](#bai-48) | Trung bình | Tìm kiếm nhị phân theo độ dốc |
| 49 | 455 | [Phân phát bánh quy](#bai-49) | Dễ | Sắp xếp, tham lam, hai con trỏ |
| 50 | 739 | [Chờ bao lâu để có ngày ấm hơn](#bai-50) | Trung bình | Ngăn xếp đơn điệu |

## A. Chuỗi — 20 bài

<a id="bai-01"></a>

### 01. Tiền tố chung dài nhất

**Nguồn:** [LeetCode 14 — Longest Common Prefix](https://leetcode.com/problems/longest-common-prefix/)  
**Mức độ:** Dễ. **Kỹ thuật:** Duyệt chuỗi, so khớp tiền tố.

**Đề bài:** Cho danh sách chuỗi `strs`. Tìm chuỗi dài nhất xuất hiện ở đầu mọi chuỗi trong danh sách. Nếu không có tiền tố chung khác rỗng, trả về chuỗi rỗng.

**Giới hạn chính:** 1–200 chuỗi; mỗi chuỗi dài 0–200 ký tự, chỉ gồm chữ cái tiếng Anh thường.

**Ví dụ tự đặt:**

```text
Tham số: {"strs": ["stone", "stop", "story"]}
Kết quả: "sto"
```

<a id="bai-02"></a>

### 02. Dãy ngoặc hợp lệ

**Nguồn:** [LeetCode 20 — Valid Parentheses](https://leetcode.com/problems/valid-parentheses/)  
**Mức độ:** Dễ. **Kỹ thuật:** Ngăn xếp.

**Đề bài:** Cho chuỗi `s` chỉ gồm sáu ký tự `()[]{}`. Kiểm tra mỗi ngoặc mở có được đóng bằng đúng loại ngoặc, đúng thứ tự lồng nhau hay không. Không được có ngoặc đóng thiếu ngoặc mở hoặc ngoặc mở chưa đóng.

**Giới hạn chính:** 1 ≤ độ dài s ≤ 10⁴.

**Ví dụ tự đặt:**

```text
Tham số: {"s": "{[()]}"}
Kết quả: true
```

<a id="bai-03"></a>

### 03. Vị trí xuất hiện đầu tiên của chuỗi con

**Nguồn:** [LeetCode 28 — Find the Index of the First Occurrence in a String](https://leetcode.com/problems/find-the-index-of-the-first-occurrence-in-a-string/)  
**Mức độ:** Dễ. **Kỹ thuật:** Duyệt, so khớp chuỗi.

**Đề bài:** Cho hai chuỗi `haystack` và `needle`. Trả về chỉ số bắt đầu của lần xuất hiện đầu tiên của `needle` trong `haystack`. Nếu không xuất hiện, trả về `-1`.

**Giới hạn chính:** Mỗi chuỗi dài 1–10⁴ ký tự, chỉ gồm chữ cái tiếng Anh thường.

**Ví dụ tự đặt:**

```text
Tham số: {"haystack": "bananaban", "needle": "ana"}
Kết quả: 1
```

<a id="bai-04"></a>

### 04. Độ dài từ cuối cùng

**Nguồn:** [LeetCode 58 — Length of Last Word](https://leetcode.com/problems/length-of-last-word/)  
**Mức độ:** Dễ. **Kỹ thuật:** Duyệt chuỗi từ cuối.

**Đề bài:** Cho chuỗi `s` gồm chữ cái tiếng Anh và dấu cách, chứa ít nhất một từ. Một từ là một đoạn liên tiếp không chứa dấu cách. Trả về số ký tự của từ cuối cùng; bỏ qua các dấu cách ở cuối chuỗi.

**Giới hạn chính:** 1 ≤ độ dài s ≤ 10⁴.

**Ví dụ tự đặt:**

```text
Tham số: {"s": "  hoc Python   "}
Kết quả: 6
```

**Điểm phân biệt:** Bài 35 cũ đếm tổng số từ; bài này xác định độ dài từ cuối.

<a id="bai-05"></a>

### 05. Cộng hai chuỗi nhị phân

**Nguồn:** [LeetCode 67 — Add Binary](https://leetcode.com/problems/add-binary/)  
**Mức độ:** Trung bình. **Kỹ thuật:** Mô phỏng phép cộng, số nhớ.

**Đề bài:** Cho hai chuỗi `a`, `b` biểu diễn hai số nguyên không âm ở hệ nhị phân. Trả về chuỗi biểu diễn tổng của chúng ở hệ nhị phân. Đầu vào không có số 0 thừa ở đầu, ngoại trừ chính số 0.

**Giới hạn chính:** 1 ≤ độ dài a, b ≤ 10⁴; ký tự chỉ là 0 hoặc 1.

**Ví dụ tự đặt:**

```text
Tham số: {"a": "101", "b": "111"}
Kết quả: "1100"
```

<a id="bai-06"></a>

### 06. Hai chuỗi đẳng cấu

**Nguồn:** [LeetCode 205 — Isomorphic Strings](https://leetcode.com/problems/isomorphic-strings/)  
**Mức độ:** Dễ. **Kỹ thuật:** Ánh xạ hai chiều, dictionary.

**Đề bài:** Cho hai chuỗi `s`, `t` có cùng độ dài. Kiểm tra có thể thay thế nhất quán từng ký tự của `s` để thu được `t` hay không. Một ký tự nguồn luôn tương ứng với cùng một ký tự đích; hai ký tự nguồn khác nhau không được cùng ánh xạ tới một ký tự đích. Cho phép ánh xạ ký tự tới chính nó.

**Giới hạn chính:** 1 ≤ độ dài mỗi chuỗi ≤ 5 × 10⁴; ký tự ASCII.

**Ví dụ tự đặt:**

```text
Tham số: {"s": "abb", "t": "cdd"}
Kết quả: true
```

<a id="bai-07"></a>

### 07. Kiểm tra hai chuỗi hoán vị

**Nguồn:** [LeetCode 242 — Valid Anagram](https://leetcode.com/problems/valid-anagram/)  
**Mức độ:** Dễ. **Kỹ thuật:** Đếm tần suất.

**Đề bài:** Cho hai chuỗi `s`, `t`. Trả về đúng nếu có thể sắp xếp lại các ký tự của `s` để được `t`. Mỗi ký tự phải được sử dụng đúng số lần nó xuất hiện.

**Giới hạn chính:** 1 ≤ độ dài mỗi chuỗi ≤ 5 × 10⁴; chỉ gồm chữ cái tiếng Anh thường.

**Ví dụ tự đặt:**

```text
Tham số: {"s": "silent", "t": "listen"}
Kết quả: true
```

<a id="bai-08"></a>

### 08. Mẫu ký tự và dãy từ

**Nguồn:** [LeetCode 290 — Word Pattern](https://leetcode.com/problems/word-pattern/)  
**Mức độ:** Dễ. **Kỹ thuật:** Tách từ, ánh xạ hai chiều.

**Đề bài:** Cho mẫu ký tự `pattern` và câu `s`. Kiểm tra các ký tự trong mẫu có tương ứng một-một với các từ trong câu theo đúng thứ tự hay không. Cùng ký tự phải ứng với cùng từ; hai ký tự khác nhau phải ứng với hai từ khác nhau.

**Giới hạn chính:** pattern dài 1–300; s dài 1–3000. Chỉ dùng chữ thường và dấu cách; các từ cách nhau đúng một dấu cách, không có khoảng trắng đầu/cuối.

**Ví dụ tự đặt:**

```text
Tham số: {"pattern": "abba", "s": "meo cho cho meo"}
Kết quả: true
```

<a id="bai-09"></a>

### 09. Đảo thứ tự các nguyên âm

**Nguồn:** [LeetCode 345 — Reverse Vowels of a String](https://leetcode.com/problems/reverse-vowels-of-a-string/)  
**Mức độ:** Dễ. **Kỹ thuật:** Hai con trỏ.

**Đề bài:** Cho chuỗi `s`. Đảo thứ tự xuất hiện của các nguyên âm trong chuỗi, giữ nguyên vị trí và giá trị các ký tự còn lại. Nguyên âm gồm `a, e, i, o, u` và cả dạng viết hoa; giữ nguyên chữ hoa/thường của từng ký tự khi di chuyển.

**Giới hạn chính:** 1 ≤ độ dài s ≤ 3 × 10⁵; ký tự ASCII in được.

**Ví dụ tự đặt:**

```text
Tham số: {"s": "a-b-e"}
Kết quả: "e-b-a"
```

<a id="bai-10"></a>

### 10. Ghép thông điệp từ các chữ có sẵn

**Nguồn:** [LeetCode 383 — Ransom Note](https://leetcode.com/problems/ransom-note/)  
**Mức độ:** Dễ. **Kỹ thuật:** Đếm tần suất.

**Đề bài:** Cho hai chuỗi `ransomNote` và `magazine`. Kiểm tra có đủ các ký tự trong `magazine` để ghép thành `ransomNote` hay không. Mỗi lần xuất hiện của một ký tự trong nguồn chỉ được sử dụng một lần; không cần giữ thứ tự nguồn.

**Giới hạn chính:** Mỗi chuỗi dài 1–10⁵; chỉ gồm chữ cái tiếng Anh thường.

**Ví dụ tự đặt:**

```text
Tham số: {"ransomNote": "aab", "magazine": "baca"}
Kết quả: true
```

<a id="bai-11"></a>

### 11. Kiểm tra dãy con ký tự

**Nguồn:** [LeetCode 392 — Is Subsequence](https://leetcode.com/problems/is-subsequence/)  
**Mức độ:** Dễ. **Kỹ thuật:** Hai con trỏ.

**Đề bài:** Cho hai chuỗi `s`, `t`. Kiểm tra có thể xóa một số ký tự của `t`, có thể không xóa ký tự nào, để thu được `s` hay không. Các ký tự được giữ lại phải giữ nguyên thứ tự nhưng không cần đứng liền nhau. Chuỗi rỗng luôn là dãy con.

**Giới hạn chính:** 0 ≤ độ dài s ≤ 100; 0 ≤ độ dài t ≤ 10⁴; chữ cái tiếng Anh thường.

**Ví dụ tự đặt:**

```text
Tham số: {"s": "ace", "t": "abcde"}
Kết quả: true
```

<a id="bai-12"></a>

### 12. Cộng hai số thập phân dạng chuỗi

**Nguồn:** [LeetCode 415 — Add Strings](https://leetcode.com/problems/add-strings/)  
**Mức độ:** Dễ. **Kỹ thuật:** Mô phỏng phép cộng, số nhớ.

**Đề bài:** Cho hai chuỗi `num1`, `num2` biểu diễn số nguyên không âm ở hệ thập phân. Trả về tổng dưới dạng chuỗi. Không được chuyển toàn bộ chuỗi sang số nguyên hoặc dùng thư viện số nguyên lớn; có thể chuyển từng chữ số.

**Giới hạn chính:** Mỗi chuỗi dài 1–10⁴; chỉ chứa chữ số; không có số 0 thừa ở đầu trừ số 0.

**Ví dụ tự đặt:**

```text
Tham số: {"num1": "909", "num2": "95"}
Kết quả: "1004"
```

<a id="bai-13"></a>

### 13. Chuỗi được tạo bởi một mẫu lặp

**Nguồn:** [LeetCode 459 — Repeated Substring Pattern](https://leetcode.com/problems/repeated-substring-pattern/)  
**Mức độ:** Dễ. **Kỹ thuật:** Ước của độ dài, so khớp chuỗi.

**Đề bài:** Cho chuỗi `s`. Kiểm tra có tồn tại một chuỗi con không rỗng, ngắn hơn `s`, sao cho lặp chuỗi con đó ít nhất hai lần sẽ tạo ra đúng `s` hay không.

**Giới hạn chính:** 1 ≤ độ dài s ≤ 10⁴; chữ cái tiếng Anh thường.

**Ví dụ tự đặt:**

```text
Tham số: {"s": "xyzxyzxyz"}
Kết quả: true
```

<a id="bai-14"></a>

### 14. Kiểm tra cách viết hoa

**Nguồn:** [LeetCode 520 — Detect Capital](https://leetcode.com/problems/detect-capital/)  
**Mức độ:** Dễ. **Kỹ thuật:** Phân loại ký tự.

**Đề bài:** Cho một từ `word`. Cách viết hoa hợp lệ nếu toàn bộ chữ cái đều viết hoa, toàn bộ đều viết thường, hoặc chỉ chữ cái đầu viết hoa và các chữ còn lại viết thường. Trả về kết quả kiểm tra.

**Giới hạn chính:** 1 ≤ độ dài word ≤ 100; chỉ gồm chữ cái tiếng Anh.

**Ví dụ tự đặt:**

```text
Tham số: {"word": "PyThon"}
Kết quả: false
```

<a id="bai-15"></a>

### 15. Đảo ký tự trong từng từ

**Nguồn:** [LeetCode 557 — Reverse Words in a String III](https://leetcode.com/problems/reverse-words-in-a-string-iii/)  
**Mức độ:** Dễ. **Kỹ thuật:** Duyệt chuỗi, hai con trỏ.

**Đề bài:** Cho câu `s`. Đảo ngược thứ tự ký tự bên trong từng từ, nhưng giữ nguyên thứ tự các từ và dấu cách phân tách. Một từ là một đoạn ký tự không chứa dấu cách.

**Giới hạn chính:** 1 ≤ độ dài s ≤ 5 × 10⁴; ASCII in được; các từ cách nhau một dấu cách, không có dấu cách đầu/cuối.

**Ví dụ tự đặt:**

```text
Tham số: {"s": "hoc Python"}
Kết quả: "coh nohtyP"
```

**Điểm phân biệt:** Bài 37 cũ đảo thứ tự các từ; bài này giữ thứ tự từ và đảo ký tự bên trong.

<a id="bai-16"></a>

### 16. Chuỗi đối xứng sau tối đa một lần xóa

**Nguồn:** [LeetCode 680 — Valid Palindrome II](https://leetcode.com/problems/valid-palindrome-ii/)  
**Mức độ:** Dễ. **Kỹ thuật:** Hai con trỏ, xét hai khả năng.

**Đề bài:** Cho chuỗi `s`. Kiểm tra có thể biến nó thành chuỗi đối xứng bằng cách xóa nhiều nhất một ký tự hay không. Cho phép không xóa ký tự nào.

**Giới hạn chính:** 1 ≤ độ dài s ≤ 10⁵; chữ cái tiếng Anh thường.

**Ví dụ tự đặt:**

```text
Tham số: {"s": "abca"}
Kết quả: true
```

**Điểm phân biệt:** Bài 34 cũ chỉ kiểm tra đối xứng; bài này phải tìm khả năng sửa bằng một lần xóa.

<a id="bai-17"></a>

### 17. Ký tự không lặp đầu tiên

**Nguồn:** [LeetCode 387 — First Unique Character in a String](https://leetcode.com/problems/first-unique-character-in-a-string/)  
**Mức độ:** Dễ. **Kỹ thuật:** Đếm tần suất, duyệt theo thứ tự.

**Đề bài:** Cho chuỗi `s`. Tìm ký tự đầu tiên theo thứ tự trái sang phải chỉ xuất hiện đúng một lần trong toàn bộ chuỗi. Trả về chỉ số của ký tự đó, hoặc `-1` nếu không có.

**Giới hạn chính:** 1 ≤ độ dài s ≤ 10⁵; chữ cái tiếng Anh thường.

**Ví dụ tự đặt:**

```text
Tham số: {"s": "aabbcdde"}
Kết quả: 4
```

**Điểm phân biệt:** Bài 38 cũ chọn ký tự xuất hiện nhiều nhất; bài này chọn ký tự duy nhất đầu tiên.

<a id="bai-18"></a>

### 18. So sánh chuỗi có phím xóa

**Nguồn:** [LeetCode 844 — Backspace String Compare](https://leetcode.com/problems/backspace-string-compare/)  
**Mức độ:** Dễ. **Kỹ thuật:** Ngăn xếp hoặc hai con trỏ.

**Đề bài:** Cho hai chuỗi `s`, `t` mô tả thao tác gõ văn bản. Ký tự `#` xóa ký tự đứng ngay trước trong phần văn bản đã gõ; xóa khi văn bản rỗng không làm gì. Kiểm tra hai văn bản cuối cùng có giống nhau hay không.

**Giới hạn chính:** Mỗi chuỗi dài 1–200; chỉ gồm chữ thường và #. Mở rộng: O(n) thời gian, O(1) bộ nhớ phụ.

**Ví dụ tự đặt:**

```text
Tham số: {"s": "ab#d", "t": "ac#d"}
Kết quả: true
```

<a id="bai-19"></a>

### 19. Chỉ đảo các chữ cái

**Nguồn:** [LeetCode 917 — Reverse Only Letters](https://leetcode.com/problems/reverse-only-letters/)  
**Mức độ:** Dễ. **Kỹ thuật:** Hai con trỏ, phân loại ký tự.

**Đề bài:** Cho chuỗi `s`. Đảo thứ tự toàn bộ các chữ cái tiếng Anh trong chuỗi, gồm chữ hoa và chữ thường. Các ký tự không phải chữ cái phải giữ nguyên vị trí.

**Giới hạn chính:** 1 ≤ độ dài s ≤ 100; mã ASCII 33–122, không có dấu nháy kép hoặc dấu gạch chéo ngược.

**Ví dụ tự đặt:**

```text
Tham số: {"s": "ab-12-CD"}
Kết quả: "DC-12-ba"
```

<a id="bai-20"></a>

### 20. Trộn xen kẽ hai chuỗi

**Nguồn:** [LeetCode 1768 — Merge Strings Alternately](https://leetcode.com/problems/merge-strings-alternately/)  
**Mức độ:** Dễ. **Kỹ thuật:** Hai con trỏ, mô phỏng.

**Đề bài:** Cho hai chuỗi `word1`, `word2`. Lần lượt lấy một ký tự từ chuỗi thứ nhất rồi một ký tự từ chuỗi thứ hai. Khi một chuỗi hết ký tự, nối toàn bộ phần còn lại của chuỗi kia vào cuối. Trả về chuỗi kết quả.

**Giới hạn chính:** Mỗi chuỗi dài 1–100; chỉ gồm chữ cái tiếng Anh thường.

**Ví dụ tự đặt:**

```text
Tham số: {"word1": "abc", "word2": "xy"}
Kết quả: "axbyc"
```

## B. Mảng và ma trận — 20 bài

<a id="bai-21"></a>

### 21. Loại bỏ một giá trị trong mảng

**Nguồn:** [LeetCode 27 — Remove Element](https://leetcode.com/problems/remove-element/)  
**Mức độ:** Dễ. **Kỹ thuật:** Hai con trỏ, sửa tại chỗ.

**Đề bài:** Cho mảng `nums` và giá trị `val`. Sửa trực tiếp mảng để `k` phần tử đầu chứa toàn bộ phần tử khác `val`, rồi trả về `k`. Thứ tự các phần tử có thể thay đổi; các vị trí từ `k` trở đi không được xét.

**Giới hạn chính:** 0 ≤ n ≤ 100; 0 ≤ nums[i] ≤ 50; 0 ≤ val ≤ 100.

**Ví dụ tự đặt:**

```text
Tham số: {"nums": [3, 1, 3, 2], "val": 3}
Kết quả: {"k": 2, "prefix": [1, 2]}
```

**Điểm phân biệt:** Bài 30 cũ loại phần tử trùng; bài này loại một giá trị chỉ định và giữ số lần xuất hiện của các giá trị khác.

<a id="bai-22"></a>

### 22. Cộng một vào số dạng mảng chữ số

**Nguồn:** [LeetCode 66 — Plus One](https://leetcode.com/problems/plus-one/)  
**Mức độ:** Dễ. **Kỹ thuật:** Mô phỏng, số nhớ.

**Đề bài:** Cho mảng chữ số `digits` biểu diễn một số nguyên không âm theo thứ tự từ chữ số cao nhất đến thấp nhất. Tính số đó cộng một và trả về mảng chữ số kết quả. Không có số 0 thừa ở đầu.

**Giới hạn chính:** 1 ≤ n ≤ 100; mỗi phần tử là một chữ số 0–9.

**Ví dụ tự đặt:**

```text
Tham số: {"digits": [2, 9, 9]}
Kết quả: [3, 0, 0]
```

<a id="bai-23"></a>

### 23. Trộn hai mảng đã sắp xếp

**Nguồn:** [LeetCode 88 — Merge Sorted Array](https://leetcode.com/problems/merge-sorted-array/)  
**Mức độ:** Dễ. **Kỹ thuật:** Hai con trỏ từ cuối mảng.

**Đề bài:** Cho `nums1` dài `m+n`, trong đó chỉ `m` phần tử đầu là dữ liệu hợp lệ và `n` vị trí cuối là chỗ trống. Cho `nums2` chứa `n` phần tử. Hai phần dữ liệu đã được sắp xếp không giảm. Trộn chúng thành dãy không giảm và lưu trực tiếp vào `nums1`.

**Giới hạn chính:** 0 ≤ m, n ≤ 200; 1 ≤ m+n ≤ 200; giá trị trong ±10⁹.

**Ví dụ tự đặt:**

```text
Tham số: {"nums1": [1, 4, 7, 0, 0], "m": 3, "nums2": [2, 6], "n": 2}
Mảng sau khi sửa: [1, 2, 4, 6, 7]
```

<a id="bai-24"></a>

### 24. Sinh tam giác Pascal

**Nguồn:** [LeetCode 118 — Pascal's Triangle](https://leetcode.com/problems/pascals-triangle/)  
**Mức độ:** Dễ. **Kỹ thuật:** Mảng hai chiều, quy hoạch động.

**Đề bài:** Cho số nguyên `numRows`. Trả về các hàng đầu tiên của tam giác Pascal. Hàng đầu là `[1]`; mỗi hàng bắt đầu và kết thúc bằng 1, còn mỗi số ở giữa bằng tổng hai số ngay phía trên nó.

**Giới hạn chính:** 1 ≤ numRows ≤ 30.

**Ví dụ tự đặt:**

```text
Tham số: {"numRows": 4}
Kết quả: [[1], [1, 1], [1, 2, 1], [1, 3, 3, 1]]
```

<a id="bai-25"></a>

### 25. Lợi nhuận từ một lần mua và bán

**Nguồn:** [LeetCode 121 — Best Time to Buy and Sell Stock](https://leetcode.com/problems/best-time-to-buy-and-sell-stock/)  
**Mức độ:** Dễ. **Kỹ thuật:** Duyệt một lượt, cực tiểu tiền tố.

**Đề bài:** Cho mảng `prices`, trong đó mỗi phần tử là giá cổ phiếu của một ngày. Được mua một lần rồi bán vào một ngày sau ngày mua. Tìm lợi nhuận lớn nhất; trả về 0 nếu mọi giao dịch đều không có lãi.

**Giới hạn chính:** 1 ≤ n ≤ 10⁵; 0 ≤ prices[i] ≤ 10⁴.

**Ví dụ tự đặt:**

```text
Tham số: {"prices": [8, 2, 5, 1, 7]}
Kết quả: 6
```

**Điểm phân biệt:** Bài 20 cũ cộng lợi nhuận một đoạn ngày; bài này tối ưu chênh lệch giá giữa hai ngày theo thứ tự thời gian.

<a id="bai-26"></a>

### 26. Số xuất hiện đúng một lần

**Nguồn:** [LeetCode 136 — Single Number](https://leetcode.com/problems/single-number/)  
**Mức độ:** Dễ. **Kỹ thuật:** XOR.

**Đề bài:** Cho mảng không rỗng, trong đó đúng một số xuất hiện một lần, mọi số khác đều xuất hiện đúng hai lần. Tìm số duy nhất đó. Yêu cầu thời gian tuyến tính và chỉ dùng bộ nhớ phụ hằng số.

**Giới hạn chính:** 1 ≤ n ≤ 3 × 10⁴; giá trị trong ±3 × 10⁴.

**Ví dụ tự đặt:**

```text
Tham số: {"nums": [7, 3, 7, 5, 3]}
Kết quả: 5
```

<a id="bai-27"></a>

### 27. Rút gọn thành các khoảng liên tiếp

**Nguồn:** [LeetCode 228 — Summary Ranges](https://leetcode.com/problems/summary-ranges/)  
**Mức độ:** Dễ. **Kỹ thuật:** Duyệt mảng, gom nhóm.

**Đề bài:** Cho mảng số nguyên tăng nghiêm ngặt `nums`. Gom các số nguyên liên tiếp thành ít khoảng nhất để bao phủ đúng các số có trong mảng. Khoảng từ a đến b ghi thành chuỗi `a->b`; khoảng chỉ có một số ghi thành chuỗi của số đó. Trả về các khoảng theo thứ tự tăng.

**Giới hạn chính:** 0 ≤ n ≤ 20; giá trị là số nguyên có dấu 32 bit.

**Ví dụ tự đặt:**

```text
Tham số: {"nums": [1, 2, 3, 6, 8, 9]}
Kết quả: ["1->3", "6", "8->9"]
```

<a id="bai-28"></a>

### 28. Tích mọi phần tử trừ chính nó

**Nguồn:** [LeetCode 238 — Product of Array Except Self](https://leetcode.com/problems/product-of-array-except-self/)  
**Mức độ:** Trung bình. **Kỹ thuật:** Tích tiền tố và hậu tố.

**Đề bài:** Cho mảng `nums`. Tạo mảng `answer` sao cho `answer[i]` bằng tích tất cả phần tử của `nums` ngoại trừ phần tử tại vị trí i. Phải xử lý đúng khi có số 0. Yêu cầu O(n) thời gian và không dùng phép chia.

**Giới hạn chính:** 2 ≤ n ≤ 10⁵; −30 ≤ nums[i] ≤ 30; các tích tiền tố, hậu tố và kết quả nằm trong số nguyên có dấu 32 bit.

**Ví dụ tự đặt:**

```text
Tham số: {"nums": [2, 3, 4]}
Kết quả: [12, 8, 6]
```

<a id="bai-29"></a>

### 29. Tìm số bị thiếu trong đoạn 0 đến n

**Nguồn:** [LeetCode 268 — Missing Number](https://leetcode.com/problems/missing-number/)  
**Mức độ:** Dễ. **Kỹ thuật:** Tổng số học hoặc XOR.

**Đề bài:** Cho mảng `nums` chứa n số nguyên phân biệt thuộc đoạn từ 0 đến n. Có đúng một số trong đoạn này không xuất hiện. Trả về số bị thiếu.

**Giới hạn chính:** 1 ≤ n ≤ 10⁴. Mở rộng: O(n) thời gian và O(1) bộ nhớ phụ.

**Ví dụ tự đặt:**

```text
Tham số: {"nums": [0, 4, 1, 2]}
Kết quả: 3
```

<a id="bai-30"></a>

### 30. Dồn các số 0 về cuối

**Nguồn:** [LeetCode 283 — Move Zeroes](https://leetcode.com/problems/move-zeroes/)  
**Mức độ:** Dễ. **Kỹ thuật:** Hai con trỏ, sửa tại chỗ.

**Đề bài:** Cho mảng số nguyên `nums`. Chuyển tất cả số 0 về cuối, giữ nguyên thứ tự tương đối của các phần tử khác 0. Phải sửa trực tiếp mảng, không tạo một bản sao của mảng.

**Giới hạn chính:** 1 ≤ n ≤ 10⁴; giá trị là số nguyên có dấu 32 bit.

**Ví dụ tự đặt:**

```text
Tham số: {"nums": [0, 5, 0, 2, 7]}
Mảng sau khi sửa: [5, 2, 7, 0, 0]
```

<a id="bai-31"></a>

### 31. Liệt kê các số không xuất hiện

**Nguồn:** [LeetCode 448 — Find All Numbers Disappeared in an Array](https://leetcode.com/problems/find-all-numbers-disappeared-in-an-array/)  
**Mức độ:** Dễ. **Kỹ thuật:** Đánh dấu theo chỉ số.

**Đề bài:** Cho mảng `nums` dài n, mỗi phần tử thuộc đoạn 1 đến n và có thể lặp lại. Trả về tất cả các số trong đoạn 1 đến n chưa xuất hiện trong mảng.

**Giới hạn chính:** 1 ≤ n ≤ 10⁵. Mở rộng: O(n) thời gian, không dùng bộ nhớ phụ ngoài mảng kết quả.

**Ví dụ tự đặt:**

```text
Tham số: {"nums": [2, 2, 4, 4]}
Kết quả: [1, 3]
```

**Điểm phân biệt:** Khác LC 268: dữ liệu được phép lặp và có thể thiếu nhiều số, miền giá trị bắt đầu từ 1.

<a id="bai-32"></a>

### 32. Dãy số 1 liên tiếp dài nhất

**Nguồn:** [LeetCode 485 — Max Consecutive Ones](https://leetcode.com/problems/max-consecutive-ones/)  
**Mức độ:** Dễ. **Kỹ thuật:** Đếm liên tiếp.

**Đề bài:** Cho mảng nhị phân `nums`, chỉ chứa 0 và 1. Tìm số lượng phần tử 1 lớn nhất nằm liên tiếp nhau. Nếu không có số 1, kết quả là 0.

**Giới hạn chính:** 1 ≤ n ≤ 10⁵.

**Ví dụ tự đặt:**

```text
Tham số: {"nums": [1, 0, 1, 1, 1, 0, 1]}
Kết quả: 3
```

**Điểm phân biệt:** Bài 17 cũ yêu cầu đoạn tăng nghiêm ngặt; bài này xét một đoạn gồm các giá trị 1 bằng nhau.

<a id="bai-33"></a>

### 33. Ghép cặp để tổng các giá trị nhỏ hơn lớn nhất

**Nguồn:** [LeetCode 561 — Array Partition](https://leetcode.com/problems/array-partition/)  
**Mức độ:** Dễ. **Kỹ thuật:** Sắp xếp, tham lam.

**Đề bài:** Cho mảng gồm 2n số nguyên. Chia toàn bộ phần tử thành n cặp, mỗi phần tử thuộc đúng một cặp. Với mỗi cặp lấy số nhỏ hơn. Tìm tổng lớn nhất có thể của n số được lấy.

**Giới hạn chính:** 1 ≤ n ≤ 10⁴; giá trị trong ±10⁴.

**Ví dụ tự đặt:**

```text
Tham số: {"nums": [1, 5, 2, 6]}
Kết quả: 6
```

<a id="bai-34"></a>

### 34. Trồng thêm hoa không kề nhau

**Nguồn:** [LeetCode 605 — Can Place Flowers](https://leetcode.com/problems/can-place-flowers/)  
**Mức độ:** Dễ. **Kỹ thuật:** Tham lam, kiểm tra lân cận.

**Đề bài:** Cho mảng `flowerbed` gồm 0 và 1: 0 là ô trống, 1 là ô đã trồng hoa. Ban đầu không có hai ô hoa kề nhau. Kiểm tra có thể trồng thêm n bông mà vẫn không có hai ô hoa kề nhau hay không.

**Giới hạn chính:** 1 ≤ độ dài flowerbed ≤ 2 × 10⁴; 0 ≤ n ≤ độ dài mảng.

**Ví dụ tự đặt:**

```text
Tham số: {"flowerbed": [0, 0, 1, 0, 0], "n": 2}
Kết quả: true
```

<a id="bai-35"></a>

### 35. Chỉ số cân bằng tổng hai phía

**Nguồn:** [LeetCode 724 — Find Pivot Index](https://leetcode.com/problems/find-pivot-index/)  
**Mức độ:** Dễ. **Kỹ thuật:** Tổng tiền tố.

**Đề bài:** Cho mảng số nguyên `nums`. Tìm chỉ số ngoài cùng bên trái sao cho tổng các phần tử nằm trước nó bằng tổng các phần tử nằm sau nó; không tính chính phần tử tại chỉ số đó. Tổng của phía rỗng bằng 0. Nếu không có, trả về `-1`.

**Giới hạn chính:** 1 ≤ n ≤ 10⁴; giá trị trong ±1000.

**Ví dụ tự đặt:**

```text
Tham số: {"nums": [2, 1, 3, 1, 2]}
Kết quả: 2
```

<a id="bai-36"></a>

### 36. Phần tử lớn nhất có gấp đôi mọi số khác không

**Nguồn:** [LeetCode 747 — Largest Number At Least Twice of Others](https://leetcode.com/problems/largest-number-at-least-twice-of-others/)  
**Mức độ:** Dễ. **Kỹ thuật:** Duyệt mảng, so sánh cực trị.

**Đề bài:** Cho mảng số nguyên không âm `nums`, bảo đảm giá trị lớn nhất xuất hiện duy nhất. Nếu giá trị lớn nhất ít nhất gấp hai lần từng phần tử còn lại, trả về chỉ số của nó. Nếu không, trả về `-1`.

**Giới hạn chính:** 2 ≤ n ≤ 50; 0 ≤ nums[i] ≤ 100.

**Ví dụ tự đặt:**

```text
Tham số: {"nums": [1, 8, 4, 0]}
Kết quả: 1
```

<a id="bai-37"></a>

### 37. Lật ngang và đảo màu ảnh nhị phân

**Nguồn:** [LeetCode 832 — Flipping an Image](https://leetcode.com/problems/flipping-an-image/)  
**Mức độ:** Dễ. **Kỹ thuật:** Ma trận, hai con trỏ.

**Đề bài:** Cho ma trận vuông nhị phân `image`. Trước hết lật ảnh theo chiều ngang, tức đảo thứ tự các phần tử của từng hàng. Sau đó đảo màu tất cả ô: 0 thành 1 và 1 thành 0. Trả về ma trận sau hai thao tác.

**Giới hạn chính:** Kích thước n × n, 1 ≤ n ≤ 20.

**Ví dụ tự đặt:**

```text
Tham số: {"image": [[1, 0], [0, 0]]}
Kết quả: [[1, 0], [1, 1]]
```

<a id="bai-38"></a>

### 38. Chuyển vị ma trận

**Nguồn:** [LeetCode 867 — Transpose Matrix](https://leetcode.com/problems/transpose-matrix/)  
**Mức độ:** Dễ. **Kỹ thuật:** Mảng hai chiều, chỉ số.

**Đề bài:** Cho ma trận số nguyên `matrix` có m hàng và n cột. Trả về ma trận chuyển vị có n hàng và m cột, trong đó phần tử ở hàng i, cột j của ma trận ban đầu chuyển sang hàng j, cột i.

**Giới hạn chính:** 1 ≤ m, n ≤ 1000; m × n ≤ 10⁵; giá trị trong ±10⁹.

**Ví dụ tự đặt:**

```text
Tham số: {"matrix": [[1, 2, 3], [4, 5, 6]]}
Kết quả: [[1, 4], [2, 5], [3, 6]]
```

<a id="bai-39"></a>

### 39. Bình phương mảng đã sắp xếp

**Nguồn:** [LeetCode 977 — Squares of a Sorted Array](https://leetcode.com/problems/squares-of-a-sorted-array/)  
**Mức độ:** Dễ. **Kỹ thuật:** Hai con trỏ.

**Đề bài:** Cho mảng số nguyên `nums` đã sắp xếp không giảm, có thể chứa số âm. Trả về mảng bình phương từng phần tử và vẫn sắp xếp không giảm. Mở rộng: tận dụng thứ tự đầu vào để đạt O(n) thời gian thay vì sắp xếp lại.

**Giới hạn chính:** 1 ≤ n ≤ 10⁴; giá trị trong ±10⁴.

**Ví dụ tự đặt:**

```text
Tham số: {"nums": [-5, -2, 0, 3]}
Kết quả: [0, 4, 9, 25]
```

<a id="bai-40"></a>

### 40. Nhân đôi số 0 trong mảng cố định

**Nguồn:** [LeetCode 1089 — Duplicate Zeros](https://leetcode.com/problems/duplicate-zeros/)  
**Mức độ:** Dễ. **Kỹ thuật:** Hai con trỏ, dịch phần tử.

**Đề bài:** Cho mảng `arr` có độ dài cố định. Với mỗi số 0 trong mảng ban đầu, chèn thêm một số 0 ngay sau nó và dịch các phần tử phía sau sang phải. Bỏ các phần tử bị đẩy vượt chiều dài ban đầu. Sửa trực tiếp mảng, không trả về một mảng dài hơn.

**Giới hạn chính:** 1 ≤ n ≤ 10⁴; 0 ≤ arr[i] ≤ 9.

**Ví dụ tự đặt:**

```text
Tham số: {"arr": [1, 0, 2, 0, 3]}
Mảng sau khi sửa: [1, 0, 0, 2, 0]
```

## C. Thuật toán cơ bản — 10 bài

<a id="bai-41"></a>

### 41. Tìm kiếm trong mảng tăng đã xoay

**Nguồn:** [LeetCode 33 — Search in Rotated Sorted Array](https://leetcode.com/problems/search-in-rotated-sorted-array/)  
**Mức độ:** Trung bình. **Kỹ thuật:** Tìm kiếm nhị phân biến thể.

**Đề bài:** Cho mảng có các phần tử phân biệt, ban đầu tăng dần nhưng có thể đã xoay vòng tại một vị trí chưa biết. Cho giá trị `target`. Trả về chỉ số của target trong mảng hiện tại hoặc `-1` nếu không có. Yêu cầu O(log n) thời gian.

**Giới hạn chính:** 1 ≤ n ≤ 5000; giá trị mảng và target trong ±10⁴.

**Ví dụ tự đặt:**

```text
Tham số: {"nums": [6, 8, 1, 3, 4], "target": 3}
Kết quả: 3
```

**Điểm phân biệt:** Khác bài xoay mảng 32 và ví dụ tìm kiếm nhị phân thường: không biết điểm xoay, vẫn phải tìm trong O(log n).

<a id="bai-42"></a>

### 42. Sinh mọi tập con

**Nguồn:** [LeetCode 78 — Subsets](https://leetcode.com/problems/subsets/)  
**Mức độ:** Trung bình. **Kỹ thuật:** Quay lui hoặc bitmask.

**Đề bài:** Cho mảng `nums` gồm các số nguyên phân biệt. Sinh mọi tập con có thể, gồm cả tập rỗng và tập chứa toàn bộ phần tử. Không được có tập con trùng nhau; thứ tự các tập con trong kết quả không bắt buộc.

**Giới hạn chính:** 1 ≤ n ≤ 10; −10 ≤ nums[i] ≤ 10.

**Ví dụ tự đặt:**

```text
Tham số: {"nums": [2, 5]}
Kết quả: [[], [2], [5], [2, 5]]
```

<a id="bai-43"></a>

### 43. Tìm vị trí cần chèn

**Nguồn:** [LeetCode 35 — Search Insert Position](https://leetcode.com/problems/search-insert-position/)  
**Mức độ:** Dễ. **Kỹ thuật:** Tìm kiếm nhị phân, cận dưới.

**Đề bài:** Cho mảng tăng dần gồm các số nguyên phân biệt và giá trị `target`. Nếu target đã có, trả về chỉ số của nó. Nếu chưa có, trả về vị trí chèn để mảng vẫn tăng dần. Vị trí chèn có thể bằng độ dài mảng. Yêu cầu O(log n) thời gian.

**Giới hạn chính:** 1 ≤ n ≤ 10⁴; giá trị mảng và target trong ±10⁴.

**Ví dụ tự đặt:**

```text
Tham số: {"nums": [1, 4, 8, 10], "target": 6}
Kết quả: 2
```

**Điểm phân biệt:** Ví dụ nhị phân cũ chỉ tìm phần tử có sẵn; bài này yêu cầu cả cận chèn khi không tìm thấy.

<a id="bai-44"></a>

### 44. Lũy thừa với số mũ nguyên

**Nguồn:** [LeetCode 50 — Pow(x, n)](https://leetcode.com/problems/powx-n/)  
**Mức độ:** Trung bình. **Kỹ thuật:** Chia để trị, lũy thừa nhanh.

**Đề bài:** Cho số thực x và số nguyên n. Tính x mũ n. Phải xử lý n bằng 0 và n âm; với n âm, kết quả là nghịch đảo của x mũ trị tuyệt đối n. Không có trường hợp x bằng 0 và n không dương.

**Giới hạn chính:** −100 < x < 100; −2³¹ ≤ n ≤ 2³¹−1; kết quả trong ±10⁴.

**Ví dụ tự đặt:**

```text
Tham số: {"x": 2.0, "n": -3}
Kết quả: 0.125
```

<a id="bai-45"></a>

### 45. Căn bậc hai lấy phần nguyên

**Nguồn:** [LeetCode 69 — Sqrt(x)](https://leetcode.com/problems/sqrtx/)  
**Mức độ:** Dễ. **Kỹ thuật:** Tìm kiếm nhị phân trên đáp án.

**Đề bài:** Cho số nguyên không âm x. Tìm số nguyên không âm lớn nhất r sao cho r² không vượt quá x. Không dùng hàm căn bậc hai hoặc cách tính căn thông qua phép lũy thừa số thực.

**Giới hạn chính:** 0 ≤ x ≤ 2³¹−1.

**Ví dụ tự đặt:**

```text
Tham số: {"x": 26}
Kết quả: 5
```

<a id="bai-46"></a>

### 46. Tô màu vùng liên thông

**Nguồn:** [LeetCode 733 — Flood Fill](https://leetcode.com/problems/flood-fill/)  
**Mức độ:** Dễ. **Kỹ thuật:** DFS hoặc BFS trên ma trận.

**Đề bài:** Cho ma trận màu `image`, ô bắt đầu `(sr, sc)` và màu mới `color`. Đổi màu ô bắt đầu và tất cả ô có cùng màu ban đầu với nó mà có thể đi tới qua các bước lên, xuống, trái, phải. Không nối theo đường chéo. Trả về ảnh sau khi tô.

**Giới hạn chính:** 1 ≤ số hàng, số cột ≤ 50; 0 ≤ màu ô và color < 2¹⁶; ô bắt đầu nằm trong ma trận.

**Ví dụ tự đặt:**

```text
Tham số: {"image": [[1, 1], [1, 0]], "sr": 0, "sc": 0, "color": 2}
Kết quả: [[2, 2], [2, 0]]
```

<a id="bai-47"></a>

### 47. Lấy tiền từ các ngôi nhà không kề nhau

**Nguồn:** [LeetCode 198 — House Robber](https://leetcode.com/problems/house-robber/)  
**Mức độ:** Trung bình. **Kỹ thuật:** Quy hoạch động một chiều.

**Đề bài:** Có một dãy nhà, `nums[i]` là số tiền trong nhà thứ i. Được chọn nhiều nhà nhưng không được chọn hai nhà kề nhau. Tìm tổng tiền lớn nhất có thể lấy từ các nhà được chọn.

**Giới hạn chính:** 1 ≤ n ≤ 100; 0 ≤ nums[i] ≤ 400.

**Ví dụ tự đặt:**

```text
Tham số: {"nums": [3, 2, 5, 10, 7]}
Kết quả: 15
```

**Điểm phân biệt:** Khác bài tổng đoạn lớn nhất: các vị trí được chọn không cần liền nhau và bị cấm kề nhau; cũng khác quy hoạch động đổi tiền/Fibonacci cũ.

<a id="bai-48"></a>

### 48. Tìm một phần tử đỉnh

**Nguồn:** [LeetCode 162 — Find Peak Element](https://leetcode.com/problems/find-peak-element/)  
**Mức độ:** Trung bình. **Kỹ thuật:** Tìm kiếm nhị phân theo độ dốc.

**Đề bài:** Cho mảng `nums` có hai phần tử kề nhau luôn khác nhau. Một đỉnh là phần tử lớn hơn nghiêm ngặt các hàng xóm của nó; coi phần tử ngoài hai đầu mảng là âm vô cùng. Trả về chỉ số của một đỉnh bất kỳ. Yêu cầu O(log n) thời gian.

**Giới hạn chính:** 1 ≤ n ≤ 1000; giá trị là số nguyên có dấu 32 bit.

**Ví dụ tự đặt:**

```text
Tham số: {"nums": [1, 4, 3]}
Kết quả: 1
```

<a id="bai-49"></a>

### 49. Phân phát bánh quy

**Nguồn:** [LeetCode 455 — Assign Cookies](https://leetcode.com/problems/assign-cookies/)  
**Mức độ:** Dễ. **Kỹ thuật:** Sắp xếp, tham lam, hai con trỏ.

**Đề bài:** Cho mảng `g` biểu diễn kích thước bánh tối thiểu mỗi trẻ cần và mảng `s` biểu diễn kích thước từng bánh quy. Mỗi trẻ nhận nhiều nhất một bánh, mỗi bánh cho nhiều nhất một trẻ. Một trẻ hài lòng nếu bánh nhận được có kích thước ít nhất bằng nhu cầu. Tìm số trẻ hài lòng lớn nhất.

**Giới hạn chính:** 1 ≤ số trẻ ≤ 3 × 10⁴; 0 ≤ số bánh ≤ 3 × 10⁴; kích thước từ 1 đến 2³¹−1.

**Ví dụ tự đặt:**

```text
Tham số: {"g": [1, 3, 4], "s": [1, 2, 4]}
Kết quả: 2
```

**Điểm phân biệt:** Các bài chia bánh/kẹo cũ chia theo công thức; bài này ghép từng bánh với nhu cầu từng trẻ để tối đa số trẻ nhận đủ.

<a id="bai-50"></a>

### 50. Chờ bao lâu để có ngày ấm hơn

**Nguồn:** [LeetCode 739 — Daily Temperatures](https://leetcode.com/problems/daily-temperatures/)  
**Mức độ:** Trung bình. **Kỹ thuật:** Ngăn xếp đơn điệu.

**Đề bài:** Cho mảng `temperatures` là nhiệt độ theo từng ngày. Với mỗi ngày i, trả về số ngày phải chờ tới ngày đầu tiên sau đó có nhiệt độ cao hơn nghiêm ngặt. Nếu không có ngày như vậy, kết quả tại i là 0.

**Giới hạn chính:** 1 ≤ n ≤ 10⁵; 30 ≤ temperatures[i] ≤ 100.

**Ví dụ tự đặt:**

```text
Tham số: {"temperatures": [30, 35, 32, 40]}
Kết quả: [1, 2, 1, 0]
```

## Ghi chú đối chiếu và cách sử dụng

- Đã loại các đề tương đương với bài cũ: UCLN, BCNN, nguyên tố, đối xứng thông thường, Fibonacci, tổng đoạn lớn nhất, tổng cố định k phần tử, đếm đoạn tổng K, đổi tiền, giao hai dãy, loại trùng và xoay mảng.
- Không đưa lại bài tìm kiếm nhị phân trên mảng thường hoặc chỉ yêu cầu sắp xếp dãy. Nhóm thuật toán dùng cận chèn, mảng đã xoay, tìm đỉnh, tìm căn nguyên, quay lui, DFS/BFS, tham lam và ngăn xếp đơn điệu.
- Các mục có chủ đề gần bài cũ đã có phần **Điểm phân biệt** ngay dưới ví dụ. Dùng chung kỹ thuật như đếm tần suất hoặc hai con trỏ không có nghĩa là trùng bài toán.
- Tổng cộng: **42 bài Dễ**, **8 bài Trung bình**. Có thể dạy nhóm A và B trước, rồi chuyển sang nhóm C.
- Khi chuyển sang bài console, nên quy định riêng cách nhập chuỗi rỗng, mảng rỗng, ma trận, kết quả boolean và các kết quả không duy nhất; không tự suy ra định dạng nhập từ JSON ví dụ.
- Đây là tài liệu đề xuất; chưa thêm các bài vào website và chưa kèm lời giải.
