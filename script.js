/* Tempel URL Web App dari Google Apps Script di sini (lihat Code.gs).
   Kosongkan untuk memakai data contoh di bawah. */
const API_URL = "https://script.google.com/macros/s/AKfycbzEnKukWZwYWjwhWNefmyqMaz_YJ07oW19DSMOw9GUygP97b7x7O6wetW3NfYVvE3U5/exec";

const FALLBACK = {
  "profil": {
    "Nama": "Dzakwa",
    "Fokus": "Isi bidangmu",
    "Ringkasan": "Tulis ringkasan dirimu dalam dua atau tiga kalimat: siapa kamu, sedang menekuni apa, dan apa yang ingin kamu capai.",
    "Domisili": "Isi kotamu",
    "Bahasa": "Indonesia, Inggris",
    "Email": "halo@contoh.com",
    "LinkedIn": "linkedin.com/in/username",
    "Instagram": "@username",
    "GitHub": "github.com/username"
  },
  "riwayat": [
    {
      "Jenis": "Pendidikan",
      "Periode": "20XX – sekarang",
      "Judul": "Nama Program Studi",
      "Instansi": "Nama Universitas",
      "Deskripsi": "Satu kalimat tentang fokus studi, IPK, atau mata kuliah yang paling kamu suka."
    },
    {
      "Jenis": "Pendidikan",
      "Periode": "20XX – 20XX",
      "Judul": "Nama Jurusan",
      "Instansi": "Nama SMA",
      "Deskripsi": "Prestasi atau kegiatan yang menonjol di masa sekolah."
    },
    {
      "Jenis": "Organisasi",
      "Periode": "20XX – sekarang",
      "Judul": "Jabatan atau Peran",
      "Instansi": "Nama Organisasi atau Kepanitiaan",
      "Deskripsi": "Apa tanggung jawabmu dan hasil nyata yang kamu capai di sana."
    },
    {
      "Jenis": "Organisasi",
      "Periode": "20XX",
      "Judul": "Jabatan atau Peran",
      "Instansi": "Nama Kegiatan",
      "Deskripsi": "Ceritakan kontribusimu dalam satu atau dua kalimat."
    }
  ],
  "proyek": [
    {
      "Judul": "Proyek Iseng Favorit",
      "Kategori": "Proyek pribadi",
      "Deskripsi": "Sesuatu yang kubuat karena penasaran, bukan karena disuruh, dan malah paling kubanggakan."
    },
    {
      "Judul": "Proyek Kelompok",
      "Kategori": "Kuliah",
      "Deskripsi": "Tugas besar atau penelitian bersama tim, lengkap dengan peranmu di dalamnya."
    },
    {
      "Judul": "Tulisan dan Catatan",
      "Kategori": "Menulis",
      "Deskripsi": "Pikiran yang kurapikan jadi tulisan pendek."
    },
    {
      "Judul": "Sertifikat dan Pencapaian",
      "Kategori": "Prestasi",
      "Deskripsi": "Lomba, pelatihan, atau penghargaan yang pernah kamu raih."
    }
  ],
  "keahlian": [
    "Kerja tim",
    "Presentasi",
    "Debat",
    "Penulisan laporan",
    "Microsoft Office",
    "Canva"
  ]
};

const $ = (id) => document.getElementById(id);

function el(tag, cls, text) {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text !== undefined) n.textContent = text;
  return n;
}

async function loadData() {
  if (!API_URL) return FALLBACK;
  try {
    const res = await fetch(API_URL);
    if (!res.ok) throw new Error("HTTP " + res.status);
    return await res.json();
  } catch (err) {
    console.warn("Gagal memuat data spreadsheet, memakai data contoh.", err);
    return FALLBACK;
  }
}

function initials(name) {
  const w = name.trim().split(/\s+/);
  return (w.length > 1 ? w[0][0] + w[1][0] : name.slice(0, 2)).toUpperCase();
}

