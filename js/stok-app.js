var app = new Vue({
    el: '#app',
    data: {
        upbjjList: ["Jakarta", "Surabaya", "Makassar", "Padang", "Denpasar"],
        kategoriList: ["MK Wajib", "MK Pilihan", "Praktikum", "Problem-Based"],
        stok: [
            {
                kode: "EKMA4116",
                judul: "Pengantar Manajemen",
                kategori: "MK Wajib",
                upbjj: "Jakarta",
                lokasiRak: "R1-A3",
                harga: 65000,
                qty: 28,
                safety: 20,
                catatanHTML: "<em>Edisi 2024, cetak ulang</em>"
            },
            {
                kode: "EKMA4115",
                judul: "Pengantar Akuntansi",
                kategori: "MK Wajib",
                upbjj: "Jakarta",
                lokasiRak: "R1-A4",
                harga: 60000,
                qty: 7,
                safety: 15,
                catatanHTML: "<strong>Cover baru</strong>"
            },
            {
                kode: "BIOL4201",
                judul: "Biologi Umum (Praktikum)",
                kategori: "Praktikum",
                upbjj: "Surabaya",
                lokasiRak: "R3-B2",
                harga: 80000,
                qty: 12,
                safety: 10,
                catatanHTML: "Butuh <u>pendingin</u> untuk kit basah"
            },
            {
                kode: "FISIP4001",
                judul: "Dasar-Dasar Sosiologi",
                kategori: "MK Pilihan",
                upbjj: "Makassar",
                lokasiRak: "R2-C1",
                harga: 55000,
                qty: 2,
                safety: 8,
                catatanHTML: "Stok <i>menipis</i>, prioritaskan reorder"
            }
        ],
        // State Filter dan Sort
        filterUpbjj: "",
        filterKategori: "",
        sortBy: "judul",
        filterReorder: false,

        // Form Data
        isEditing: false,
        formData: {
            kode: "",
            judul: "",
            kategori: "",
            upbjj: "",
            lokasiRak: "",
            harga: 0,
            qty: 0,
            safety: 0,
            catatanHTML: ""
        },
        errors: {}
    },
    computed: {
        filteredAndSortedStok: function () {
            // 1. Filter Data
            let result = this.stok.filter(item => {
                let matchUpbjj = true;
                let matchKategori = true;
                let matchReorder = true;

                if (this.filterUpbjj !== "") {
                    matchUpbjj = item.upbjj === this.filterUpbjj;
                }

                if (this.filterKategori !== "") {
                    matchKategori = item.kategori === this.filterKategori;
                }

                if (this.filterReorder) {
                    matchReorder = item.qty < item.safety; // Mencakup juga qty == 0
                }

                return matchUpbjj && matchKategori && matchReorder;
            });

            // 2. Sort Data
            result.sort((a, b) => {
                if (this.sortBy === "judul") {
                    return a.judul.localeCompare(b.judul);
                } else if (this.sortBy === "stok") {
                    return a.qty - b.qty;
                } else if (this.sortBy === "harga") {
                    return a.harga - b.harga;
                }
                return 0;
            });

            return result;
        }
    },
    watch: {
        // Watcher 1: Mereset filter kategori jika UPBJJ diubah
        filterUpbjj: function (newVal, oldVal) {
            if (newVal === "") {
                this.filterKategori = "";
            }
        },
        // Watcher 2: Memantau qty saat form diisi, jika 0 tampilkan peringatan
        'formData.qty': function (newQty) {
            if (newQty === 0 && this.formData.kode !== "") {
                console.log("Peringatan: Stok di set ke 0 untuk " + this.formData.kode);
            }
        }
    },
    methods: {
        resetFilters: function () {
            this.filterUpbjj = "";
            this.filterKategori = "";
            this.sortBy = "judul";
            this.filterReorder = false;
        },
        validasiForm: function () {
            this.errors = {};
            let isValid = true;

            if (!this.formData.kode) {
                this.errors.kode = "Kode Mata Kuliah wajib diisi";
                isValid = false;
            }
            if (!this.formData.judul) {
                this.errors.judul = "Judul Mata Kuliah wajib diisi";
                isValid = false;
            }
            if (!this.formData.kategori) {
                this.errors.kategori = "Kategori wajib dipilih";
                isValid = false;
            }
            if (!this.formData.upbjj) {
                this.errors.upbjj = "UPBJJ wajib dipilih";
                isValid = false;
            }
            if (!this.formData.lokasiRak) {
                this.errors.lokasiRak = "Lokasi Rak wajib diisi";
                isValid = false;
            }
            if (this.formData.harga <= 0) {
                this.errors.harga = "Harga harus lebih dari 0";
                isValid = false;
            }
            if (this.formData.qty < 0) {
                this.errors.qty = "Stok tidak boleh negatif";
                isValid = false;
            }
            if (this.formData.safety < 0) {
                this.errors.safety = "Safety Stok tidak boleh negatif";
                isValid = false;
            }

            return isValid;
        },
        simpanData: function () {
            if (this.validasiForm()) {
                if (this.isEditing) {
                    // Update data
                    let index = this.stok.findIndex(item => item.kode === this.formData.kode);
                    if (index !== -1) {
                        // Menggunakan Vue.set atau splice agar reaktif
                        this.stok.splice(index, 1, Object.assign({}, this.formData));
                        alert("Data berhasil diubah!");
                    }
                } else {
                    // Cek duplikasi kode
                    let exists = this.stok.find(item => item.kode === this.formData.kode);
                    if (exists) {
                        this.errors.kode = "Kode Mata Kuliah sudah ada!";
                        return;
                    }
                    // Tambah data baru
                    this.stok.push(Object.assign({}, this.formData));
                    alert("Data berhasil ditambahkan!");
                }
                this.resetForm();
            }
        },
        editItem: function (item) {
            this.isEditing = true;
            // Salin data ke form
            this.formData = Object.assign({}, item);
        },
        batalEdit: function () {
            this.resetForm();
        },
        resetForm: function () {
            this.isEditing = false;
            this.errors = {};
            this.formData = {
                kode: "",
                judul: "",
                kategori: "",
                upbjj: "",
                lokasiRak: "",
                harga: 0,
                qty: 0,
                safety: 0,
                catatanHTML: ""
            };
        }
    }
});
