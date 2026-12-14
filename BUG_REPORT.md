# HW04 — Bug Report (EShop SUT Defects Discovered via Automation)

- **Student:** Nguyễn Lê Quang Kan (`23120279`)
- **SUT:** EShop (`https://github.com/ttbhanh/eshop-sut`)
- **Features Tested:** FR-01 (Account Registration), FR-09 (Discount Coupons), FR-14 (Category Management CRUD)
- **Total Unique Bugs Discovered:** **10** (all verified consistently across Chromium, Firefox, and WebKit)

> **Note for GitHub Issues:** Each bug below includes a ready-to-attach screenshot captured automatically during Chromium execution in `bug-screenshots/`.

---

## Summary Table

| Bug ID | Feature | Severity | Title | GitHub Issue | Screenshot Evidence |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **BUG-01** | FR-01 | Critical | Password validation regex requires whitespace (`\s`) instead of special characters (`@$!%*?&`), rejecting valid strong passwords | [#1](https://github.com/chubedan4605/HW_04_Automaion_Testing/issues/1) | `bug-screenshots/TC_FR01_01.png` |
| **BUG-02** | FR-01 | High | Registration form is missing the mandatory "Xác nhận mật khẩu" (Confirm Password) field | [#2](https://github.com/chubedan4605/HW_04_Automaion_Testing/issues/2) | `bug-screenshots/TC_FR01_13.png` |
| **BUG-03** | FR-01 | High | Email input uses `type="text"` instead of `type="email"` and accepts invalid email formats without `@` | [#3](https://github.com/chubedan4605/HW_04_Automaion_Testing/issues/3) | `bug-screenshots/TC_FR01_11.png` |
| **BUG-04** | FR-01 | High | System allows registering duplicate accounts with an already-existing email (`test@eshop.com`) | [#4](https://github.com/chubedan4605/HW_04_Automaion_Testing/issues/4) | `bug-screenshots/TC_FR01_12.png` |
| **BUG-05** | FR-01 | Low | Registration submit button uses red danger styling (`bg-red-500`) instead of positive blue (`bg-blue-*`) per FR-21 | [#5](https://github.com/chubedan4605/HW_04_Automaion_Testing/issues/5) | `bug-screenshots/TC_FR01_14.png` |
| **BUG-06** | FR-09 | Critical | Percent coupon formula computes `total * (1 - discount_value)` instead of `total * discount_value / 100`, causing massive negative discounts | [#6](https://github.com/chubedan4605/HW_04_Automaion_Testing/issues/6) | `bug-screenshots/TC_FR09_07.png` |
| **BUG-07** | FR-09 | High | Minimum order threshold check uses strict `>` instead of `>=`, rejecting valid coupons at exact boundary (`300,000 ₫`, `500,000 ₫`) | [#7](https://github.com/chubedan4605/HW_04_Automaion_Testing/issues/7) | `bug-screenshots/TC_FR09_03.png` |
| **BUG-08** | FR-09 | High | `POST /api/apply-coupon` lacks JWT authentication check (violates C4), allowing unauthenticated guests to apply coupons | [#8](https://github.com/chubedan4605/HW_04_Automaion_Testing/issues/8) | `bug-screenshots/TC_FR09_12.png` |
| **BUG-10** | FR-14 | Medium | Admin Category CRUD accepts empty (`""`) and whitespace-only (`"   "`) category names without validation | [#9](https://github.com/chubedan4605/HW_04_Automaion_Testing/issues/9) | `bug-screenshots/TC_FR14_11.png` |
| **BUG-11** | FR-14 | Critical | Category write endpoints (`POST/PUT/DELETE /api/categories`) fail to verify `role === 'admin'`, allowing normal users to create/delete categories | [#10](https://github.com/chubedan4605/HW_04_Automaion_Testing/issues/10) | `bug-screenshots/TC_FR14_13.png` |

---

## Detailed Bug Descriptions

### BUG-01 — Flawed Strong Password Regex Rejects Valid Special Characters
- **Feature / SRS Reference:** FR-01 (Account Registration)
- **Severity:** Critical
- **Steps to Reproduce:**
  1. Navigate to `http://localhost:5173/register`.
  2. Enter Full Name `Nguyen Van A`, valid unique Email, and Password `Abcd123!` (8 chars, uppercase, lowercase, digit, special char `!`).
  3. Click **Đăng Ký**.
- **Expected Result (SRS):** Account is created and user is redirected to `/login`.
- **Actual Result:** Red error banner displays `"Mật khẩu quá yếu! Phải dài tối thiểu 8 ký tự, gồm chữ hoa, chữ thường, số và KÝ TỰ ĐẶC BIỆT."` and user stays on `/register`.
- **Root Cause:** `frontend-web/src/pages/Register.jsx` line 15 uses `/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*\s)[A-Za-z\d\s]{8,}$/`, which requires whitespace (`\s`) and disallows special symbols (`@$!%*?&`).
- **Evidence:** `bug-screenshots/TC_FR01_01.png`, `bug-screenshots/TC_FR01_02.png`

### BUG-02 — Missing Confirm Password Field on Registration Form
- **Feature / SRS Reference:** FR-01
- **Severity:** High
- **Steps to Reproduce:** Open `http://localhost:5173/register` and inspect the form fields.
- **Expected Result (SRS):** Form must include a **Xác nhận mật khẩu** (Confirm Password) input and reject submission if passwords do not match.
- **Actual Result:** Only 3 inputs exist (`Họ Tên`, `Email`, `Mật khẩu`); Confirm Password is absent.
- **Root Cause:** `frontend-web/src/pages/Register.jsx` omits the confirm password state and input.
- **Evidence:** `bug-screenshots/TC_FR01_13.png`

### BUG-03 — Email Field Uses `type="text"` and Accepts Malformed Emails
- **Feature / SRS Reference:** FR-01, FR-22
- **Severity:** High
- **Steps to Reproduce:**
  1. Open `http://localhost:5173/register`.
  2. Enter Email `invalid-email-no-domain` and Password `Abcd123 ` (matching SUT's space regex).
  3. Click **Đăng Ký**.
- **Expected Result (SRS):** Email input uses `type="email"` and invalid emails without `user@domain.com` format are rejected.
- **Actual Result:** Input has `type="text"` and registration succeeds, redirecting to `/login`.
- **Root Cause:** `Register.jsx` line 48 uses `type="text"`, and `backend/server.js` `POST /api/register` performs no email regex validation.
- **Evidence:** `bug-screenshots/TC_FR01_11.png`, `bug-screenshots/TC_FR01_14.png`

### BUG-04 — Duplicate Email Registration Allowed
- **Feature / SRS Reference:** FR-01
- **Severity:** High
- **Steps to Reproduce:**
  1. Open `http://localhost:5173/register`.
  2. Enter already-registered email `test@eshop.com`, any name, and password `Abcd123 `.
  3. Click **Đăng Ký**.
- **Expected Result (SRS):** System rejects duplicate email with an error message.
- **Actual Result:** Backend inserts a duplicate row in `users` table and redirects to `/login`.
- **Root Cause:** `backend/database.js` defines `email TEXT` without `UNIQUE`, and `POST /api/register` does not check for existing email.
- **Evidence:** `bug-screenshots/TC_FR01_12.png`

### BUG-05 — Incorrect Submit Button Color on Registration Form
- **Feature / SRS Reference:** FR-21 (GUI Color Consistency)
- **Severity:** Low
- **Expected Result (SRS):** Positive action submit button ("Đăng Ký") uses blue styling (`bg-blue-*`).
- **Actual Result:** Button uses red danger styling (`bg-red-500 hover:bg-red-600`).
- **Root Cause:** `frontend-web/src/pages/Register.jsx` line 72.
- **Evidence:** `bug-screenshots/TC_FR01_14.png`

### BUG-06 — Broken Percentage Coupon Calculation Formula Produces Negative Discount
- **Feature / SRS Reference:** FR-09 (Discount Coupons — Formula)
- **Severity:** Critical
- **Steps to Reproduce:**
  1. Log in as `test@eshop.com` / `Test1234!` and navigate to `/checkout`.
  2. Set order total to `500000`, enter coupon `SAVE10` (10%), and click **Áp dụng**.
- **Expected Result (SRS):** `discount_amount = 500000 * 10 / 100 = 50,000 ₫`, `final_amount = 450,000 ₫`.
- **Actual Result:** API returns `discount_amount = -4,500,000 ₫` and `final_amount = 5,000,000 ₫` (10× price increase!).
- **Root Cause:** `backend/server.js` lines 399–401 & 419–421 compute `Math.floor(total_amount * (1 - coupon.discount_value))` instead of `Math.floor(total_amount * coupon.discount_value / 100)`.
- **Evidence:** `bug-screenshots/TC_FR09_07.png`

### BUG-07 — Off-by-One Boundary Condition (`>` instead of `>=`) on Minimum Order Amount
- **Feature / SRS Reference:** FR-09 (Condition C3)
- **Severity:** High
- **Steps to Reproduce:**
  1. Log in as `test@eshop.com`, open `/checkout`.
  2. Set order total to exact minimum boundary `500000` for `BIGBUY` (or `300000` for `SAVE10`), click **Áp dụng**.
- **Expected Result (SRS):** Condition C3 specifies `total_amount >= min_order_amount`, so coupon must be accepted.
- **Actual Result:** HTTP 400 error: `"Đơn hàng chưa đủ giá trị tối thiểu 500,000 ₫ để áp dụng mã này"`.
- **Root Cause:** `backend/server.js` line 379 checks `if (total_amount > coupon.min_order_amount)` instead of `>=`.
- **Evidence:** `bug-screenshots/TC_FR09_03.png`, `bug-screenshots/TC_FR09_08.png`

### BUG-08 — Unauthenticated Guest Users Can Apply Coupons
- **Feature / SRS Reference:** FR-09 (Condition C4)
- **Severity:** High
- **Steps to Reproduce:**
  1. Without logging in, navigate directly to `http://localhost:5173/checkout`.
  2. Set total to `600000`, enter `BIGBUY`, click **Áp dụng**.
- **Expected Result (SRS):** Condition C4 requires a valid JWT token; guest requests must be rejected (HTTP 401).
- **Actual Result:** HTTP 200 success — coupon is applied for unauthenticated guest (`user_id: null`).
- **Root Cause:** `POST /api/apply-coupon` in `backend/server.js` line 363 omits `authenticateToken` middleware.
- **Evidence:** `bug-screenshots/TC_FR09_12.png`

### BUG-10 — Empty and Whitespace-Only Category Names Are Accepted
- **Feature / SRS Reference:** FR-14 (Category CRUD)
- **Severity:** Medium
- **Steps to Reproduce:**
  1. Log in to Web Admin (`http://localhost:5174`) as `admin@eshop.com` / `Admin123!`.
  2. Open **Danh mục** tab, leave input empty (or enter `"   "`), and click **Thêm mới**.
- **Expected Result (SRS):** Category name is required and must not be blank; submission is rejected and row count stays unchanged.
- **Actual Result:** HTTP 200 OK — a blank row is inserted into the `categories` table.
- **Root Cause:** `frontend-admin/src/App.jsx` line 298 lacks `required` and `.trim()` validation; `POST /api/categories` in `backend/server.js` line 249 has no server-side non-empty check.
- **Evidence:** `bug-screenshots/TC_FR14_11.png`, `bug-screenshots/TC_FR14_12.png`

### BUG-11 — Missing Admin Role Authorization on Category Write APIs
- **Feature / SRS Reference:** FR-12, FR-14, SEC-03
- **Severity:** Critical
- **Steps to Reproduce:**
  1. Authenticate as a regular customer (`test@eshop.com` / `Test1234!`, `role: "user"`) to obtain a JWT token.
  2. Send `POST http://localhost:3000/api/categories` with header `Authorization: Bearer <user_token>` and body `{"name": "Unauthorized Category"}`.
- **Expected Result (SRS):** HTTP 403 Forbidden because `req.user.role !== 'admin'`.
- **Actual Result:** HTTP 200 OK — category is created by a non-admin user.
- **Root Cause:** `backend/server.js` lines 249, 257, 269 only apply `authenticateToken` without checking `req.user.role === 'admin'`.
- **Evidence:** `bug-screenshots/TC_FR14_13.png`
