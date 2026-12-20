/**
 * Aplikasi Absensi Mahasiswa - Google Apps Script
 * Jalankan setupDatabase() sekali dari editor Apps Script sebelum deploy.
 */
const APP = {
  SHEETS: {
    MAHASISWA: 'Mahasiswa',
    MATAKULIAH: 'MataKuliah',
    ABSENSI: 'Absensi'
  }
};

function doGet() {
  setupDatabase();
  return HtmlService.createHtmlOutputFromFile('Index')
    .setTitle('Attendly — Absensi Mahasiswa')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1');
}

/** Membuat struktur database dan mengisi dua data contoh per tabel jika masih kosong. */
function setupDatabase() {
  const ss = getSpreadsheet_();
  const definitions = [
    {
      name: APP.SHEETS.MAHASISWA,
      headers: ['NIM', 'Nama', 'Program Studi', 'Angkatan', 'Email'],
      rows: [
        ['2023001', 'Alya Putri', 'Teknik Informatika', 2023, 'alya.putri@kampus.ac.id'],
        ['2023002', 'Rafi Pratama', 'Sistem Informasi', 2023, 'rafi.pratama@kampus.ac.id']
      ]
    },
    {
      name: APP.SHEETS.MATAKULIAH,
      headers: ['Kode MK', 'Nama Mata Kuliah', 'Dosen', 'Hari', 'Jam'],
      rows: [
        ['TI301', 'Pemrograman Web', 'Dr. Budi Santoso, M.Kom.', 'Senin', '08:00 - 10:30'],
        ['SI205', 'Basis Data', 'Nina Lestari, M.Kom.', 'Rabu', '10:00 - 12:30']
      ]
    },
    {
      name: APP.SHEETS.ABSENSI,
      headers: ['ID Absensi', 'Tanggal', 'NIM', 'Nama Mahasiswa', 'Kode MK', 'Mata Kuliah', 'Status', 'Catatan', 'Dibuat Pada'],
      rows: [
        ['DEMO-001', new Date(2026, 11, 18), '2023001', 'Alya Putri', 'TI301', 'Pemrograman Web', 'Hadir', 'Hadir tepat waktu', new Date(2026, 11, 18, 8, 0)],
        ['DEMO-002', new Date(2026, 11, 17), '2023002', 'Rafi Pratama', 'SI205', 'Basis Data', 'Izin', 'Keperluan keluarga', new Date(2026, 11, 17, 9, 45)]
      ]
    }
  ];

  definitions.forEach(def => {
    let sh = ss.getSheetByName(def.name);
    if (!sh) sh = ss.insertSheet(def.name);
    if (sh.getLastRow() === 0) {
      sh.getRange(1, 1, 1, def.headers.length).setValues([def.headers]);
      sh.getRange(1, 1, 1, def.headers.length)
        .setBackground('#172554').setFontColor('#ffffff').setFontWeight('bold');
      sh.setFrozenRows(1);
      if (def.rows.length) sh.getRange(2, 1, def.rows.length, def.headers.length).setValues(def.rows);
      sh.autoResizeColumns(1, def.headers.length);
    }
  });
  return { success: true, spreadsheetUrl: ss.getUrl() };
}

function getAppData() {
  setupDatabase();
  const ss = getSpreadsheet_();
  const students = readRows_(ss.getSheetByName(APP.SHEETS.MAHASISWA));
  const courses = readRows_(ss.getSheetByName(APP.SHEETS.MATAKULIAH));
  const attendance = readRows_(ss.getSheetByName(APP.SHEETS.ABSENSI));
  return {
    students: students.map(r => ({ nim: String(r[0]), name: String(r[1]), program: String(r[2]), year: r[3], email: String(r[4] || '') })),
    courses: courses.map(r => ({ code: String(r[0]), name: String(r[1]), lecturer: String(r[2]), day: String(r[3]), time: String(r[4]) })),
    attendance: attendance.map(r => ({ id: String(r[0]), date: formatDate_(r[1]), nim: String(r[2]), studentName: String(r[3]), courseCode: String(r[4]), courseName: String(r[5]), status: String(r[6]), note: String(r[7] || ''), createdAt: formatDateTime_(r[8]) })).reverse(),
    spreadsheetUrl: ss.getUrl()
  };
}

