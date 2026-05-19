var app = new Vue({
    el: '#app',
    data: {
        pengirimanList: [
            { kode: "REG", nama: "Reguler (3-5 hari)" },
            { kode: "EXP", nama: "Ekspres (1-2 hari)" }
        ],
        paket: [
            { kode: "PAKET-UT-001", nama: "PAKET IPS Dasar", isi: ["EKMA4116", "EKMA4115"], harga: 120000 },
            { kode: "PAKET-UT-002", nama: "PAKET IPA Dasar", isi: ["BIOL4201", "FISIP4001"], harga: 140000 }
        ],
        // Dummy data tracking
        tracking: {
            "DO2025-001": {
                nim: "123456789",
                nama: "Rina Wulandari",
                status: "Dalam Perjalanan",
                ekspedisi: "JNE Reguler (3-5 hari)",
                tanggalKirim: "2025-08-25",
                paket: "PAKET-UT-001",
                total: 120000,
                perjalanan: [
                    { waktu: "2025-08-25 10:12:20", keterangan: "Penerimaan di Loket: TANGSEL" },
                    { waktu: "2025-08-25 14:07:56", keterangan: "Tiba di Hub: JAKSEL" }
                ]
            }
        },

        // Form Data
        formData: {
            noDO: "",
            nim: "",
            nama: "",
            ekspedisi: "",
            paketKode: "",
            tanggalKirim: "",
            total: 0
        },
        errors: {}
    },
    computed: {
        // Mendapatkan detail paket yang dipilih
        selectedPaketDetail: function () {
            if (!this.formData.paketKode) return null;
            return this.paket.find(p => p.kode === this.formData.paketKode);
        }
    },
    watch: {
        // Watcher 1: Mengubah total harga otomatis ketika paket dipilih
        'formData.paketKode': function (newKode) {
            let selected = this.paket.find(p => p.kode === newKode);
            if (selected) {
                this.formData.total = selected.harga;
            } else {
                this.formData.total = 0;
            }
        },
        // Watcher 2: Memantau perubahan pada nama mahasiswa (opsional: capital case)
        'formData.nama': function (newVal) {
            // Bisa menambahkan logika otomatis di sini
            if (newVal && newVal.length > 50) {
                console.log("Peringatan: Nama terlalu panjang");
            }
        }
    },
    methods: {
        generateNoDO: function () {
            let year = new Date().getFullYear();
            // Menghitung jumlah DO yang ada
            let currentKeys = Object.keys(this.tracking);
            // Mencari urutan terakhir (asumsi format DO[Tahun]-[sequence])
            let seq = currentKeys.length + 1;
            let seqStr = seq.toString().padStart(3, '0');
            this.formData.noDO = `DO${year}-${seqStr}`;
        },
        validasiForm: function () {
            this.errors = {};
            let isValid = true;

            if (!this.formData.nim) {
                this.errors.nim = "NIM wajib diisi";
                isValid = false;
            } else if (!/^\d+$/.test(this.formData.nim)) {
                this.errors.nim = "NIM harus berupa angka";
                isValid = false;
            }

            if (!this.formData.nama) {
                this.errors.nama = "Nama wajib diisi";
                isValid = false;
            }

            if (!this.formData.tanggalKirim) {
                this.errors.tanggalKirim = "Tanggal Kirim wajib diisi";
                isValid = false;
            }

            if (!this.formData.ekspedisi) {
                this.errors.ekspedisi = "Ekspedisi wajib dipilih";
                isValid = false;
            }

            if (!this.formData.paketKode) {
                this.errors.paketKode = "Paket wajib dipilih";
                isValid = false;
            }

            return isValid;
        },
        simpanDO: function () {
            if (this.validasiForm()) {
                // Menambahkan data baru ke objek tracking
                let newDO = {
                    nim: this.formData.nim,
                    nama: this.formData.nama,
                    status: "Diproses",
                    ekspedisi: this.formData.ekspedisi,
                    tanggalKirim: this.formData.tanggalKirim,
                    paket: this.formData.paketKode,
                    total: this.formData.total,
                    perjalanan: [
                        {
                            waktu: new Date().toLocaleString('id-ID'),
                            keterangan: "Pesanan dibuat dan sedang diproses"
                        }
                    ]
                };

                // Karena kita menambah properti baru di object, gunakan Vue.set agar reaktif
                this.$set(this.tracking, this.formData.noDO, newDO);

                alert(`Delivery Order berhasil dibuat dengan Nomor: ${this.formData.noDO}`);
                this.resetForm();
                this.generateNoDO(); // Siapkan no DO berikutnya
            }
        },
        resetForm: function () {
            this.errors = {};
            this.formData.nim = "";
            this.formData.nama = "";
            this.formData.ekspedisi = "";
            this.formData.paketKode = "";
            this.formData.tanggalKirim = new Date().toISOString().split('T')[0]; // Set default hari ini
            this.formData.total = 0;
        }
    },
    mounted: function () {
        this.resetForm();
        this.generateNoDO();
    }
});
