// Validation functions
function validateIdNumber(value) {
    const num = parseInt(value, 10);
    return !isNaN(num) && num > 0;
}

function validateFullName(value) {
    const trimmed = value.trim();
    return trimmed.length >= 2 && trimmed.length <= 100;
}

function clearError(inputId, errorId) {
    const errorElement = document.getElementById(errorId);
    if (errorElement) {
        errorElement.classList.remove('show');
    }
}

function showError(inputId, errorId) {
    const errorElement = document.getElementById(errorId);
    if (errorElement) {
        errorElement.classList.add('show');
    }
}

// Generate random number
function generateRandomNumber() {
    return Math.floor(Math.random() * 1000000) + 1;
}

// Get current timestamp
function getCurrentTimestamp() {
    const now = new Date();
    return now.toLocaleString('en-US', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: true
    });
}

// Escape HTML to prevent XSS
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Handle form submission
document.getElementById('mainForm').addEventListener('submit', async function(e) {
    e.preventDefault();

    // Get form values
    const idNumberValue = document.getElementById('idNumber').value;
    const fullNameValue = document.getElementById('fullName').value;

    // Validate inputs
    let isValid = true;

    if (!validateIdNumber(idNumberValue)) {
        showError('idNumber', 'idNumberError');
        isValid = false;
    } else {
        clearError('idNumber', 'idNumberError');
    }

    if (!validateFullName(fullNameValue)) {
        showError('fullName', 'fullNameError');
        isValid = false;
    } else {
        clearError('fullName', 'fullNameError');
    }

    if (!isValid) {
        return;
    }

    // Show loading state
    const loadingSpinner = document.getElementById('loadingSpinner');
    const submitBtn = document.getElementById('submitBtn');
    submitBtn.disabled = true;
    loadingSpinner.classList.add('show');

    try {
        // Simulate async operation (remove if not needed)
        await new Promise(resolve => setTimeout(resolve, 500));

        // Generate random number
        const randomNumber = generateRandomNumber();
        const timestamp = getCurrentTimestamp();

        // Display results
        document.getElementById('resultId').textContent = escapeHtml(idNumberValue);
        document.getElementById('resultName').textContent = escapeHtml(fullNameValue);
        document.getElementById('resultNumber').textContent = randomNumber;
        document.getElementById('resultTimestamp').textContent = timestamp;

        // Show result section
        document.getElementById('resultSection').classList.add('show');

        // Show success message
        const successMessage = document.getElementById('successMessage');
        successMessage.classList.add('show');
        setTimeout(() => {
            successMessage.classList.remove('show');
        }, 3000);

    } catch (error) {
        console.error('Error generating random number:', error);
        alert('An error occurred. Please try again.');
    } finally {
        // Hide loading state
        loadingSpinner.classList.remove('show');
        submitBtn.disabled = false;
    }
});

// Handle reset button
document.getElementById('resetBtn').addEventListener('click', function() {
    // Clear form
    document.getElementById('mainForm').reset();

    // Clear errors
    document.querySelectorAll('.error').forEach(error => {
        error.classList.remove('show');
    });

    // Hide results
    document.getElementById('resultSection').classList.remove('show');

    // Focus on first input
    document.getElementById('idNumber').focus();
});

// Clear error on input
document.getElementById('idNumber').addEventListener('input', function() {
    if (this.value) {
        clearError('idNumber', 'idNumberError');
    }
});

document.getElementById('fullName').addEventListener('input', function() {
    if (this.value) {
        clearError('fullName', 'fullNameError');
    }
});

// Set initial focus
document.getElementById('idNumber').focus();
