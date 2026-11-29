import mongoose from 'mongoose';
import { createHash } from 'node:crypto';
import Announcement from '../models/Announcement.js';
import Submission from '../models/Submission.js';
import Contact from '../models/Contact.js';
import JamApplication from '../models/JamApplication.js';

const URI = 'mongodb://mongodb:27017/kouseng_test';
if (process.env.NODE_ENV !== 'test' || process.env.MONGODB_URI !== URI) {
  throw new Error('Seed is restricted to the local Docker test database.');
}

const id = (kind, n) => new mongoose.Types.ObjectId(
  createHash('sha256').update('kouseng-lab-fixtures-v1:' + kind + ':' + n).digest('hex').slice(0, 24)
);
const date = n => new Date(Date.UTC(2026, 0, 1) + n * 3600000);
const topics = ['Web geliştirme', 'Mobil geliştirme', 'Yapay zeka', 'Oyun geliştirme', 'Git ve GitHub', 'Veritabanı', 'Algoritma', 'Siber güvenlik'];
const categories = ['Eğitim', 'Etkinlik', 'Duyuru', 'Atölye'];
const roles = ['mobil-web', 'ai', 'game'];
const statuses = ['pending', 'reviewed', 'accepted', 'rejected'];
const record = (kind, n, data) => ({ _id: id(kind, n), ...data, createdAt: date(n), updatedAt: date(n) });
const person = (n) => ({
  name: 'Sentetik Katılımcı ' + n,
  birthDate: '2004-01-01',
  university: 'Örnek Üniversite',
  department: 'Yazılım Mühendisliği',
  cvUrl: 'https://example.invalid/cv/' + n,
  projectUrl: 'https://example.invalid/project/' + n,
  disciplines: ['Yazılım'],
  mediaConsent: false,
});

const fixtures = [
  [Announcement, Array.from({ length: 1000 }, (_, i) => {
    const n = i + 1;
    const topic = topics[i % topics.length];
    return record('announcement', n, {
      title: 'LAB ' + n + ' — ' + topic + ' çalışması',
      summary: topic + ' hakkında sentetik etkinlik ve eğitim duyurusu.',
      category: categories[i % categories.length],
      author: 'KOUSENG Test Ekibi',
      content: '<p>' + topic + ' konusunda örnek bir kulüp etkinliği düzenlenmektedir. Bu kayıt sadece yerel performans testi için oluşturulmuştur.</p>' +
        '<ul><li>Temel kavramlar ve uygulama</li><li>Takım çalışması ve değerlendirme</li></ul>' +
        '<p>' + ('Katılımcılar örnek senaryolar üzerinde çalışır ve sonuçlarını değerlendirir. '.repeat(2 + i % 7)) + '</p>',
    });
  })],
  [Submission, Array.from({ length: 600 }, (_, i) => {
    const n = i + 1;
    const technical = i % 2 === 1;
    return record('submission', n, {
      submissionType: technical ? 'technical' : 'general',
      name: 'Sentetik Öğrenci ' + n,
      studentId: 'LAB-' + n,
      email: 'student-' + n + '@example.invalid',
      phone: 'LAB-PHONE-' + n,
      faculty: 'Mühendislik',
      department: i % 2 ? 'Bilgisayar Mühendisliği' : 'Yazılım Mühendisliği',
      grade: 1 + i % 4,
      ...(technical ? { technicalCategory: roles[Math.floor(i / 2) % roles.length] } : {}),
      customFields: {},
      status: statuses[Math.floor(i / 2) % statuses.length],
      reviewNotes: 'Sentetik test kaydı',
    });
  })],
  [Contact, Array.from({ length: 150 }, (_, i) => record('contact', i + 1, {
    name: 'Sentetik Ziyaretçi ' + (i + 1),
    email: 'contact-' + (i + 1) + '@example.invalid',
    subject: 'LAB — ' + topics[i % topics.length],
    message: 'Yerel test verisi; kulüp etkinliği hakkında örnek bilgi talebi.',
    isRead: i % 2 === 0,
  }))],
  [JamApplication, Array.from({ length: 50 }, (_, i) => record('jam', i + 1, {
    teamName: 'Sentetik Takım ' + (i + 1),
    leader: { ...person(i + 1), email: 'jam-' + (i + 1) + '@example.invalid', phone: 'LAB-JAM-' + (i + 1) },
    members: [person(1000 + i), person(2000 + i)],
    answers: { motivation: 'Sentetik performans testi kaydı' },
  }))],
];

try {
  await mongoose.connect(URI);
  for (const [Model, rows] of fixtures) {
    // Validate the actual application schema, then insert only missing fixture IDs.
    for (const row of rows) await new Model(row).validate();
    const result = await Model.collection.bulkWrite(rows.map(row => ({
      updateOne: { filter: { _id: row._id }, update: { $setOnInsert: row }, upsert: true },
    })), { ordered: false });
    console.log(Model.modelName + ': ' + result.upsertedCount + ' inserted, ' + rows.length + ' fixture IDs ensured');
  }
} finally {
  await mongoose.disconnect();
}
