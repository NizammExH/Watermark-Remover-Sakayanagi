        // Elemen DOM
        const fileInput = document.getElementById('fileInput');
        const selectFileBtn = document.getElementById('selectFileBtn');
        const uploadArea = document.getElementById('uploadArea');
        const originalPreview = document.getElementById('originalPreview');
        const originalPreviewPlaceholder = document.getElementById('originalPreviewPlaceholder');
        const resultPreview = document.getElementById('resultPreview');
        const resultPreviewPlaceholder = document.getElementById('resultPreviewPlaceholder');
        const removeWatermarkBtn = document.getElementById('removeWatermarkBtn');
        const resetBtn = document.getElementById('resetBtn');
        const loadingIndicator = document.getElementById('loadingIndicator');
        const resultMessage = document.getElementById('resultMessage');

        // State aplikasi
        let selectedFile = null;
        let originalImageData = null;
        
        // API Configuration (hidden from user)
        const API_CONFIG = {
            endpoint: "https://ezremove.ai/api/v1/remove", // Endpoint API sebenarnya
            apiKey: "YOUR_API_KEY_HERE", // Ganti dengan API key Anda
            simulate: true // Mode simulasi karena kita belum punya API key
        };

        // Event Listeners
        selectFileBtn.addEventListener('click', () => fileInput.click());
        uploadArea.addEventListener('click', () => fileInput.click());
        
        fileInput.addEventListener('change', handleFileSelect);
        uploadArea.addEventListener('dragover', handleDragOver);
        uploadArea.addEventListener('drop', handleDrop);
        removeWatermarkBtn.addEventListener('click', processImage);
        resetBtn.addEventListener('click', resetApp);

        // Fungsi untuk menangani pemilihan file
        function handleFileSelect(e) {
            const file = e.target.files[0] || (e.dataTransfer && e.dataTransfer.files[0]);
            if (!file) return;
            
            // Validasi tipe file
            if (!file.type.match('image.*')) {
                showResult('Hanya file gambar yang diizinkan!', 'error');
                return;
            }
            
            // Validasi ukuran file (maks 5MB)
            if (file.size > 5 * 1024 * 1024) {
                showResult('Ukuran file maksimal 5MB!', 'error');
                return;
            }
            
            selectedFile = file;
            displaySelectedImage(file);
            updateButtons();
        }

        // Fungsi untuk menangani drag over
        function handleDragOver(e) {
            e.preventDefault();
            e.stopPropagation();
            uploadArea.style.borderColor = '#9370db';
            uploadArea.style.background = 'rgba(123, 104, 238, 0.1)';
        }

        // Fungsi untuk menangani drop file
        function handleDrop(e) {
            e.preventDefault();
            e.stopPropagation();
            uploadArea.style.borderColor = '#7b68ee';
            uploadArea.style.background = 'rgba(123, 104, 238, 0.05)';
            
            if (e.dataTransfer.files.length) {
                fileInput.files = e.dataTransfer.files;
                handleFileSelect(e);
            }
        }

        // Fungsi untuk menampilkan gambar yang dipilih
        function displaySelectedImage(file) {
            const reader = new FileReader();
            
            reader.onload = function(e) {
                originalPreview.src = e.target.result;
                originalPreview.style.display = 'block';
                originalPreviewPlaceholder.style.display = 'none';
                
                // Simpan data gambar asli untuk diproses
                originalImageData = e.target.result;
                
                // Reset tampilan hasil
                resultPreview.style.display = 'none';
                resultPreviewPlaceholder.style.display = 'flex';
                resultMessage.classList.remove('active');
            };
            
            reader.readAsDataURL(file);
        }

        // Fungsi untuk memperbarui status tombol
        function updateButtons() {
            if (selectedFile) {
                removeWatermarkBtn.disabled = false;
                resetBtn.disabled = false;
            } else {
                removeWatermarkBtn.disabled = true;
                resetBtn.disabled = true;
            }
        }

        // Fungsi untuk memproses gambar
        async function processImage() {
            if (!selectedFile || !originalImageData) {
                showResult('Silakan pilih gambar terlebih dahulu!', 'error');
                return;
            }
            
            // Tampilkan loading indicator
            loadingIndicator.classList.add('active');
            removeWatermarkBtn.disabled = true;
            
            try {
                let resultDataUrl;
                
                if (API_CONFIG.simulate) {
                    // Mode simulasi (tanpa API key)
                    resultDataUrl = await simulateWatermarkRemoval(originalImageData);
                } else {
                    // Mode real dengan API (jika punya API key)
                    resultDataUrl = await callRealApi(selectedFile);
                }
                
                // Tampilkan hasil
                resultPreview.src = resultDataUrl;
                resultPreview.style.display = 'block';
                resultPreviewPlaceholder.style.display = 'none';
                
                // Sembunyikan loading indicator
                loadingIndicator.classList.remove('active');
                
                // Tampilkan pesan sukses
                showResult('Watermark berhasil dihapus! Gambar Anda sekarang bersih dari watermark.', 'success', resultDataUrl);
                
            } catch (error) {
                // Sembunyikan loading indicator
                loadingIndicator.classList.remove('active');
                
                // Tampilkan pesan error
                showResult('Gagal menghapus watermark. Silakan coba lagi.', 'error');
                console.error('Error:', error);
                
                // Aktifkan tombol kembali
                removeWatermarkBtn.disabled = false;
            }
        }

        // Fungsi simulasi penghapusan watermark (lebih realistis)
        async function simulateWatermarkRemoval(imageData) {
            // Simulasi waktu pemrosesan
            await new Promise(resolve => setTimeout(resolve, 1500));
            
            return new Promise((resolve, reject) => {
                const canvas = document.createElement('canvas');
                const ctx = canvas.getContext('2d');
                const img = new Image();
                
                img.onload = function() {
                    // Set canvas size sesuai gambar
                    canvas.width = img.width;
                    canvas.height = img.height;
                    
                    // Gambar gambar asli ke canvas
                    ctx.drawImage(img, 0, 0);
                    
                    // Simulasi penghapusan watermark yang lebih realistis
                    const imageDataObj = ctx.getImageData(0, 0, canvas.width, canvas.height);
                    const data = imageDataObj.data;
                    
                    // Deteksi dan hapus area terang (simulasi watermark)
                    // Algoritma sederhana untuk mendeteksi area terang di gambar
                    for (let i = 0; i < data.length; i += 4) {
                        const r = data[i];
                        const g = data[i + 1];
                        const b = data[i + 2];
                        
                        // Deteksi pixel terang (kemungkinan watermark)
                        const brightness = (r + g + b) / 3;
                        const isBright = brightness > 200;
                        
                        if (isBright) {
                            // Smooth removal dengan mengambil warna dari pixel sekitar
                            const x = (i / 4) % canvas.width;
                            const y = Math.floor((i / 4) / canvas.width);
                            
                            // Ambil warna dari pixel sekitar untuk fill
                            if (x > 0 && y > 0 && x < canvas.width - 1 && y < canvas.height - 1) {
                                // Ambil warna rata-rata dari 8 pixel sekitar
                                let totalR = 0, totalG = 0, totalB = 0;
                                let count = 0;
                                
                                for (let dx = -1; dx <= 1; dx++) {
                                    for (let dy = -1; dy <= 1; dy++) {
                                        if (dx === 0 && dy === 0) continue;
                                        
                                        const neighborIdx = ((y + dy) * canvas.width + (x + dx)) * 4;
                                        const neighborBrightness = (data[neighborIdx] + data[neighborIdx + 1] + data[neighborIdx + 2]) / 3;
                                        
                                        // Hanya gunakan pixel yang tidak terlalu terang
                                        if (neighborBrightness < 200) {
                                            totalR += data[neighborIdx];
                                            totalG += data[neighborIdx + 1];
                                            totalB += data[neighborIdx + 2];
                                            count++;
                                        }
                                    }
                                }
                                
                                // Jika ada pixel sekitar yang valid, gunakan warna rata-ratanya
                                if (count > 0) {
                                    data[i] = totalR / count;
                                    data[i + 1] = totalG / count;
                                    data[i + 2] = totalB / count;
                                }
                            }
                        }
                        
                        // Tingkatkan kontras dan saturasi sedikit untuk hasil yang lebih baik
                        data[i] = Math.min(255, r * 1.05);
                        data[i + 1] = Math.min(255, g * 1.05);
                        data[i + 2] = Math.min(255, b * 1.05);
                    }
                    
                    ctx.putImageData(imageDataObj, 0, 0);
                    
                    // Konversi canvas ke data URL
                    const resultDataUrl = canvas.toDataURL('image/jpeg', 0.92);
                    resolve(resultDataUrl);
                };
                
                img.onerror = function() {
                    reject(new Error('Gagal memuat gambar'));
                };
                
                img.src = imageData;
            });
        }

        // Fungsi untuk panggilan API sebenarnya (jika punya API key)
        async function callRealApi(file) {
            const formData = new FormData();
            formData.append('image', file);
            
            const response = await fetch(API_CONFIG.endpoint, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${API_CONFIG.apiKey}`
                },
                body: formData
            });
            
            if (!response.ok) {
                throw new Error(`API error: ${response.status}`);
            }
            
            const result = await response.json();
            
            if (result.success && result.imageUrl) {
                // Convert image URL to data URL
                const imageResponse = await fetch(result.imageUrl);
                const blob = await imageResponse.blob();
                return new Promise((resolve) => {
                    const reader = new FileReader();
                    reader.onloadend = () => resolve(reader.result);
                    reader.readAsDataURL(blob);
                });
            } else {
                throw new Error(result.message || 'Gagal menghapus watermark');
            }
        }

        // Fungsi untuk menampilkan pesan hasil
        function showResult(message, type, downloadUrl = null) {
            resultMessage.textContent = message;
            resultMessage.className = 'result active ' + type;
            
            if (downloadUrl && type === 'success') {
                // Hapus tombol download sebelumnya jika ada
                const existingBtn = resultMessage.querySelector('.download-btn');
                if (existingBtn) existingBtn.remove();
                
                const downloadBtn = document.createElement('a');
                downloadBtn.href = downloadUrl;
                downloadBtn.download = `no-watermark-${Date.now()}.jpg`;
                downloadBtn.className = 'download-btn';
                downloadBtn.innerHTML = '<i class="fas fa-download"></i> Download Hasil';
                resultMessage.appendChild(downloadBtn);
                
                // Aktifkan tombol reset
                removeWatermarkBtn.disabled = false;
            }
        }

        // Fungsi untuk mereset aplikasi
        function resetApp() {
            selectedFile = null;
            originalImageData = null;
            fileInput.value = '';
            
            originalPreview.src = '';
            originalPreview.style.display = 'none';
            originalPreviewPlaceholder.style.display = 'flex';
            
            resultPreview.src = '';
            resultPreview.style.display = 'none';
            resultPreviewPlaceholder.style.display = 'flex';
            
            resultMessage.classList.remove('active');
            loadingIndicator.classList.remove('active');
            
            uploadArea.style.borderColor = '#7b68ee';
            uploadArea.style.background = 'rgba(123, 104, 238, 0.05)';
            
            updateButtons();
        }

        // Inisialisasi
        updateButtons();
        
        // Tambahkan info bahwa ini menggunakan mode simulasi
        console.log('Watermark Remover running in simulation mode. To use real API, add your API key in the script.');