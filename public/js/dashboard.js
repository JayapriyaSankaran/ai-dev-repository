let selectedFile = null;
let downloadUrl = null;

const uploadArea = document.getElementById('uploadArea');
const csvFileInput = document.getElementById('csvFile');
const fileInfo = document.getElementById('fileInfo');
const fileName = document.getElementById('fileName');
const fileSize = document.getElementById('fileSize');
const processBtn = document.getElementById('processBtn');
const clearBtn = document.getElementById('clearBtn');
const loading = document.getElementById('loading');
const loadingText = document.getElementById('loadingText');
const progressSection = document.getElementById('progressSection');
const progressFill = document.getElementById('progressFill');
const progressText = document.getElementById('progressText');
const statusMessage = document.getElementById('statusMessage');
const resultsPreview = document.getElementById('resultsPreview');
const previewTable = document.getElementById('previewTable');
const downloadSection = document.getElementById('downloadSection');
const downloadBtn = document.getElementById('downloadBtn');
const downloadSampleBtn = document.getElementById('downloadSampleBtn');

// Upload area click
uploadArea.addEventListener('click', () => {
    csvFileInput.click();
});

// File input change
csvFileInput.addEventListener('change', (e) => {
    if (e.target.files.length > 0) {
        handleFileSelect(e.target.files[0]);
    }
});

// Drag and drop
uploadArea.addEventListener('dragover', (e) => {
    e.preventDefault();
    uploadArea.classList.add('dragover');
});

uploadArea.addEventListener('dragleave', () => {
    uploadArea.classList.remove('dragover');
});

uploadArea.addEventListener('drop', (e) => {
    e.preventDefault();
    uploadArea.classList.remove('dragover');

    if (e.dataTransfer.files.length > 0) {
        const file = e.dataTransfer.files[0];
        if (file.type === 'text/csv' || file.name.endsWith('.csv')) {
            handleFileSelect(file);
        } else {
            showStatus('Please drop a valid CSV file', 'error');
        }
    }
});

function handleFileSelect(file) {
    selectedFile = file;
    fileName.textContent = `📄 ${file.name}`;
    fileSize.textContent = `Size: ${(file.size / 1024).toFixed(2)} KB`;
    fileInfo.classList.add('show');
    processBtn.disabled = false;
}

function formatFileSize(bytes) {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i];
}

// Process button
processBtn.addEventListener('click', async () => {
    if (!selectedFile) {
        showStatus('Please select a CSV file first', 'error');
        return;
    }

    const formData = new FormData();
    formData.append('csvFile', selectedFile);

    processBtn.disabled = true;
    loading.classList.add('show');
    progressSection.classList.add('show');
    statusMessage.classList.remove('show');
    resultsPreview.classList.remove('show');
    downloadSection.classList.remove('show');

    try {
        const response = await fetch('/api/process-csv', {
            method: 'POST',
            body: formData
        });

        if (!response.ok) {
            throw new Error('Processing failed');
        }

        // Handle Server-Sent Events (streaming response)
        const reader = response.body.getReader();
        const decoder = new TextDecoder();
        let results = [];
        let downloadFileName = null;

        while (true) {
            const { done, value } = await reader.read();
            if (done) break;

            const text = decoder.decode(value);
            const lines = text.split('\n');

            for (const line of lines) {
                if (line.startsWith('data: ')) {
                    try {
                        const data = JSON.parse(line.slice(6));

                        if (data.progress !== undefined) {
                            // Update progress
                            progressFill.style.width = data.progress + '%';
                            progressText.textContent = `Progress: ${data.progress}% (${data.current}/${data.total})`;
                        }

                        if (data.completed) {
                            // Processing complete
                            results = data.results || [];
                            downloadFileName = data.downloadFileName;

                            // Show success message
                            const successCount = results.filter(r => r.status === 'Success').length;
                            showStatus(
                                `✅ Processing complete! ${successCount}/${results.length} records processed successfully.`,
                                'success'
                            );

                            // Show preview
                            if (results && results.length > 0) {
                                displayPreview(results);
                                resultsPreview.classList.add('show');
                            }

                            // Setup download
                            if (downloadFileName) {
                                downloadUrl = `/download/${downloadFileName}`;
                                downloadSection.classList.add('show');
                            }

                            // Complete progress
                            progressFill.style.width = '100%';
                            progressText.textContent = 'Progress: 100% - Complete!';
                        }
                    } catch (e) {
                        console.error('Error parsing stream data:', e);
                    }
                }
            }
        }

    } catch (error) {
        console.error('Error:', error);
        showStatus(`❌ Error: ${error.message}`, 'error');
        progressFill.style.width = '0%';
        progressText.textContent = 'Progress: Failed';
    } finally {
        loading.classList.remove('show');
        processBtn.disabled = false;
    }
});

function displayPreview(data) {
    const tbody = previewTable.querySelector('tbody');
    tbody.innerHTML = '';

    // Limit preview to first 5 rows
    const previewData = data.slice(0, 5);
    
    previewData.forEach(row => {
        const tr = document.createElement('tr');
        const statusClass = row.status === 'Success' ? 'badge-success' : 'badge-error';
        tr.innerHTML = `
            <td>${escapeHtml(row.ID)}</td>
            <td>${escapeHtml(row.Name)}</td>
            <td>${escapeHtml(row.generatedNumber || '-')}</td>
            <td><span class="status-badge ${statusClass}">${escapeHtml(row.status)}</span></td>
        `;
        tbody.appendChild(tr);
    });
}

function showStatus(message, type) {
    statusMessage.textContent = message;
    statusMessage.className = `status-message show status-${type}`;
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Download button
downloadBtn.addEventListener('click', () => {
    if (downloadUrl) {
        window.location.href = downloadUrl;
    }
});

// Clear button
clearBtn.addEventListener('click', () => {
    selectedFile = null;
    downloadUrl = null;
    csvFileInput.value = '';
    fileInfo.classList.remove('show');
    processBtn.disabled = true;
    loading.classList.remove('show');
    progressSection.classList.remove('show');
    statusMessage.classList.remove('show');
    resultsPreview.classList.remove('show');
    downloadSection.classList.remove('show');
    progressFill.style.width = '0%';
    progressText.textContent = 'Progress: 0%';
});

// Download sample CSV
downloadSampleBtn.addEventListener('click', (e) => {
    e.preventDefault();
    window.location.href = '/download/dummy-data.csv';
});

// Allow Enter key to process
document.addEventListener('keypress', (e) => {
    if (e.key === 'Enter' && !processBtn.disabled) {
        processBtn.click();
    }
});
