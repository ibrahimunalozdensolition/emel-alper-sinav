import * as XLSX from "xlsx";
import { writeFileSync } from "fs";

const API_KEY = "AIzaSyCGqwki4N2eNrMK8c_6u520oIN2iIfuyeE";
const PROJECT_ID = "emel-alper-sinav";

const FIRESTORE_URL = `https://firestore.googleapis.com/v1/projects/${PROJECT_ID}/databases/(default)/documents`;

const accounts = [
  { name: "Ayşe Kaya", email: "ogretmen1@sinav.com", password: "Ogretmen1234!", role: "teacher" },
  { name: "Mehmet Demir", email: "ogretmen2@sinav.com", password: "Ogretmen2234!", role: "teacher" },
  { name: "Ali Yılmaz", email: "ogrenci1@sinav.com", password: "Ogrenci1234!", role: "student" },
  { name: "Zeynep Şahin", email: "ogrenci2@sinav.com", password: "Ogrenci2234!", role: "student" },
  { name: "Ahmet Çelik", email: "ogrenci3@sinav.com", password: "Ogrenci3234!", role: "student" },
  { name: "Fatma Arslan", email: "ogrenci4@sinav.com", password: "Ogrenci4234!", role: "student" },
  { name: "Mustafa Kurt", email: "ogrenci5@sinav.com", password: "Ogrenci5234!", role: "student" },
  { name: "Emine Doğan", email: "ogrenci6@sinav.com", password: "Ogrenci6234!", role: "student" },
  { name: "Hüseyin Aydın", email: "ogrenci7@sinav.com", password: "Ogrenci7234!", role: "student" },
  { name: "Hatice Öztürk", email: "ogrenci8@sinav.com", password: "Ogrenci8234!", role: "student" },
  { name: "İbrahim Çetin", email: "ogrenci9@sinav.com", password: "Ogrenci9234!", role: "student" },
  { name: "Ayşegül Yıldız", email: "ogrenci10@sinav.com", password: "Ogrenci10234!", role: "student" },
  { name: "Emre Koç", email: "ogrenci11@sinav.com", password: "Ogrenci11234!", role: "student" },
  { name: "Selin Erdoğan", email: "ogrenci12@sinav.com", password: "Ogrenci12234!", role: "student" },
  { name: "Burak Güneş", email: "ogrenci13@sinav.com", password: "Ogrenci13234!", role: "student" },
  { name: "Merve Polat", email: "ogrenci14@sinav.com", password: "Ogrenci14234!", role: "student" },
  { name: "Onur Kılıç", email: "ogrenci15@sinav.com", password: "Ogrenci15234!", role: "student" },
  { name: "Büşra Acar", email: "ogrenci16@sinav.com", password: "Ogrenci16234!", role: "student" },
  { name: "Serkan Yıldırım", email: "ogrenci17@sinav.com", password: "Ogrenci17234!", role: "student" },
  { name: "Derya Güler", email: "ogrenci18@sinav.com", password: "Ogrenci18234!", role: "student" },
  { name: "Kaan Şimşek", email: "ogrenci19@sinav.com", password: "Ogrenci19234!", role: "student" },
  { name: "Nisan Tekin", email: "ogrenci20@sinav.com", password: "Ogrenci20234!", role: "student" },
];

async function signUp(email, password) {
  const res = await fetch(
    `https://identitytoolkit.googleapis.com/v1/accounts:signUp?key=${API_KEY}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password, returnSecureToken: true }),
    }
  );
  const data = await res.json();
  if (data.error) throw new Error(`${email}: ${data.error.message}`);
  return { uid: data.localId, idToken: data.idToken };
}

async function saveToFirestore(uid, idToken, profile) {
  const body = {
    fields: {
      uid: { stringValue: uid },
      email: { stringValue: profile.email },
      name: { stringValue: profile.name },
      role: { stringValue: profile.role },
    },
  };
  const res = await fetch(`${FIRESTORE_URL}/users/${uid}`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${idToken}`,
    },
    body: JSON.stringify(body),
  });
  const data = await res.json();
  if (data.error) throw new Error(`Firestore ${profile.email}: ${data.error.message}`);
}

const results = [];

console.log("Hesaplar oluşturuluyor...\n");

for (const account of accounts) {
  process.stdout.write(`${account.role === "teacher" ? "👩‍🏫" : "👨‍🎓"} ${account.name} (${account.email})... `);
  try {
    const { uid, idToken } = await signUp(account.email, account.password);
    await saveToFirestore(uid, idToken, account);
    results.push({ ...account, uid, durum: "✓ Oluşturuldu" });
    console.log("✓");
  } catch (err) {
    const msg = err.message.includes("EMAIL_EXISTS") ? "Zaten var" : err.message;
    results.push({ ...account, uid: "-", durum: `✗ ${msg}` });
    console.log(`✗ ${msg}`);
  }
}

const worksheetData = [
  ["Rol", "Ad Soyad", "E-posta", "Şifre", "Durum"],
  ...results.map((r) => [
    r.role === "teacher" ? "Öğretmen" : "Öğrenci",
    r.name,
    r.email,
    r.password,
    r.durum,
  ]),
];

const wb = XLSX.utils.book_new();
const ws = XLSX.utils.aoa_to_sheet(worksheetData);

ws["!cols"] = [
  { wch: 12 },
  { wch: 20 },
  { wch: 28 },
  { wch: 18 },
  { wch: 20 },
];

ws["A1"].s = { font: { bold: true } };

XLSX.utils.book_append_sheet(wb, ws, "Hesaplar");
XLSX.writeFile(wb, "hesaplar.xlsx");

console.log("\n✅ hesaplar.xlsx dosyası oluşturuldu.");
