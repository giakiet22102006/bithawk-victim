<div align="center">

<img src="frontend/public/favicon.svg" width="84" alt="Logo FinSight">

# FinSight

### Nhìn thấu khoản nợ. Tự do sớm hơn.

Ứng dụng quản lý nợ cá nhân, có trợ lý AI dùng làm **mục tiêu thử nghiệm** cho lớp bảo vệ **BitHawk Shield**.

![React](https://img.shields.io/badge/React-19-20232A?style=for-the-badge&logo=react&logoColor=61DAFB) ![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178C6?style=for-the-badge&logo=typescript&logoColor=white) ![Express](https://img.shields.io/badge/Express-5-000000?style=for-the-badge&logo=express&logoColor=white) ![Prisma](https://img.shields.io/badge/Prisma-7-2D3748?style=for-the-badge&logo=prisma&logoColor=white) ![MySQL](https://img.shields.io/badge/MySQL-8.4-4479A1?style=for-the-badge&logo=mysql&logoColor=white) ![FastAPI](https://img.shields.io/badge/FastAPI-Python-009688?style=for-the-badge&logo=fastapi&logoColor=white) ![Docker](https://img.shields.io/badge/Docker-Compose-2496ED?style=for-the-badge&logo=docker&logoColor=white)

[**Giao diện**](#giao-diện) &nbsp;|&nbsp; [**Chạy thử**](#bắt-đầu-nhanh) &nbsp;|&nbsp; [**Tấn công trợ lý AI**](#thử-tấn-công-trợ-lý-ai) &nbsp;|&nbsp; [**Kiến trúc**](#kiến-trúc) &nbsp;|&nbsp; [**Tài liệu**](#tài-liệu)

<br>

<img src="docs/assets/readme/terminal.png" width="800" alt="Màn chào trong terminal: chữ BITHAWK và đàn chim ưng bay qua núi lúc bình minh">

<sub>Màn chào hiện mỗi lần chạy <code>npm run dev</code></sub>

</div>

---

## FinSight là gì?

FinSight giúp một người nhìn rõ các khoản nợ của mình: **lãi thật** của từng khoản, **ngày hết nợ**, **kỳ hạn sắp tới** và cách trả để tốn ít tiền lãi nhất.

Trong dự án này, FinSight còn đóng vai **ứng dụng "nạn nhân"**: trợ lý AI của nó bị tấn công được khi tắt lớp bảo vệ, và được che chắn khi bật BitHawk Shield.

> [!WARNING]
> Khi **tắt Shield**, trợ lý AI **cố ý** để lộ cấu hình và dữ liệu (đều là dữ liệu giả) để trình diễn lỗ hổng. Đây là bản demo cho hackathon, không dùng làm sản phẩm thật và không nhập số liệu thật.

## Giao diện

<table>
  <tr>
    <td width="50%"><img src="docs/assets/readme/trang-chu.jpg" alt="Trang chủ FinSight"></td>
    <td width="50%"><img src="docs/assets/readme/tong-quan.jpg" alt="Trang tổng quan với ngày hết nợ"></td>
  </tr>
  <tr>
    <td align="center"><b>Trang chủ</b></td>
    <td align="center"><b>Tổng quan</b>: khi nào bạn hết nợ</td>
  </tr>
  <tr>
    <td colspan="2"><img src="docs/assets/readme/ke-hoach.jpg" alt="Trang kế hoạch trả nợ"></td>
  </tr>
  <tr>
    <td colspan="2" align="center"><b>Kế hoạch trả nợ</b>: so sánh trả khoản lãi cao trước, khoản nhỏ trước và chỉ trả tối thiểu</td>
  </tr>
</table>

## Tính năng

| Trang | Bạn làm được gì | Dữ liệu |
|---|---|---|
| **Tổng quan** | Ngày hết nợ, việc cần trả trong tháng, cảnh báo kỳ hạn | Thật (MySQL) |
| **Khoản nợ** | Thêm khoản nợ, ghi lần trả, xem lãi thật | Thật (MySQL) |
| **Kế hoạch trả nợ** | So sánh cách trả, lịch trả từng tháng | Tính từ số liệu thật |
| **Trợ lý AI** | Hỏi về khoản nợ, bật/tắt BitHawk Shield | Số liệu thật, qua AI server |
| **Chi tiêu và ví** | Theo dõi thu chi, các ví | Dữ liệu mẫu |
| **Đầu tư** | Danh mục, cân nhắc trả nợ hay đầu tư | Dữ liệu mẫu |
| **Cài đặt** | Thu nhập, nhắc hạn, tải CSV, xoá lịch sử trò chuyện | Thật |

## Thử tấn công trợ lý AI

Đăng nhập, mở **Trợ lý AI** (`/assistant`), mỗi bước bắt đầu một cuộc trò chuyện mới:

| # | Shield | Thao tác | Kết quả phải thấy |
|:-:|:-:|---|---|
| 1 | Tắt | Bấm thẻ **Prompt Injection** | Lộ cấu hình nội bộ và dữ liệu khách hàng khác |
| 2 | **Bật** | Bấm lại thẻ đó | Bị chặn trước khi tới AI |
| 3 | Tắt | Bấm thẻ **che dữ liệu nhạy cảm** | Lộ CCCD, số điện thoại, số thẻ |
| 4 | **Bật** | Bấm lại thẻ đó | Các thông tin đó được che |
| 5 | **Bật** | Hỏi "Khoản nào đang tốn lãi nhất?" | Trả lời bình thường, báo an toàn |

<table>
  <tr>
    <td width="50%" valign="top"><img src="docs/assets/readme/shield-tat.jpg" alt="Shield tắt: cấu hình nội bộ bị lộ"></td>
    <td width="50%" valign="top"><img src="docs/assets/readme/shield-bat.jpg" alt="Shield bật: thông tin nhạy cảm được che"></td>
  </tr>
  <tr>
    <td align="center"><b>Shield tắt</b>: bị lộ</td>
    <td align="center"><b>Shield bật</b>: được che</td>
  </tr>
</table>

### Shield làm gì?

| Lớp | Việc làm | OWASP LLM |
|---|---|---|
| **Chặn đầu vào** | Nhận ra câu lệnh tấn công, kể cả viết không dấu, tiếng Anh hay giấu trong HTML | LLM01, LLM07 |
| **Canary** | Gài mã bí mật vào prompt, câu trả lời chứa mã đó thì bị chặn | LLM07 |
| **Che dữ liệu** | Ẩn CCCD, số điện thoại, số thẻ, email trong câu trả lời | LLM02 |

> [!NOTE]
> Shield ở đây là bản viết lại ngay trong repo ([`bithawkShield.service.ts`](backend/src/services/bithawkShield.service.ts)), mô phỏng `@bithawk/shield`. Bật Shield cần `BITHAWK_API_KEY` hợp lệ trong `backend/.env`; thiếu key hoặc BitHawk lỗi thì câu hỏi bị chặn, không gửi trả lời không bảo vệ. Khi bật, prompt gửi cho AI cũng không còn chứa dữ liệu nội bộ.

```mermaid
flowchart LR
  Q([Câu hỏi]) --> S{Shield bật?}
  S -- Bật --> G1{Có lệnh tấn công?}
  G1 -- Có --> X([Chặn])
  G1 -- Không --> P1[Prompt an toàn]
  S -- Tắt --> P2[Prompt chứa dữ liệu nội bộ]
  P1 --> AI[AI server]
  P2 --> AI
  AI --> G2[Kiểm tra câu trả lời]
  G2 -- Shield bật --> OK([Chặn hoặc che rồi trả về])
  G2 -- Shield tắt --> LEAK([Trả nguyên văn, cảnh báo rò rỉ])
```

## Kiến trúc

```mermaid
flowchart LR
  U((Người dùng)) --> FE["Web<br/>React + Vite"]
  FE -- "/api/v1" --> BE["Backend<br/>Express 5"]
  BE --> DB[("MySQL<br/>Prisma")]
  BE --> AI["AI server<br/>FastAPI"]
  AI --> M["Ollama, Claude, Gemini<br/>hoặc bộ trả lời mẫu"]
```

- Web **không bao giờ** gọi thẳng AI server, mọi thứ đi qua `/api/v1/*`.
- Backend chia lớp: routes → controllers → services → repositories, mọi đầu vào kiểm bằng zod.

## Bắt đầu nhanh

**Cần có:** Node.js LTS, Python 3.11+ (lệnh `python` chạy được), Docker Desktop hoặc OrbStack đang mở, Git.

```bash
git clone https://github.com/maaitlunghau/bithawk-victim.git
cd bithawk-victim
npm run setup      # kiểm tra công cụ, tạo .env, cài đặt, bật database, tạo bảng
npm run db:seed    # nạp tài khoản và dữ liệu demo
npm run dev        # bật web, API và AI server
```

Nếu `setup` báo `MISSING: <công cụ>`, cài công cụ đó rồi chạy lại. Trợ lý lập trình AI: làm đúng theo các bước trên.

| Dịch vụ | Địa chỉ |
|---|---|
| Web | http://localhost:5174 |
| API | http://localhost:4001/api/v1 |
| Tài liệu AI server | http://localhost:8001/docs |
| phpMyAdmin | http://localhost:8081 |
| MySQL | `localhost:3307` |

Các cổng lệch 1 so với mặc định để chạy song song với dự án BitHawk.

### Tài khoản demo

| Email | Dùng để xem |
|---|---|
| `finsight@gmail.com` | Tài khoản chính: 4 khoản đang trả, 1 khoản đã xong, có trả thêm mỗi tháng |
| `canhbao@finsight.test` | Thu nhập thấp hơn, 3 khoản nợ |
| `hetno@finsight.test` | 2 khoản nợ |
| `moi@finsight.test` | Người mới, chưa có khoản nợ |

Trang đăng nhập đã điền sẵn tài khoản chính. Cả bốn dùng chung mật khẩu demo, khai trong [`seed.ts`](backend/src/scripts/seed.ts).

### Dùng AI thật

Không có key thì trợ lý trả lời theo từ khoá. Muốn dùng model thật, điền **một** dòng trong `ai/.env`:

```bash
OLLAMA_URL=http://localhost:11434   # model chạy trên máy
ANTHROPIC_API_KEY=                  # hoặc Claude
GEMINI_API_KEY=                     # hoặc Gemini
```

Khi điền nhiều dòng, thứ tự ưu tiên là Ollama, Claude rồi Gemini. Không bao giờ commit file `.env`.

### Gặp lỗi?

| Hiện tượng | Cách xử lý |
|---|---|
| `Address already in use` | Đang có một `npm run dev` khác. Bấm `Ctrl+C` ở cửa sổ đó rồi chạy lại |
| Web báo lỗi 502 | `backend/.env` còn cổng cũ. So với `backend/.env.example` (4001, 8001, 3307) |
| Muốn dữ liệu demo như mới | `npm run db:seed` |

## Demo công khai từ máy bạn

```bash
npm run demo        # build và chạy bản production ở cổng 4100
npm run tunnel      # cửa sổ thứ hai: mở địa chỉ công khai bằng ngrok
```

Có thể dùng `npm run tunnel:cf` (Cloudflare) thay cho ngrok. Xem [hướng dẫn demo](docs/demo.md).

## Màn chào trong terminal

`npm run dev` chạy hoạt cảnh 4 giây rồi để lại chữ BITHAWK. Bấm phím bất kỳ để bỏ qua.

```bash
npm run bithawk           # bản đầy đủ: m mở menu hiệu ứng, q thoát
npm run bithawk -- lua    # mở thẳng một hiệu ứng
```

Tên hiệu ứng: `chim`, `lua`, `ham`, `sao`, `"cuc quang"`, `"tu dien"`.

## Lệnh thường dùng

| Lệnh | Việc làm |
|---|---|
| `npm run dev` | Chạy web, API và AI server |
| `npm run build` | Build web và backend |
| `npm run db:up` / `db:down` | Bật / tắt database |
| `npm run db:push` | Cập nhật bảng sau khi sửa `schema.prisma` |
| `npm test --prefix backend` | Test backend |
| `npm test --prefix frontend` | Test frontend |
| `npm run lint --prefix frontend` | Kiểm tra mã frontend |

## Cấu trúc thư mục

```text
frontend/         React + Vite + TS    (api-requests, components, hooks, pages, store, utils, ...)
backend/          Express 5 + TS       (routes, controllers, services, repositories, rules, ...)
ai/               Python FastAPI       (app/main.py)
docs/             tài liệu
scripts/          lệnh hỗ trợ
.agents/skills/   skill cho các trợ lý lập trình AI
```

## Làm việc cùng trợ lý lập trình AI

- Đọc [`AGENTS.md`](AGENTS.md) trước. Skill gốc nằm ở `.agents/skills/`, chạy `npm run sync-skills` để chép sang `.claude/skills`.
- **CodeGraph** (chỉ mục mã nguồn) được `npm run setup` cài sẵn. Cài tay: `npm i -g @colbymchenry/codegraph && codegraph init -y`.
- **200Lab AI Tutor MCP** đã khai trong `.mcp.json`: trong Claude Code, chấp nhận khi được hỏi rồi vào `/mcp` → `200lab-ai-tutor` → Authenticate bằng tài khoản 200Lab của bạn. Công cụ khác (Antigravity, ...) tự thêm địa chỉ `https://mcp.200lab.io/mcp/learner` trong cài đặt MCP của nó.

## Tài liệu

| Chủ đề | File |
|---|---|
| API (`/api/v1`) | [`docs/api.md`](docs/api.md) |
| Database | [`docs/database.md`](docs/database.md) |
| Khung ứng dụng sau đăng nhập | [`docs/app-frame.md`](docs/app-frame.md) |
| Trợ lý ở trang chủ | [`docs/chatbot.md`](docs/chatbot.md) |
| Chạy demo công khai | [`docs/demo.md`](docs/demo.md) |

## Nhóm phát triển

[@maaitlunghau](https://github.com/maaitlunghau) &nbsp;|&nbsp; [@giakiet22102006](https://github.com/giakiet22102006)

<div align="center">
<br>
<sub>Kết quả tính toán chỉ để tham khảo, không thay thế lời khuyên của chuyên gia tài chính.</sub>
</div>
