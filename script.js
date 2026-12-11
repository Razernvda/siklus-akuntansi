// Data awal transaksi (Default)
const initialTransactions = [
    {
        id: "TRX-00128",
        date: "09 Nov 2026",
        description: "Pembelian Perlengkapan Kantor",
        debitAccount: "Perlengkapan",
        creditAccount: "Kas",
        amount: 1500000,
        status: "Verified"
    },
    {
        id: "TRX-00127",
        date: "08 Nov 2026",
        description: "Penerimaan Pendapatan Jasa",
        debitAccount: "Kas",
        creditAccount: "Pendapatan Jasa",
        amount: 7250000,
        status: "Verified"
    },
    {
        id: "TRX-00126",
        date: "07 Nov 2026",
        description: "Pembayaran Beban Listrik & Air",
        debitAccount: "Beban Utilitas",
        creditAccount: "Kas",
        amount: 850000,
        status: "Verified"
    },
    {
        id: "TRX-00125",
        date: "06 Nov 2026",
        description: "Investasi Tambahan Pemilik",
        debitAccount: "Kas",
        creditAccount: "Modal",
        amount: 25000000,
        status: "Pending"
    }
];

// Ambil dari localStorage atau pakai data awal
let transactions = JSON.parse(localStorage.getItem("accounting_x_trx")) || [...initialTransactions];

// Format angka ke Rupiah
function formatRupiah(angka) {
    return angka.toLocaleString("id-ID");
}

// Dapatkan tanggal hari ini format Indo
function getTodayFormatted() {
    const months = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];
    const d = new Date();
    const day = String(d.getDate()).padStart(2, "0");
    return `${day} ${months[d.getMonth()]} ${d.getFullYear()}`;
}

// Tampilkan Notifikasi Toast
function showToast(message) {
    const toast = document.getElementById("toast");
    toast.textContent = message;
    toast.classList.remove("hidden");
    setTimeout(() => {
        toast.classList.add("hidden");
    }, 3000);
}

// Simpan ke localStorage dan render ulang tabel
function saveAndRender() {
    localStorage.setItem("accounting_x_trx", JSON.stringify(transactions));
    renderTable();
}

// Render Tabel Transaksi
function renderTable() {
    const tbody = document.getElementById("transactionTableBody");
    const counter = document.getElementById("totalTransactions");
    tbody.innerHTML = "";

    counter.textContent = `Total: ${transactions.length} Transaksi`;

    if (transactions.length === 0) {
        tbody.innerHTML = `<tr><td colspan="8" style="text-align:center; color: var(--text-muted); padding: 2rem;">Belum ada data transaksi. Coba input lewat Smart Assistant di atas!</td></tr>`;
        return;
    }

    transactions.forEach((trx, index) => {
        const badgeClass = trx.status === "Verified" ? "success" : "pending";
        const row = document.createElement("tr");
        row.innerHTML = `
            <td class="mono">${trx.id}</td>
            <td>${trx.date}</td>
            <td>${trx.description}</td>
            <td>${trx.debitAccount} <span style="color:var(--text-muted); font-size:0.8rem;">(D)</span></td>
            <td>${trx.creditAccount} <span style="color:var(--text-muted); font-size:0.8rem;">(K)</span></td>
            <td class="amount">${formatRupiah(trx.amount)}</td>
            <td><span class="badge ${badgeClass}" onclick="toggleStatus(${index})" title="Klik untuk ubah status">${trx.status}</span></td>
            <td>
                <button class="btn-delete" onclick="deleteTransaction(${index})" title="Hapus Transaksi">
                    <i class="fa-solid fa-trash"></i>
                </button>
            </td>
        `;
        tbody.appendChild(row);
    });
}

// Ubah status Verified <-> Pending
window.toggleStatus = function(index) {
    transactions[index].status = transactions[index].status === "Verified" ? "Pending" : "Verified";
    saveAndRender();
    showToast(`Status ${transactions[index].id} diubah menjadi ${transactions[index].status}`);
};

// Hapus transaksi
window.deleteTransaction = function(index) {
    const deletedId = transactions[index].id;
    transactions.splice(index, 1);
    saveAndRender();
    showToast(`Transaksi ${deletedId} berhasil dihapus.`);
};

