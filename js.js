      lucide.createIcons();

        // State
        let files = [
            {
                id: '1',
                name: 'profile-picture.jpg',
                type: 'image/jpeg',
                size: 2450000,
                progress: 100,
                uploaded: true,
                date: new Date()
            },
            {
                id: '2',
                name: 'document.pdf',
                type: 'application/pdf',
                size: 1200000,
                progress: 100,
                uploaded: true,
                date: new Date()
            },
            {
                id: '3',
                name: 'project.zip',
                type: 'application/zip',
                size: 5600000,
                progress: 100,
                uploaded: true,
                date: new Date()
            }
        ];

        let currentFilter = 'all';
        const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB
        const TOTAL_STORAGE = 100 * 1024 * 1024; // 100MB

        // DOM elements
        const fileList = document.getElementById('fileList');
        const emptyState = document.getElementById('emptyState');
        const dropzone = document.getElementById('dropzone');
        const fileInput = document.getElementById('fileInput');
        const browseBtn = document.getElementById('browseBtn');
        const emptyUploadBtn = document.getElementById('emptyUploadBtn');
        const clearAllBtn = document.getElementById('clearAllBtn');
        const downloadAllBtn = document.getElementById('downloadAllBtn');
        const filterBtns = document.querySelectorAll('.filter-btn');

        // Stats elements
        const totalFilesSpan = document.getElementById('totalFiles');
        const imageCountSpan = document.getElementById('imageCount');
        const documentCountSpan = document.getElementById('documentCount');
        const archiveCountSpan = document.getElementById('archiveCount');
        const storageUsedSpan = document.getElementById('storageUsed');
        const storageTotalSpan = document.getElementById('storageTotal');

        // Set storage total
        storageTotalSpan.textContent = formatBytes(TOTAL_STORAGE);

        // Helper: format bytes
        function formatBytes(bytes, decimals = 2) {
            if (bytes === 0) return '0 Bytes';
            const k = 1024;
            const dm = decimals < 0 ? 0 : decimals;
            const sizes = ['Bytes', 'KB', 'MB', 'GB'];
            const i = Math.floor(Math.log(bytes) / Math.log(k));
            return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
        }

        // Get file icon based on type
        function getFileIcon(type) {
            if (type.startsWith('image/')) return 'image';
            if (type === 'application/pdf') return 'file-pdf';
            if (type.includes('word') || type.includes('document')) return 'file-text';
            if (type.includes('excel') || type.includes('sheet')) return 'file-spreadsheet';
            if (type.includes('zip') || type.includes('rar') || type.includes('archive')) return 'archive';
            return 'file';
        }

        // Get file category
        function getFileCategory(type) {
            if (type.startsWith('image/')) return 'image';
            if (type === 'application/pdf' || type.includes('word') || type.includes('document')) return 'document';
            if (type.includes('zip') || type.includes('rar') || type.includes('archive')) return 'archive';
            return 'other';
        }

        // Get file color class
        function getFileColorClass(type) {
            if (type.startsWith('image/')) return 'file-icon-image';
            if (type === 'application/pdf') return 'file-icon-pdf';
            if (type.includes('word')) return 'file-icon-word';
            if (type.includes('excel')) return 'file-icon-excel';
            if (type.includes('zip') || type.includes('rar')) return 'file-icon-zip';
            return 'file-icon-default';
        }

        // Update stats
        const updateStats = () => {
            const total = files.length;
            const images = files.filter(f => f.type.startsWith('image/')).length;
            const documents = files.filter(f => f.type === 'application/pdf' || f.type.includes('word') || f.type.includes('document')).length;
            const archives = files.filter(f => f.type.includes('zip') || f.type.includes('rar') || f.type.includes('archive')).length;
            
            const totalSize = files.reduce((acc, file) => acc + file.size, 0);
            
            totalFilesSpan.textContent = total;
            imageCountSpan.textContent = images;
            documentCountSpan.textContent = documents;
            archiveCountSpan.textContent = archives;
            storageUsedSpan.textContent = formatBytes(totalSize);
        };

        // Filter files
        const getFilteredFiles = () => {
            switch(currentFilter) {
                case 'images':
                    return files.filter(f => f.type.startsWith('image/'));
                case 'documents':
                    return files.filter(f => f.type === 'application/pdf' || f.type.includes('word') || f.type.includes('document'));
                case 'archives':
                    return files.filter(f => f.type.includes('zip') || f.type.includes('rar') || f.type.includes('archive'));
                default:
                    return files;
            }
        };

        // Simulate file upload
        const simulateUpload = (file) => {
            return new Promise((resolve) => {
                let progress = 0;
                const interval = setInterval(() => {
                    progress += Math.random() * 30;
                    if (progress >= 100) {
                        progress = 100;
                        clearInterval(interval);
                        resolve();
                    }
                    
                    const fileIndex = files.findIndex(f => f.id === file.id);
                    if (fileIndex !== -1) {
                        files[fileIndex].progress = Math.min(progress, 100);
                        renderFiles();
                    }
                }, 200);
            });
        };

        // Handle file upload
        const handleFiles = (selectedFiles) => {
            for (let i = 0; i < selectedFiles.length; i++) {
                const file = selectedFiles[i];
                
                // Check file size
                if (file.size > MAX_FILE_SIZE) {
                    alert(`File ${file.name} exceeds 10MB limit`);
                    continue;
                }

                // Check total storage
                const totalSize = files.reduce((acc, f) => acc + f.size, 0);
                if (totalSize + file.size > TOTAL_STORAGE) {
                    alert('Storage limit exceeded (100MB)');
                    break;
                }

                const newFile = {
                    id: Date.now().toString() + i,
                    name: file.name,
                    type: file.type || 'application/octet-stream',
                    size: file.size,
                    progress: 0,
                    uploaded: false,
                    date: new Date(),
                    file: file
                };

                files.push(newFile);
                renderFiles();

                // Simulate upload
                simulateUpload(newFile).then(() => {
                    const fileIndex = files.findIndex(f => f.id === newFile.id);
                    if (fileIndex !== -1) {
                        files[fileIndex].uploaded = true;
                        renderFiles();
                    }
                });
            }
        };

        // Render files
        const renderFiles = () => {
            const filteredFiles = getFilteredFiles();
            
            if (filteredFiles.length === 0) {
                fileList.classList.add('hidden');
                emptyState.classList.remove('hidden');
                lucide.createIcons();
                updateStats();
                return;
            }

            fileList.classList.remove('hidden');
            emptyState.classList.add('hidden');

            let html = '';
            filteredFiles.forEach(file => {
                const icon = getFileIcon(file.type);
                const colorClass = getFileColorClass(file.type);
                const category = getFileCategory(file.type);
                const progress = file.progress || 0;

                html += `
                    <div class="file-item p-4" data-id="${file.id}">
                        <div class="col-span-5 flex items-center gap-3">
                            <i data-lucide="${icon}" class="w-5 h-5 ${colorClass}"></i>
                            <div class="flex-1 min-w-0">
                                <p class="text-sm font-medium truncate">${escapeHtml(file.name)}</p>
                                <p class="text-xs text-muted-foreground">${file.date.toLocaleDateString()}</p>
                            </div>
                        </div>
                        <div class="col-span-2">
                            <span class="type-badge bg-${colorClass.includes('image') ? 'emerald' : colorClass.includes('pdf') ? 'red' : 'slate'}-50 text-${colorClass.includes('image') ? 'emerald' : colorClass.includes('pdf') ? 'red' : 'slate'}-700">
                                ${category}
                            </span>
                        </div>
                        <div class="col-span-2 text-sm">${formatBytes(file.size)}</div>
                        <div class="col-span-2">
                            <div class="file-progress w-full">
                                <div class="file-progress-bar" style="width: ${progress}%"></div>
                            </div>
                        </div>
                        <div class="col-span-1 flex justify-end">
                            <button class="delete-file p-1.5 rounded-md hover:bg-destructive/10 text-muted-foreground hover:text-destructive transition-colors" data-id="${file.id}">
                                <i data-lucide="x" class="w-4 h-4"></i>
                            </button>
                        </div>
                    </div>
                `;
            });

            fileList.innerHTML = html;
            lucide.createIcons();
            attachFileEvents();
            updateStats();
        };

        // Helper: escape HTML
        const escapeHtml = (text) => {
            const div = document.createElement('div');
            div.textContent = text;
            return div.innerHTML;
        };

        // Attach events to file elements
        const attachFileEvents = () => {
            document.querySelectorAll('.delete-file').forEach(btn => {
                btn.addEventListener('click', (e) => {
                    const id = e.currentTarget.dataset.id;
                    files = files.filter(f => f.id !== id);
                    renderFiles();
                });
            });
        };

        // Clear all files
        const clearAll = () => {
            if (confirm('Are you sure you want to delete all files?')) {
                files = [];
                renderFiles();
            }
        };

        // Download all files (simulated)
        const downloadAll = () => {
            if (files.length === 0) {
                alert('No files to download');
                return;
            }
            alert('Download started (simulated)');
        };

        // Event listeners
        browseBtn.addEventListener('click', () => fileInput.click());
        emptyUploadBtn.addEventListener('click', () => fileInput.click());

        fileInput.addEventListener('change', (e) => {
            handleFiles(Array.from(e.target.files));
            fileInput.value = ''; // Reset input
        });

        // Drag and drop handlers
        dropzone.addEventListener('dragover', (e) => {
            e.preventDefault();
            dropzone.classList.add('dragover');
        });

        dropzone.addEventListener('dragleave', () => {
            dropzone.classList.remove('dragover');
        });

        dropzone.addEventListener('drop', (e) => {
            e.preventDefault();
            dropzone.classList.remove('dragover');
            handleFiles(Array.from(e.dataTransfer.files));
        });

        dropzone.addEventListener('click', () => fileInput.click());

        // Filter event listeners
        filterBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                filterBtns.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                currentFilter = btn.dataset.filter;
                renderFiles();
            });
        });

        // Action buttons
        clearAllBtn.addEventListener('click', clearAll);
        downloadAllBtn.addEventListener('click', downloadAll);

        // Initial render
        renderFiles();