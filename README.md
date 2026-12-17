# TukarRoute — MVP integrasi STON.fi

Web app + CLI berbahasa Indonesia untuk **quote & simulasi rute swap TON ⇄ USDT**
memakai API publik resmi STON.fi. Dibangun sebagai bukti teknis (MVP) untuk
aplikasi STON.fi DEX Grant Program. **Tanpa wallet, tanpa deposit, tanpa
tanda tangan transaksi, tanpa KYC/HP/Telegram.**

## Cara jalan (Node ≥ 18, tanpa `npm install` — nol dependensi)

```bash
git clone https://github.com/kazuyashop69/tukarroute-stonfi.git
cd tukarroute-stonfi
npm start            # web app di http://localhost:8787
node cli.mjs 10      # quote 10 TON -> USDT
node cli.mjs 10 --reverse   # quote 10 USDT -> TON
node cli.mjs --ladder       # tangga 1/10/100/1000 (price impact per ukuran)
node cli.mjs --assets       # metadata aset dari API
npm test             # unit test konversi unit (offline)
npm run smoke        # uji live ke api.ston.fi
```

## Yang sudah jalan (terverifikasi 2026-12-17, lihat `evidence/output.txt`)

- `POST https://api.ston.fi/v1/swap/simulate` — quote dua arah TON⇄USDT:
  hasil, minimum diterima (slippage), swap rate, price impact, fee pool,
  estimasi gas, alamat pool & router + versi router, visualisasi rute.
- `GET /v1/assets/{address}` — metadata aset (decimals diverifikasi dari API,
  bukan ditebak: TON/GRAM 9 desimal, USDT 6 desimal).
- Tangga ukuran trade 1–1.000 untuk membandingkan price impact.
- Perkiraan nilai rupiah dengan kurs USD→IDR yang diisi pengguna sendiri
  (tidak ada kurs palsu yang di-hardcode sebagai data live).
- Server lokal dengan cache 15–30 detik agar tidak membebani API publik.
- Konversi jumlah memakai BigInt (bukan float) — diuji di `test.mjs`.

Contoh output live 2026-12-17 13:30 WIB:

```
1 TON -> 0.755709 USDT (min 0.748151 @ slippage 0.01)
10 USDT -> 13.189005 TON (min 13.057115 @ slippage 0.01)
1000 TON -> 755.406294 USDT | price impact 0.000390692
```

Catatan nama aset: API STON.fi saat ini menampilkan aset native TON sebagai
simbol `GRAM` / "Gram" (`kind: "Ton"`). UI menulis "TON (GRAM)" agar tidak
membingungkan; alamat kontraknya sama
(`EQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAM9c`).

## Batasan jujur MVP ini

- Ini **simulasi/quote**, bukan swap nyata. Belum ada TON Connect, belum ada
  pembangunan transaksi (`@ston-fi/sdk`), belum ada Omniston RFQ
  (`@ston-fi/omniston-sdk`) — itu milestone grant berikutnya.
- Satu pasangan (TON/USDT), rute langsung satu pool dari simulasi API;
  belum membandingkan rute multi-hop/aggregator.
- Belum di-hosting publik, belum ada pengguna/audiens.

## Roadmap bila grant disetujui

1. Omniston SDK: quote RFQ teragregasi + perbandingan rute (swap vs order).
2. TON Connect + `@ston-fi/sdk`: bangun transaksi swap dari hasil simulasi,
   pengguna menandatangani di wallet-nya sendiri (non-custodial).
3. Widget embeddable + halaman demo publik, lokalisasi Indonesia penuh,
   mode edukasi (penjelasan slippage/fee/gas dalam bahasa sederhana).
4. Uji keamanan dasar, rate-limit, monitoring uptime API, rilis open-source.

## Struktur

```
lib.mjs          inti: konversi unit BigInt + klien API STON.fi
cli.mjs          antarmuka baris perintah
server.mjs       server lokal + endpoint /api/quote /api/ladder /api/assets
public/index.html UI bahasa Indonesia
test.mjs         unit test offline
evidence/output.txt bukti jalan (test + smoke live + server)
LICENSE          lisensi MIT
```

Sumber resmi: https://STON.Fi/grant-program · dokumentasi developer
docs.ston.fi (DEX REST API & Omniston SDK) · API: https://api.ston.fi

## Disclosure pengembangan berbantuan AI

Kode dan dokumentasi proyek ini disusun dengan bantuan AI (AI-assisted
development), lalu diuji dengan unit test offline (`npm test`) dan uji live
ke API publik STON.fi (`npm run smoke`, lihat `evidence/output.txt`).
Pengguna tetap bertanggung jawab memeriksa kode sebelum memakainya.
Proyek ini adalah alat simulasi/quote, bukan nasihat keuangan, dan tidak
berafiliasi dengan STON.fi.

## Lisensi

[MIT](LICENSE) — bebas dipakai, disalin, diubah, dan didistribusikan,
dengan mencantumkan pemberitahuan hak cipta dan lisensi aslinya.
Perangkat lunak disediakan "sebagaimana adanya" tanpa jaminan apa pun.
