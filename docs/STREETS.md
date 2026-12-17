# Thailand first · street walks and player greetings

## ส่งต่อให้ Claude Code

ให้ใช้ประเทศไทยเป็นต้นแบบ ผู้เล่นต้องพาตัวละครเดิมออกสำรวจตามแนวถนน เลือกทางแยก หมุนดูรอบตัว และเห็นตัวเองขยับบนแผนที่พร้อมกัน ยึดคลิปเป็นตัวอย่างการควบคุม ใช้หมุดหยดน้ำแยกสีและไอคอน ทดสอบหมู่บ้าน ตำบล อำเภอ จังหวัด รวมถึงกรุงเทพฯ และพื้นที่ชนบท ห้ามใช้ภาพ Google หรือ GPS จริง ห้ามสร้างผู้เล่นปลอม ให้ผู้เล่นจริงเข้าร่วมด้วยความสมัครใจและทักทายกันได้

1. ขยายข้อมูลไทยก่อน ตรวจชื่อและพิกัดตามแหล่งที่มีสิทธิ์ใช้ จัดทำรายงานแยกจังหวัดว่าแต่ละระดับมีข้อมูลกี่แห่ง ขาดที่ใด จัดการชื่อซ้ำ จุดศูนย์กลางซ้ำ และกรณีไม่มีถนนใกล้หมุด เก็บหลักฐานที่มาและวันที่ตรวจ ห้ามสรุปว่าครบจากจำนวนหมุดที่แสดง ทดสอบเส้นทางจริงหลายช่วงที่บ้านกลาง ปทุมธานีและวัดอรุณ
2. พัฒนามุมมองถนนเป็นฉากศิลป์ต้นฉบับตามสถานที่จริง เพิ่มตัวละครมีกระดูก ทดสอบเท้าสัมผัสพื้น การหันตัวและเดินต่อข้ามขอบไทล์บนมือถือ รักษาภาพตัวละครเดิมและทางเลือกเดินอิสระ
3. ก่อนเปิดพบผู้เล่นบนระบบจริง ให้เพิ่มการยืนยันตัวผู้เล่น การบล็อก รายงานและป้องกันการรบกวน ตรวจความเป็นส่วนตัวและความปลอดภัยของเด็ก ทดสอบสองอุปกรณ์บนคนละเครือข่าย รวมกรณีออกจากกลุ่ม เปลี่ยนสถานที่ และเน็ตหลุด ห้ามส่งข้อมูลสุขภาพหรือพิกัดอุปกรณ์
4. หลังตรวจรับไทยแล้ว ใช้โครงเดิมทีละประเทศ เน้นสถานที่สำคัญและแหล่งประวัติศาสตร์ ไม่จำเป็นต้องเก็บทุกหมู่บ้านต่างประเทศ คงกฎเดิมด้านสุขภาวะ ความปลอดภัย ตั๋วและรางวัล ทดสอบตาม CODEX-HANDOFF §6 และเปิด PR รอตรวจ ห้าม merge เอง

## Current scope

- Open the map, search Wat Arun, select Street walk. Swipe the upper view or turn with left/right, step with up/down, hold to repeat, choose a direction at junctions. Tap the lower map to relocate, use its pin list for crowded places, or press Home to reset. The original free walk still works if the map service is down.
- MapLibre GL JS 5.24.2 (existing pinned SRI) renders both views from OpenFreeMap / OpenMapTiles / OpenStreetMap. The upper view is a pitched vector map with extrusions where available. The pet is a sprite. No panoramas, photogrammetry, skeletal animation or navigation guarantee. Virtual paths use nearby line segments and can stop or jump at gaps, bridges, overlapping levels or intersections. A tap can place the camera off-network. Networks may be slow on low-memory devices.
- Existing 121 Thai and 180 international attraction rows. Country catalogue and region search are unchanged. Thai administrative pins use zoom 7–8 provinces, 9–10 districts, 11+ subdistricts. geo/th/bounds.json is a coarse load index derived from the min/max longitudes and latitudes of all district and subdistrict centers per existing province file (kongvut, MIT). Recompute it after source updates. Centers can coincide. Dense pins are culled by screen distance. At 11+ named village/hamlet points in Thai mode and selected POI types come from loaded vector tiles, including near borders. These are dynamic and incomplete. No nationwide village register, border validation or full POI audit. Foreign mode skips the village layer.
- Offline static hosting still requires access to the map provider for streets. No device location, new save keys, arrivals or rewards. The provider receives requests for tiles at the viewed game location. The optional relay sees IP addresses at transport level and ephemeral game coordinates, avatar class, a random session ID and waves. No message history, names, GPS, contact details or player profiles. Never log WebSocket payloads. No human NPCs.

## Optional local multiplayer pilot

The client uses the native WebSocket API. No production endpoint is configured. For local integration run these from the repository root in separate terminals with Python 3.11+.

```sh
python3 -m http.server 8940
python3 -m pip install -r server/requirements.txt
GAME_ORIGIN=http://localhost:8940 python3 server/meet.py
```

The isolated Python relay uses websockets 16.0 (BSD-3-Clause). Set window.HIKARI_MEET_URL to ws://127.0.0.1:8765 before opening street mode on localhost. Opt in on each client. Leave with the same button or exit the scene. The relay limits the pilot to 100 connections, returns at most 20 nearby peers and supports a fixed wave. It is anonymous, unverified and single-process. Keep it local until access controls, abuse protection, operational review and a trusted TLS host are ready. GitHub Pages serves the static client only. Deploy separately behind WSS with GAME_ORIGIN matching the exact allowed site origin. Never put credentials in the client.

## Verification

Run section 6, then BASE=http://localhost:8940/ node tests/explore-test.js and BASE=http://localhost:8940/ node tests/street-test.js. The latter uses the local no-road style by default. For integration set STREET_TILE to a temporary decompressed OpenFreeMap planet tile 14/12765/7560.pbf covering Wat Arun, and MEET_TEST=1 with the relay above. This uses real linework and a minimal test style, no production key. Do not commit the tile. Check the public style and mobile GPU separately before release.
