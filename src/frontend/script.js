// State Management
let selectedFiles = [];
let isProcessing = false;

// DOM Elements
const dropZone = document.getElementById('dropZone');
const fileInput = document.getElementById('fileInput');
const uploadIconWrapper = document.getElementById('uploadIconWrapper');
const uploadIcon = document.getElementById('uploadIcon');
const dropZoneText = document.getElementById('dropZoneText');
const selectedFilesContainer = document.getElementById('selectedFilesContainer');
const selectedFilesList = document.getElementById('selectedFilesList');
const fileCount = document.getElementById('fileCount');
const processBtn = document.getElementById('processBtn');
const processBtnText = document.getElementById('processBtnText');
const processingCard = document.getElementById('processingCard');
const errorCard = document.getElementById('errorCard');
const errorMessage = document.getElementById('errorMessage');
const resultsSection = document.getElementById('resultsSection');
const documentsContainer = document.getElementById('documentsContainer');
const validationCard = document.getElementById('validationCard');
const validationData = document.getElementById('validationData');
const summaryCard = document.getElementById('summaryCard');
const summaryText = document.getElementById('summaryText');
const emptyState = document.getElementById('emptyState');

// Event Listeners
dropZone.addEventListener('click', () => fileInput.click());
dropZone.addEventListener('dragenter', handleDrag);
dropZone.addEventListener('dragover', handleDrag);
dropZone.addEventListener('dragleave', handleDragLeave);
dropZone.addEventListener('drop', handleDrop);
fileInput.addEventListener('change', handleFileSelect);
processBtn.addEventListener('click', processDocuments);

// Drag and Drop Handlers
function handleDrag(e) {
    e.preventDefault();
    e.stopPropagation();
    dropZone.classList.add('drag-active');
}

function handleDragLeave(e) {
    e.preventDefault();
    e.stopPropagation();
    dropZone.classList.remove('drag-active');
}

function handleDrop(e) {
    e.preventDefault();
    e.stopPropagation();
    dropZone.classList.remove('drag-active');

    const files = Array.from(e.dataTransfer.files).filter(
        file => file.type === 'application/pdf' || file.type === 'text/plain'
    );

    if (files.length > 0) {
        addFiles(files);
    }
}

function handleFileSelect(e) {
    const files = Array.from(e.target.files);
    addFiles(files);
    // Reset input so same file can be selected again
    fileInput.value = '';
}

// File Management
function addFiles(files) {
    selectedFiles = [...selectedFiles, ...files];
    updateUI();
}

function removeFile(index) {
    selectedFiles = selectedFiles.filter((_, i) => i !== index);
    updateUI();
}

function updateUI() {
    // Update file count
    fileCount.textContent = selectedFiles.length;

    // Show/hide selected files container
    if (selectedFiles.length > 0) {
        selectedFilesContainer.style.display = 'block';
        emptyState.style.display = 'none';
        processBtn.disabled = false;
        renderFilesList();
    } else {
        selectedFilesContainer.style.display = 'none';
        if (!isProcessing && !resultsSection.style.display && !errorCard.style.display) {
            emptyState.style.display = 'block';
        }
        processBtn.disabled = true;
    }

    // Update button text
    const fileWord = selectedFiles.length === 1 ? 'Document' : 'Documents';
    processBtnText.textContent = `Process ${selectedFiles.length} ${fileWord}`;
}

function renderFilesList() {
    selectedFilesList.innerHTML = '';
    
    selectedFiles.forEach((file, index) => {
        const fileItem = document.createElement('div');
        fileItem.className = 'file-item';
        
        fileItem.innerHTML = `
            <div class="file-item-content">
                <div class="file-icon-wrapper">
                    <svg class="file-icon" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
                        <polyline points="14 2 14 8 20 8"></polyline>
                        <line x1="16" y1="13" x2="8" y2="13"></line>
                        <line x1="16" y1="17" x2="8" y2="17"></line>
                    </svg>
                </div>
                <div class="file-info">
                    <p class="file-name">${file.name}</p>
                    <p class="file-size">${(file.size / 1024).toFixed(1)} KB</p>
                </div>
            </div>
            <button class="btn-remove" onclick="removeFile(${index})" type="button">
                <svg class="remove-icon" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <line x1="18" y1="6" x2="6" y2="18"></line>
                    <line x1="6" y1="6" x2="18" y2="18"></line>
                </svg>
            </button>
        `;
        
        selectedFilesList.appendChild(fileItem);
    });
}