function socialUrl(label, v) {
  if (/^https?:\/\//.test(v)) return v;
  if (label === "Instagram" && !v.includes(".")) return "https://instagram.com/" + v.replace(/^@/, "");
  return "https://" + v;
}

function photoCandidates(v) {
  const m = v.match(/\/d\/([\w-]+)/) || v.match(/[?&]id=([\w-]+)/);
  if (!v.includes("drive.google.com") || !m) return [v];
  const id = m[1];
  return [
    "https://drive.google.com/thumbnail?id=" + id + "&sz=w800",
    "https://lh3.googleusercontent.com/d/" + id + "=w800",
    "https://drive.google.com/uc?export=view&id=" + id
  ];
}

function loadPhoto(urls, name) {
  const img = el("img");
  img.alt = "Foto " + name;
  img.referrerPolicy = "no-referrer";
  let i = 0;
  img.onload = () => {
    $("avatar").textContent = "";
    $("avatar").append(img);
    $("avatar").classList.add("has-photo");
  };
  img.onerror = () => {
    i++;
    if (i < urls.length) { img.src = urls[i]; return; }
    console.warn("Foto gagal dimuat. Cek akses Drive (Anyone with the link) dan pastikan file berupa gambar. Link yang dicoba:", urls);
  };
  img.src = urls[0];
}

function render(d) {
  const p = {};
  Object.entries(d.profil || {}).forEach(([k, v]) => { p[k.trim()] = String(v).trim(); });
  const name = p.Nama || "Nama Kamu";
  document.title = name + " | CV Pribadi";
  $("navName").textContent = name;
  $("name").textContent = name;
  $("role").textContent = p.Fokus || "";
  $("summary").textContent = p.Ringkasan || "";
  $("avatar").textContent = initials(name);
  if (p.Foto) {
    if (/^https?:\/\//.test(p.Foto)) loadPhoto(photoCandidates(p.Foto), name);
    else console.warn("Isi baris Foto belum berupa link (harus diawali http/https):", p.Foto);
  }

  [["Domisili", p.Domisili], ["Bahasa", p.Bahasa]].forEach(([k, v]) => {
    if (!v) return;
    const row = el("div");
    row.append(el("dt", "", k), el("dd", "", v));
    $("facts").append(row);
  });

  const rows = d.riwayat || [];
  [["edu", "Pendidikan"], ["org", "Organisasi"]].forEach(([id, jenis]) => {
    rows.filter((r) => r.Jenis === jenis).forEach((r) => {
      const art = el("article", "glass job");
      const info = el("div");
      info.append(el("h3", "", r.Judul), el("p", "org", r.Instansi), el("p", "", r.Deskripsi));
      art.append(el("time", "", r.Periode), info);
      $(id).append(art);
    });
  });

  (d.proyek || []).forEach((x, i) => {
    const k = i % 4;
    const art = el("article", "glass card c" + (k + 1));
    const thumb = el("div", "thumb t" + (k + 1));
    thumb.append(el("i"));
    if (k !== 1) thumb.append(el("i"));
    art.append(thumb, el("h3", "", x.Judul), el("p", "", x.Deskripsi), el("span", "tag", x.Kategori));
    $("projects").append(art);
  });

  if (p["Profil singkat"]) {
    $("about").textContent = p["Profil singkat"];
  } else {
    $("aboutCard").remove();
    $("aboutGrid").style.gridTemplateColumns = "1fr";
  }
  (d.keahlian || []).forEach((s) => $("skills").append(el("span", "", s)));

  if (p.Email) $("mail").href = "mailto:" + p.Email; else $("mail").remove();
  ["LinkedIn", "Instagram", "GitHub"].forEach((k) => {
    if (!p[k]) return;
    const a = el("a", "", k);
    a.href = socialUrl(k, p[k]);
    a.target = "_blank";
    a.rel = "noopener";
    $("links").append(a);
  });
  $("foot").textContent = "© " + new Date().getFullYear() + " " + name;
}

/* cahaya yang mengikuti kursor di kartu proyek */
$("projects").addEventListener("pointermove", (e) => {
  const c = e.target.closest(".card");
  if (!c) return;
  const r = c.getBoundingClientRect();
  c.style.setProperty("--mx", e.clientX - r.left + "px");
  c.style.setProperty("--my", e.clientY - r.top + "px");
});

loadData().then(render);