// Parser Cerdas Sederhana untuk Smart Assistant
function analyzeTransactionText(text) {
    const lower = text.toLowerCase();

    // Ekstrak nominal angka dari teks (misal: 5.000.000 atau 5000000)
    const numericMatches = text.replace(/\./g, "").match(/\d+/g);
    const amount = numericMatches ? parseInt(numericMatches[numericMatches.length - 1], 10) : 1000000;

    let debitAccount = "Beban Operasional";
    let creditAccount = "Kas";

    // Aturan deteksi akun berbasis kata kunci
    if (lower.includes("pendapatan") || lower.includes("jasa") || lower.includes("terima uang") || lower.includes("penjualan")) {
        debitAccount = lower.includes("kredit") || lower.includes("piutang") ? "Piutang Usaha" : "Kas";
        creditAccount = "Pendapatan Jasa";
    } else if (lower.includes("modal") || lower.includes("investasi") || lower.includes("setor")) {
        debitAccount = "Kas";
        creditAccount = "Modal Pemilik";
    } else if (lower.includes("perlengkapan")) {
        debitAccount = "Perlengkapan";
        creditAccount = lower.includes("kredit") || lower.includes("utang") ? "Utang Usaha" : "Kas";
    } else if (lower.includes("peralatan") || lower.includes("komputer") || lower.includes("laptop") || lower.includes("kendaraan")) {
        debitAccount = "Peralatan";
        creditAccount = lower.includes("kredit") || lower.includes("utang") ? "Utang Usaha" : "Kas";
    } else if (lower.includes("sewa")) {
        debitAccount = "Beban Sewa";
        creditAccount = "Kas";
    } else if (lower.includes("gaji") || lower.includes("upah")) {
        debitAccount = "Beban Gaji";
        creditAccount = "Kas";
    } else if (lower.includes("listrik") || lower.includes("air") || lower.includes("internet") || lower.includes("utilitas")) {
        debitAccount = "Beban Utilitas";
        creditAccount = "Kas";
    } else if (lower.includes("bayar utang") || lower.includes("pelunasan utang")) {
        debitAccount = "Utang Usaha";
        creditAccount = "Kas";
    } else if (lower.includes("prive") || lower.includes("pribadi")) {
        debitAccount = "Prive Pemilik";
        creditAccount = "Kas";
    }

    return {
        debitAccount,
        creditAccount,
        amount
    };
}

// Handle Form Smart Assistant
document.getElementById("assistantForm").addEventListener("submit", function(e) {
    e.preventDefault();
    const inputEl = document.getElementById("transactionInput");
    const resultBox = document.getElementById("analysisResult");
    const rawText = inputEl.value.trim();

    if (!rawText) return;

    const analysis = analyzeTransactionText(rawText);
    const nextNumber = 129 + transactions.length;
    const newTrx = {
        id: `TRX-00${nextNumber}`,
        date: getTodayFormatted(),
        description: rawText.charAt(0).toUpperCase() + rawText.slice(1),
        debitAccount: analysis.debitAccount,
        creditAccount: analysis.creditAccount,
        amount: analysis.amount,
        status: "Verified"
    };

    transactions.unshift(newTrx);
    saveAndRender();

    // Tampilkan hasil analisis di box bawah input
    resultBox.innerHTML = `
        <div style="margin-bottom: 0.35rem;"><i class="fa-solid fa-circle-check" style="color: var(--success-text);"></i> <strong>Jurnal Otomatis Terbentuk & Dicatat (${newTrx.id}):</strong></div>
        <div>• Debit: <strong>${newTrx.debitAccount}</strong> — Rp ${formatRupiah(newTrx.amount)}</div>
        <div>• Kredit: <strong>${newTrx.creditAccount}</strong> — Rp ${formatRupiah(newTrx.amount)}</div>
    `;
    resultBox.classList.remove("hidden");

    inputEl.value = "";
    showToast("Transaksi berhasil dianalisis dan masuk ke jurnal!");
});

// Reset Data Tabel ke Awal
document.getElementById("btnResetTable").addEventListener("click", function() {
    transactions = [...initialTransactions];
    saveAndRender();
    document.getElementById("analysisResult").classList.add("hidden");
    showToast("Data transaksi di-reset ke kondisi awal.");
});

