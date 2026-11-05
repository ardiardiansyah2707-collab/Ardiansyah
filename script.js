const $ = (id) => document.getElementById(id);

function tampilkanHasil(id, html, error = false) {
  const elemen = $(id);
  elemen.innerHTML = html;
  elemen.classList.add("show");
  elemen.classList.toggle("error", error);
}

function bacaBilanganBulat(id, nama) {
  const teks = $(id).value.trim();

  if (!/^[+-]?\d+$/.test(teks)) {
    throw new Error(`${nama} harus berupa bilangan bulat.`);
  }

  return BigInt(teks);
}

// Kalkulator modulo
$("mod-form").addEventListener("submit", (event) => {
  event.preventDefault();

  try {
    const a = bacaBilanganBulat("mod-a", "Bilangan a");
    const m = bacaBilanganBulat("mod-m", "Modulus m");

    if (m <= 0n) {
      throw new Error("Modulus harus berupa bilangan bulat positif.");
    }

    // Sisa modulo dibuat selalu nonnegatif, termasuk jika a negatif.
    const sisa = ((a % m) + m) % m;
    const hasilBagi = (a - sisa) / m;

    tampilkanHasil(
      "mod-result",
      `<strong>${a} mod ${m} = ${sisa}</strong>
       <span class="steps">Proses: ${a} = ${m} × (${hasilBagi}) + ${sisa}. Sisanya adalah ${sisa}.</span>`
    );
  } catch (error) {
    tampilkanHasil(
      "mod-result",
      `<strong>Periksa input.</strong><span class="steps">${error.message}</span>`,
      true
    );
  }
});

// Pengecek kongruensi
$("cong-form").addEventListener("submit", (event) => {
  event.preventDefault();

  try {
    const a = bacaBilanganBulat("cong-a", "Bilangan a");
    const b = bacaBilanganBulat("cong-b", "Bilangan b");
    const m = bacaBilanganBulat("cong-m", "Modulus m");

    if (m <= 0n) {
      throw new Error("Modulus harus berupa bilangan bulat positif.");
    }

    const sisaA = ((a % m) + m) % m;
    const sisaB = ((b % m) + m) % m;
    const selisih = a - b;
    const kongruen = sisaA === sisaB;
    const sisaSelisih = ((selisih % m) + m) % m;

    tampilkanHasil(
      "cong-result",
      `<strong>${kongruen ? "KONGRUEN" : "TIDAK KONGRUEN"}: ${a} ${kongruen ? "≡" : "≢"} ${b} (mod ${m})</strong>
       <span class="steps">
         Sisa: ${a} mod ${m} = ${sisaA} dan ${b} mod ${m} = ${sisaB}.
         Selisih a − b = ${selisih}; sisanya saat dibagi ${m} adalah ${sisaSelisih}.
       </span>`,
      !kongruen
    );
  } catch (error) {
    tampilkanHasil(
      "cong-result",
      `<strong>Periksa input.</strong><span class="steps">${error.message}</span>`,
      true
    );
  }
});

// Konverter sistem bilangan
const namaBasis = {
  2: "Biner",
  8: "Oktal",
  10: "Desimal",
  16: "Heksadesimal"
};

function ubahKeDesimal(teks, basis) {
  let digitTeks = teks.toLowerCase();
  let tanda = 1n;

  if (digitTeks.startsWith("-")) {
    tanda = -1n;
    digitTeks = digitTeks.slice(1);
  } else if (digitTeks.startsWith("+")) {
    digitTeks = digitTeks.slice(1);
  }

  let nilai = 0n;

  for (const karakter of digitTeks) {
    const digit = parseInt(karakter, 16);

    if (!Number.isInteger(digit) || digit >= basis) {
      throw new Error(
        `Input tidak valid untuk basis ${basis} (${namaBasis[basis]}).`
      );
    }

    nilai = nilai * BigInt(basis) + BigInt(digit);
  }

  return nilai * tanda;
}

$("base-form").addEventListener("submit", (event) => {
  event.preventDefault();

  const hasil = $("base-result");
  const keluaran = $("base-output");
  hasil.classList.remove("show", "error");
  keluaran.hidden = true;

  try {
    const teks = $("base-input").value.trim();
    const basis = Number($("base-select").value);

    if (!teks) {
      throw new Error("Masukkan sebuah bilangan.");
    }

    const polaBasis = {
      2: /^[+-]?[01]+$/,
      8: /^[+-]?[0-7]+$/,
      10: /^[+-]?\d+$/,
      16: /^[+-]?[0-9a-f]+$/i
    };

    if (!polaBasis[basis].test(teks)) {
      throw new Error(
        `Input tidak valid untuk basis ${basis} (${namaBasis[basis]}).`
      );
    }

    const nilai = ubahKeDesimal(teks, basis);

    keluaran.innerHTML = [2, 10, 8, 16]
      .map((basisTujuan) => `
        <div class="base-item">
          <span>${namaBasis[basisTujuan]} · basis ${basisTujuan}</span>
          <strong>${nilai.toString(basisTujuan).toUpperCase()}</strong>
        </div>
      `)
      .join("");

    keluaran.hidden = false;
    tampilkanHasil(
      "base-result",
      "<strong>Berhasil dikonversi.</strong><span class=\"steps\">Nilai yang sama ditampilkan dalam keempat basis bilangan.</span>"
    );
  } catch (error) {
    tampilkanHasil(
      "base-result",
      `<strong>Periksa input.</strong><span class="steps">${error.message}</span>`,
      true
    );
  }
});

// Kalkulator permutasi dan kombinasi
function faktorial(n) {
  let hasil = 1n;

  for (let i = 2n; i <= n; i++) {
    hasil *= i;
  }

  return hasil;
}

$("comb-form").addEventListener("submit", (event) => {
  event.preventDefault();

  try {
    const n = bacaBilanganBulat("comb-n", "n");
    const r = bacaBilanganBulat("comb-r", "r");

    if (n < 0n || r < 0n || r > n) {
      throw new Error("Pastikan n dan r nonnegatif serta 0 ≤ r ≤ n.");
    }

    if (n > 1000n) {
      throw new Error("Untuk menjaga kinerja, nilai n maksimal 1000.");
    }

    const permutasi = faktorial(n) / faktorial(n - r);
    const kombinasi = faktorial(n) / (faktorial(r) * faktorial(n - r));

    tampilkanHasil(
      "comb-result",
      `<strong>P(${n}, ${r}) = ${permutasi} · C(${n}, ${r}) = ${kombinasi}</strong>
       <span class="steps">
         Permutasi: ${n}! / (${n} − ${r})! = ${permutasi} (urutan diperhatikan).<br>
         Kombinasi: ${n}! / (${r}! × (${n} − ${r})!) = ${kombinasi} (urutan tidak diperhatikan).
       </span>`
    );
  } catch (error) {
    tampilkanHasil(
      "comb-result",
      `<strong>Periksa input.</strong><span class="steps">${error.message}</span>`,
      true
    );
  }
});

$("year").textContent = new Date().getFullYear();