// Process Documents
async function processDocuments() {
    if (selectedFiles.length === 0 || isProcessing) return;

    isProcessing = true;
    processBtn.disabled = true;
    
    // Hide previous states
    errorCard.style.display = 'none';
    resultsSection.style.display = 'none';
    emptyState.style.display = 'none';
    
    // Show processing state
    processingCard.style.display = 'block';
    
    // Update button state
    processBtn.innerHTML = `
        <svg class="spinner icon-small" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <line x1="12" y1="2" x2="12" y2="6"></line>
            <line x1="12" y1="18" x2="12" y2="22"></line>
            <line x1="4.93" y1="4.93" x2="7.76" y2="7.76"></line>
            <line x1="16.24" y1="16.24" x2="19.07" y2="19.07"></line>
            <line x1="2" y1="12" x2="6" y2="12"></line>
            <line x1="18" y1="12" x2="22" y2="12"></line>
            <line x1="4.93" y1="19.07" x2="7.76" y2="16.24"></line>
            <line x1="16.24" y1="7.76" x2="19.07" y2="4.93"></line>
        </svg>
        <span>Processing Documents...</span>
    `;

    const formData = new FormData();
    selectedFiles.forEach(file => formData.append('files', file));

    try {
        const response = await fetch('/process/', {
            method: 'POST',
            body: formData
        });

        if (!response.ok) {
            throw new Error(`Server returned ${response.status}`);
        }

        const data = await response.json();
        displayResults(data);
    } catch (err) {
        displayError(err.message || 'An error occurred while processing documents');
    } finally {
        isProcessing = false;
        processingCard.style.display = 'none';
        
        // Reset button
        processBtn.innerHTML = `
            <svg class="icon-small" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
                <polyline points="14 2 14 8 20 8"></polyline>
                <line x1="16" y1="13" x2="8" y2="13"></line>
                <line x1="16" y1="17" x2="8" y2="17"></line>
            </svg>
            <span id="processBtnText">Process ${selectedFiles.length} ${selectedFiles.length === 1 ? 'Document' : 'Documents'}</span>
        `;
        
        if (selectedFiles.length > 0) {
            processBtn.disabled = false;
        }
    }
}

// Display Results
function displayResults(data) {
    resultsSection.style.display = 'block';
    errorCard.style.display = 'none';
    
    // Clear previous results
    documentsContainer.innerHTML = '';
    validationCard.style.display = 'none';
    summaryCard.style.display = 'none';

    // Display documents
    if (data.documents && data.documents.length > 0) {
        data.documents.forEach(doc => {
            const documentCard = createDocumentCard(doc);
            documentsContainer.appendChild(documentCard);
        });
    }

    // Display validation
    if (data.validation) {
        validationCard.style.display = 'block';
        validationData.textContent = JSON.stringify(data.validation, null, 2);
        
        // Update validation icon based on result
        const validationIcon = validationCard.querySelector('.card-title svg');
        if (!data.validation.valid) {
            validationIcon.innerHTML = `
                <circle cx="12" cy="12" r="10"></circle>
                <line x1="12" y1="8" x2="12" y2="12"></line>
                <line x1="12" y1="16" x2="12.01" y2="16"></line>
            `;
            validationIcon.style.color = '#d97706';
        }
    }

    // Display summary
    if (data.summary) {
        summaryCard.style.display = 'block';
        summaryText.textContent = data.summary;
    }
}

function createDocumentCard(doc) {
    const card = document.createElement('div');
    card.className = 'card document-card';
    
    card.innerHTML = `
        <div class="document-header">
            <div class="document-title-wrapper">
                <h3 class="document-title">
                    <svg class="icon-small" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
                        <polyline points="14 2 14 8 20 8"></polyline>
                        <line x1="16" y1="13" x2="8" y2="13"></line>
                        <line x1="16" y1="17" x2="8" y2="17"></line>
                    </svg>
                    ${doc.filename}
                </h3>
            </div>
            <span class="badge">${doc.type}</span>
        </div>
        <div class="card-content">
            <div class="data-display">
                <h4 style="font-weight: 600; color: #334155; margin-bottom: 0.75rem;">Extracted Data</h4>
                <pre>${JSON.stringify(doc.data, null, 2)}</pre>
            </div>
        </div>
    `;
    
    return card;
}

// Display Error
function displayError(message) {
    errorCard.style.display = 'block';
    errorMessage.textContent = message;
    resultsSection.style.display = 'none';
}

// Initialize
updateUI();
