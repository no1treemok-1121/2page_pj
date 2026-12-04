// 아이 얼굴 사진을 암호로 잠가서 face.enc 로 만드는 도구 (사진 원본과 암호는 저장소에 절대 넣지 말 것)
// 사용: node dollgame/tools/lock-face.mjs <얼굴사진.jpg> "<암호>" [출력파일=dollgame/face.enc]
// 형식: [0x02][salt16][iv12][암호문+태그]  — PBKDF2-SHA256 600,000번 → AES-256-GCM
import crypto from 'node:crypto';
import fs from 'node:fs';
const [, , img, pass, out = 'dollgame/face.enc'] = process.argv;
if (!img || !pass) { console.error('사용: node lock-face.mjs <사진> "<암호>" [출력]'); process.exit(1); }
const norm = s => s.normalize('NFC').trim().replace(/\s+/g, ' ').toLowerCase(); // index.html 의 norm 과 같아야 함
if ([...norm(pass)].length < 10) { console.error('암호가 너무 짧아요(10글자 이상). 짧은 암호는 몇 초 만에 풀려요.'); process.exit(1); }
const salt = crypto.randomBytes(16), iv = crypto.randomBytes(12);
const key = crypto.pbkdf2Sync(norm(pass), salt, 600000, 32, 'sha256');
const c = crypto.createCipheriv('aes-256-gcm', key, iv);
const ct = Buffer.concat([c.update(fs.readFileSync(img)), c.final()]);
fs.writeFileSync(out, Buffer.concat([Buffer.from([2]), salt, iv, ct, c.getAuthTag()]));
console.log('잠금 완료:', out);