function saveAttendance(payload) {
  if (!payload || !payload.date || !payload.nim || !payload.courseCode || !payload.status) {
    throw new Error('Tanggal, mahasiswa, mata kuliah, dan status wajib diisi.');
  }
  const allowed = ['Hadir', 'Izin', 'Sakit', 'Alpa'];
  if (!allowed.includes(payload.status)) throw new Error('Status absensi tidak valid.');
  const ss = getSpreadsheet_();
  const students = readRows_(ss.getSheetByName(APP.SHEETS.MAHASISWA));
  const courses = readRows_(ss.getSheetByName(APP.SHEETS.MATAKULIAH));
  const student = students.find(r => String(r[0]) === String(payload.nim));
  const course = courses.find(r => String(r[0]) === String(payload.courseCode));
  if (!student) throw new Error('Mahasiswa tidak ditemukan.');
  if (!course) throw new Error('Mata kuliah tidak ditemukan.');

  const sh = ss.getSheetByName(APP.SHEETS.ABSENSI);
  const date = parseDate_(payload.date);
  const duplicate = readRows_(sh).some(r => formatDate_(r[1]) === payload.date && String(r[2]) === String(payload.nim) && String(r[4]) === String(payload.courseCode));
  if (duplicate) throw new Error('Absensi mahasiswa untuk mata kuliah dan tanggal tersebut sudah tercatat.');
  sh.appendRow([Utilities.getUuid(), date, String(student[0]), String(student[1]), String(course[0]), String(course[1]), payload.status, String(payload.note || ''), new Date()]);
  return { success: true, message: 'Absensi berhasil disimpan.' };
}

function addStudent(payload) {
  if (!payload || !payload.nim || !payload.name || !payload.program || !payload.year) throw new Error('NIM, nama, program studi, dan angkatan wajib diisi.');
  const sh = getSpreadsheet_().getSheetByName(APP.SHEETS.MAHASISWA);
  if (readRows_(sh).some(r => String(r[0]) === String(payload.nim).trim())) throw new Error('NIM sudah terdaftar.');
  sh.appendRow([String(payload.nim).trim(), String(payload.name).trim(), String(payload.program).trim(), Number(payload.year), String(payload.email || '').trim()]);
  return { success: true, message: 'Mahasiswa berhasil ditambahkan.' };
}

function addCourse(payload) {
  if (!payload || !payload.code || !payload.name || !payload.lecturer) throw new Error('Kode, nama mata kuliah, dan dosen wajib diisi.');
  const sh = getSpreadsheet_().getSheetByName(APP.SHEETS.MATAKULIAH);
  if (readRows_(sh).some(r => String(r[0]).toLowerCase() === String(payload.code).trim().toLowerCase())) throw new Error('Kode mata kuliah sudah terdaftar.');
  sh.appendRow([String(payload.code).trim(), String(payload.name).trim(), String(payload.lecturer).trim(), String(payload.day || ''), String(payload.time || '')]);
  return { success: true, message: 'Mata kuliah berhasil ditambahkan.' };
}

function getSpreadsheet_() {
  const active = SpreadsheetApp.getActiveSpreadsheet();
  if (active) return active;
  const id = PropertiesService.getScriptProperties().getProperty('DATABASE_ID');
  if (id) return SpreadsheetApp.openById(id);
  const created = SpreadsheetApp.create('Database Absensi Mahasiswa');
  PropertiesService.getScriptProperties().setProperty('DATABASE_ID', created.getId());
  return created;
}

function readRows_(sheet) {
  if (!sheet || sheet.getLastRow() < 2) return [];
  return sheet.getRange(2, 1, sheet.getLastRow() - 1, sheet.getLastColumn()).getValues();
}
function parseDate_(value) {
  const parts = String(value).split('-').map(Number);
  if (parts.length !== 3 || parts.some(isNaN)) throw new Error('Format tanggal tidak valid.');
  return new Date(parts[0], parts[1] - 1, parts[2]);
}
function formatDate_(value) {
  if (!value) return '';
  const d = value instanceof Date ? value : new Date(value);
  if (isNaN(d.getTime())) return String(value);
  return Utilities.formatDate(d, Session.getScriptTimeZone(), 'yyyy-MM-dd');
}
function formatDateTime_(value) {
  if (!value) return '';
  const d = value instanceof Date ? value : new Date(value);
  if (isNaN(d.getTime())) return String(value);
  return Utilities.formatDate(d, Session.getScriptTimeZone(), 'dd MMM yyyy, HH:mm');
}