// Interaksi Kartu Siklus Akuntansi (Active Border)
const cycleCards = document.querySelectorAll(".cycle-card");
cycleCards.forEach(card => {
    card.addEventListener("click", function() {
        cycleCards.forEach(c => c.classList.remove("active-card"));
        this.classList.add("active-card");
    });
});

// Interaksi Klik Sub-Modul -> Buka Modal Ringkasan Keuangan Real-Time
const moduleLinks = document.querySelectorAll(".module-link");
const modal = document.getElementById("moduleModal");
const modalTitle = document.getElementById("modalTitle");
const modalBody = document.getElementById("modalBody");

moduleLinks.forEach(link => {
    link.addEventListener("click", function(e) {
        e.preventDefault();
        const moduleName = this.getAttribute("data-module");
        openModulePreview(moduleName);
    });
});

function openModulePreview(moduleName) {
    modalTitle.textContent = moduleName;

    // Hitung total debit/kredit & laba rugi dari data transaksi saat ini
    let totalPendapatan = 0;
    let totalBeban = 0;
    let totalKas = 0;
    let totalModal = 0;

    transactions.forEach(t => {
        if (t.creditAccount.includes("Pendapatan")) totalPendapatan += t.amount;
        if (t.debitAccount.includes("Beban")) totalBeban += t.amount;
        if (t.debitAccount === "Kas") totalKas += t.amount;
        if (t.creditAccount === "Kas") totalKas -= t.amount;
        if (t.creditAccount.includes("Modal")) totalModal += t.amount;
    });

    const labaBersih = totalPendapatan - totalBeban;

    modalBody.innerHTML = `
        <p style="color: var(--text-muted); margin-bottom: 1rem;">
            Ringkasan kalkulasi otomatis berdasarkan <strong>${transactions.length} transaksi</strong> yang tercatat di database saat ini:
        </p>
        <div class="summary-grid">
            <div class="summary-box">
                <span>Saldo Kas Bersih</span>
                <strong>Rp ${formatRupiah(totalKas)}</strong>
            </div>
            <div class="summary-box">
                <span>Total Pendapatan</span>
                <strong>Rp ${formatRupiah(totalPendapatan)}</strong>
            </div>
            <div class="summary-box">
                <span>Total Beban</span>
                <strong>Rp ${formatRupiah(totalBeban)}</strong>
            </div>
            <div class="summary-box">
                <span>Laba / (Rugi) Bersih</span>
                <strong style="color: ${labaBersih >= 0 ? 'var(--success-text)' : 'var(--danger-text)'};">
                    Rp ${formatRupiah(labaBersih)}
                </strong>
            </div>
        </div>
        <div style="background: var(--bg-secondary); padding: 1rem; border-radius: 8px; border: 1px solid var(--border-color);">
            <div style="font-size: 0.85rem; color: var(--text-muted); margin-bottom: 0.5rem;">Status Sinkronisasi Modul:</div>
            <div style="font-size: 0.9rem;">Semua entri pada <strong>${moduleName}</strong> telah seimbang (<em>Balanced</em>) dengan total ekuitas awal tercatat sebesar <strong>Rp ${formatRupiah(totalModal)}</strong>.</div>
        </div>
    `;

    modal.classList.remove("hidden");
}

// Tutup Modal
document.getElementById("closeModal").addEventListener("click", () => modal.classList.add("hidden"));
modal.addEventListener("click", (e) => {
    if (e.target === modal) modal.classList.add("hidden");
});

// Interaksi Navbar
document.querySelectorAll(".nav-link[data-menu]").forEach(link => {
    link.addEventListener("click", function(e) {
        e.preventDefault();
        document.querySelectorAll(".nav-link").forEach(l => l.classList.remove("active"));
        this.classList.add("active");
        showToast(`Membuka menu: ${this.getAttribute("data-menu")}`);
    });
});

document.getElementById("btnLogout").addEventListener("click", function(e) {
    e.preventDefault();
    showToast("Sesi berakhir. Sampai jumpa lagi!");
});

// Render awal saat halaman dibuka
renderTable();