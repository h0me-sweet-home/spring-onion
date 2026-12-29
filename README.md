# ร้านต้นหอม · Spring Onion

โปรเจกต์เกมพิมพ์ตามบิลภาษาไทยและพื้นที่เขียนบิลส่วนตัว ตอนนี้มีหน้าบิลสมมติสำหรับทดสอบการแสดงผลและแจ้งแก้ UI ยังไม่มีระบบรับออเดอร์หรือบันทึกข้อความ

## รันในเครื่อง

ใช้ Node.js 24 LTS และ npm

```sh
npm ci
npm run dev
```

เปิด URL ที่ Vite แสดง หรือเติม `?qa` เช่น `http://localhost:5173/?qa` เพื่อแสดงขนาดหน้าจอและลิงก์แจ้งแก้ UI

- `npm run check` รัน Vitest, ตรวจ TypeScript และ build ไฟล์เว็บลง `dist/`
- `npm run preview` เปิดเว็บจากผล build ในเครื่อง

## แจ้งแก้จากภาพ

1. เปิดหน้าที่ต้องการตรวจด้วย `?qa` ถ้า URL มี query อยู่แล้วให้เติม `&qa`
2. จับภาพเฉพาะบริเวณที่ต้องการ วงจุดที่ต้องแก้ได้ ใช้ข้อมูลสมมติและปิดทับข้อมูลส่วนตัว **ก่อน** อัปโหลด เพราะ Issue และภาพแนบใน repo นี้เป็นสาธารณะ ไม่ว่าบอร์ดจะเป็น Public หรือ Private
3. กด **แจ้งแก้ UI บน GitHub** แล้ววางภาพในช่องแรกด้วย `⌘V` หรือ `Ctrl+V` ระบุผลที่อยากเห็นก่อนกดส่ง ขนาดหน้าจอจะถูกกรอกไว้ให้ ไม่มีการจับภาพหรือส่งบิลอัตโนมัติ
4. แยก Issue เมื่อแต่ละจุดตรวจรับได้อิสระ ถ้าเป็นการตรวจซ้ำในงานเดิม ให้ตอบใน Issue หรือ PR เดิม

[เปิดฟอร์มแจ้งแก้ UI](https://github.com/h0me-sweet-home/spring-onion/issues/new?template=visual-feedback.yml) ได้โดยตรงจาก GitHub ตัวอย่างชื่อ Issue: `[UI] ให้ตราประทับอยู่ข้างชื่อร้านบนหน้าจอกว้าง 390 px`

## ตั้งค่า GitHub Projects ครั้งแรก

- สร้าง Board เชื่อมกับ repo `spring-onion` ใช้สถานะ `Backlog → In progress → Review → Done`
- ใน **Workflows → Auto-add to project** เลือก repo นี้แล้วกรอง `is:issue is:open` ตั้ง **Item added to project** ให้เริ่มที่ `Backlog` และ **Item closed** ให้เป็น `Done` หากมี Issue เก่าให้เพิ่มเข้าบอร์ดเอง
- เมื่อเริ่มแก้ให้ย้ายเป็น `In progress` แล้วเปิด PR ไปยัง `master` ระบุ `Closes #123` ในคำอธิบายโดยใช้เลข Issue จริง ย้ายไป `Review` เพื่อตรวจ Cloudflare Preview เมื่อ merge เข้า `master` แล้ว GitHub จะปิด Issue ที่เชื่อมไว้

## ตั้งค่า Cloudflare Workers Builds ครั้งแรก

เชื่อม repo ใน Cloudflare ตั้งชื่อ Worker เป็น `spring-onion` ให้ตรงกับ `wrangler.jsonc` แล้วเลือก `master` เป็น production branch และ default branch ของ GitHub

- Build command: `npm run check`
- Deploy command: `npx wrangler deploy`
- เปิด Preview builds สำหรับ branch อื่นเพื่อตรวจงานก่อน merge

อัปโหลดเฉพาะไฟล์ใน `dist/` ไม่ใช้รากของ repo เป็นโฟลเดอร์เผยแพร่ ทดสอบด้วย `npx wrangler deploy --dry-run` หลัง build ได้โดยไม่ต้อง deploy จริง
