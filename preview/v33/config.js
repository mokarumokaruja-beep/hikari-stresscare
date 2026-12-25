// =====================================================================
// Hikari - config.js  (ไฟล์ตั้งค่า แก้ได้ที่ไฟล์นี้ไฟล์เดียว ใช้ทั้งเว็บและเกม)
// แก้เฉพาะข้อความระหว่างเครื่องหมาย "" เท่านั้น
// =====================================================================

// ลิงก์แบบสอบถาม (Google Form) ถ้าเว้นว่าง ส่วน "ลองใช้แล้วเป็นอย่างไรบ้าง?" จะถูกซ่อน
const SURVEY_URL = "https://forms.gle/7NdDp2vfEaroHQ6d6";

// รหัส Google OAuth Client ID สำหรับปุ่ม "Sign in with Google" (วิธีทำ README ข้อ 12)
// ถ้าเว้นว่าง ปุ่ม Google จะถูกซ่อน และใช้ชื่อผู้ใช้/รหัสผ่านตามเดิม
const GOOGLE_CLIENT_ID = "";

// รับชำระเงินด้วย PromptPay (README ข้อ 15)
// PROMPTPAY_ID = เบอร์มือถือ 10 หลัก หรือเลขผู้เสียภาษี 13 หลักที่ผูก PromptPay (แนะนำบัญชีบริษัท)
// ถ้าเว้นว่าง ปุ่มซื้อด้วยเงินจะขึ้นว่า "เร็ว ๆ นี้" และยังไม่รับชำระ
const PROMPTPAY_ID = "";
const PROMPTPAY_NAME = "[ชื่อบัญชีผู้รับเงิน]";   // ชื่อที่ผู้ใช้จะเห็นในแอปธนาคาร
const SLIP_URL = "";                            // ลิงก์ส่งสลิป เช่น Google Form หรือ LINE Official Account

// รหัสลับสำหรับสร้าง "รหัสรับของ" หลังทีมงานตรวจสลิปแล้ว (ใช้คู่กับหน้า staff.html)
// เปลี่ยนเป็นคำของคุณเอง ภาษาอังกฤษหรือตัวเลข 8 ตัวขึ้นไป
// หมายเหตุ: เว็บนี้ไม่มีเซิร์ฟเวอร์ คนที่เปิดดูโค้ดจะเห็นคำนี้ได้ จึงเหมาะกับช่วงทดลองขายเท่านั้น
const STAFF_KEY = "hikari-change-me";

// ช่องทางติดต่อ Hikari (แสดงในส่วนท้ายและส่วนความเป็นส่วนตัว)
// ใส่ลิงก์ LINE Official Account เช่น "https://lin.ee/xxxx" หรืออีเมล เช่น "mailto:hello@example.com"
// ถ้าเว้นว่าง ลิงก์ "ติดต่อเรา" จะถูกซ่อน
const CONTACT_URL = "https://line.me/R/ti/p/@833aevlx";   // LINE OA: Hikari StressCare (@833aevlx)

// อีเมลติดต่อ (แสดงคู่กับลิงก์ LINE) ถ้าเว้นว่างจะซ่อน
const CONTACT_EMAIL = "mokaru.entertainment.admin@gmail.com";

// ที่อยู่เว็บไซต์จริง (ใช้กับรูปตัวอย่างเวลาแชร์ลิงก์ใน LINE / Facebook)
// ถ้าย้ายเว็บไปที่อื่น ให้แก้ทั้งที่นี่และ og:url / og:image ในส่วน <head> ของ index.html
const SITE_URL = "https://mokarumokaruja-beep.github.io/hikari-stresscare/";

// สายด่วนช่วยเหลือ (ใช้ทั้งเว็บและเกม: ปุ่มโทรที่สร้างด้วย JavaScript และการ์ดช่วยเหลือ อ่านเบอร์จากที่นี่)
// HOTLINES_CHECKED = "2026-11-06"  ← วันที่ทีมตรวจเบอร์ล่าสุด: ต้องโทรทดสอบ/ตรวจกับเว็บหน่วยงานใหม่ทุก 3 เดือน แล้วแก้วันที่นี้
// mental = สายด่วนสุขภาพจิต กรมสุขภาพจิต 24 ชม. · emergency = เจ็บป่วยฉุกเฉิน สพฉ. · samaritans = สะมาริตันส์แห่งประเทศไทย
// child = สายเด็ก 1387 (มูลนิธิสายเด็ก) ใช้ในเกม
// ถ้าเปลี่ยนเบอร์ ให้แก้ข้อความในไฟล์ภาษาที่มีเบอร์อยู่ด้วย (ข้อความคงที่ใน index.html / lang/*.js / game-data.js ยังเขียนเบอร์ไว้ตรง ๆ)
// สายด่วนอื่นไม่ได้อยู่ที่นี่: 1600 / 1413 / 1165 (content.js SUBSTANCE_HOTLINE และ game-data.js SUBSTANCE_CALLS), 1213 (content.js BOT_HOTLINE)
const HOTLINES_CHECKED = "2026-11-07";
// v29: social = 1300 ศูนย์ช่วยเหลือสังคม พม. (ความรุนแรง/ถูกทำร้าย ฟรี 24 ชม.) · police = 191 เหตุด่วนเหตุร้าย
const HOTLINES = { mental: "1323", emergency: "1669", samaritans: "02-113-6789", child: "1387", social: "1300", police: "191" };

// v28 คุยกับน้อง: ค่าเริ่มต้นตอบในเครื่องเท่านั้น (ไม่มีเซิร์ฟเวอร์ ไม่ส่งข้อความไปไหน)
// ถ้าจะต่อ AI ในอนาคต ให้ดู docs/AI-CHAT.md ก่อน (ต้องผ่านเช็กลิสต์ความปลอดภัย + PDPA) แล้วเปิดบรรทัดนี้ด้วยที่อยู่ Worker ของคุณ (https เท่านั้น)
// const CHAT_ENDPOINT = "https://hikari-chat.<your-subdomain>.workers.dev/chat";

// v31 kb2: ช่วงทดลอง (trial) เปิดการเก็บ "คำถามที่น้องยังตอบไม่ได้" ไว้ในเครื่องเป็นค่าเริ่มต้น (localStorage hikariChatMisses, ไม่ส่งไปไหนเอง)
// ผู้ใช้ปิดเองได้ในแชต · หลังจบช่วงทดลอง เปลี่ยนเป็น false (ค่าเริ่มต้น = ปิด ผู้ใช้ต้องเปิดเอง) · ดู docs/CHAT-KB.md หัวข้อ 8
const CHAT_MISS_DEFAULT = true;

// v31 map: แผนที่โลก "osm" = OpenStreetMap ผ่าน OpenFreeMap (ฟรี ไม่ต้องใช้คีย์) · "google" ยังเป็นแค่โครง (ดู docs/MAPS.md ก่อนเปลี่ยน)
const MAP_PROVIDER = "osm";
const GOOGLE_MAPS_KEY = "";   // v31 map: เว้นว่างไว้ ใช้เฉพาะเมื่อเปลี่ยนเป็น Google ตาม docs/MAPS.md (จำกัดคีย์ตามโดเมน GitHub Pages)
