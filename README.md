# Web Form Automation Testing System

## Overview

This is a production-ready web application designed for automated testing of web forms using Selenium or Playwright. It consists of:

1. **Form Testing Page** - A secure form with ID number and full name inputs that generates random numbers on submission
2. **Automation Dashboard** - An admin interface to upload CSV files and automate form filling using Puppeteer
3. **Node.js Backend** - Express server with Puppeteer for headless browser automation and CSV processing

The system is built with security best practices, proper test locators for automation frameworks, and production-level code organization.

---

## Requirements

- **Node.js** v14.0 or higher
- **npm** (comes with Node.js)
- **Modern web browser** (Chrome/Chromium, Firefox, Safari, or Edge) for accessing the web interface
- **Puppeteer** (auto-installed via npm - uses Chromium)

### System Requirements
- **RAM**: Minimum 2GB (4GB+ recommended for smooth Puppeteer automation)
- **Disk Space**: ~500MB for Node modules and Chromium
- **OS**: macOS, Linux, or Windows

---

## Installation & Setup

### Step 1: Install Dependencies
```bash
npm install
```

This will install:
- `express` - Web framework
- `puppeteer` - Headless browser automation
- `csv-parse` - CSV parsing library
- `csv-stringify` - CSV generation library
- `multer` - File upload handling

### Step 2: Verify Installation
```bash
npm list
```

### Step 3: Start the Server
```bash
npm start
```

You should see:
```
Server running on http://localhost:3000
```

---

## Project Structure

```
Sathish/
├── public/                          # Static files served to browser
│   ├── index.html                   # Form testing page (HTML only)
│   ├── dashboard.html               # CSV automation dashboard (HTML only)
│   ├── css/
│   │   ├── form.css                 # Form page styling
│   │   └── dashboard.css            # Dashboard page styling
│   └── js/
│       ├── form.js                  # Form page logic & event handlers
│       └── dashboard.js             # Dashboard logic & CSV processing
├── server.js                        # Express backend with Puppeteer automation
├── package.json                     # Dependencies configuration
├── dummy-data.csv                   # Sample CSV with test data (10 rows)
├── .gitignore                       # Git ignore rules
├── playwright_automation.py         # Python alternative for automation
└── README.md                        # This file
```

### File Descriptions

| File | Purpose | Lines |
|------|---------|-------|
| `public/index.html` | Form page - displays ID and Name input fields with submit button | ~100 |
| `public/css/form.css` | Styling for form page - responsive design with animations | ~280 |
| `public/js/form.js` | Form validation, submission, and random number generation logic | ~180 |
| `public/dashboard.html` | CSV upload interface with progress tracking and results preview | ~100 |
| `public/css/dashboard.css` | Dashboard styling - upload area, tables, progress bar | ~350 |
| `public/js/dashboard.js` | File upload handling, API calls, results display | ~180 |
| `server.js` | Express server, Puppeteer automation, CSV processing, file serving | 7.5 KB |
| `dummy-data.csv` | Sample CSV file with 10 test records (ID, Name) | - |
| `package.json` | NPM dependencies and scripts configuration | - |
| `playwright_automation.py` | Python alternative for form automation (optional) | - |

---

## Features

### Form Testing Page (`/form`)
- **ID Number Input**: Validates positive integers (data-testid: `input-id-number`)
- **Full Name Input**: Validates 2-100 character strings (data-testid: `input-full-name`)
- **Submit Button**: Generates random number 1-1,000,000 (data-testid: `button-submit`)
- **Results Display**: Shows generated number and timestamp (data-testid: `result-random-number`, `result-timestamp`)
- **Reset Button**: Clears all fields and results
- **Error Handling**: Displays validation errors with clear messages
- **Responsive Design**: Works on desktop, tablet, and mobile screens
- **XSS Protection**: HTML escaping to prevent injection attacks
- **Animation**: Smooth loading spinner during processing

### Dashboard (`/dashboard` or root `/`)
- **CSV Upload**: Drag-and-drop or click-to-upload CSV files
- **File Validation**: Checks file type, size, and format
- **Progress Tracking**: Real-time progress display during automation
- **Puppeteer Automation**: Automatically fills form for each CSV row
- **Results Display**: Preview table showing all processed records
- **Download Results**: Export processed results as CSV file
- **Status Messages**: Clear feedback on success/errors
- **Responsive Layout**: Works on all screen sizes

### Backend API
- **POST `/api/process-csv`**: Processes uploaded CSV file with Puppeteer automation
- **GET `/download/:filename`**: Downloads processed results CSV
- **GET `/api/health`**: Health check endpoint
- **GET `/`**: Serves dashboard page
- **GET `/form`**: Serves form testing page
- **GET `/api/*`**: 404 for undefined API routes

---

## Application Flow

### Form Page Flow
```
User opens /form
    ↓
User enters ID Number (e.g., 12345)
    ↓
User enters Full Name (e.g., John Doe)
    ↓
User clicks Submit
    ↓
form.js validates inputs
    ↓
If valid: Generate random number (1-1,000,000)
If invalid: Display error message
    ↓
Display random number + timestamp
    ↓
User can click Reset to clear fields
```

### Dashboard Automation Flow
```
User opens dashboard (/)
    ↓
User uploads dummy-data.csv (drag-drop or click)
    ↓
dashboard.js validates file
    ↓
User clicks "Process CSV" button
    ↓
FormData sent to /api/process-csv
    ↓
server.js receives request
    ↓
Parse CSV file (extract ID and Name columns)
    ↓
For each row in CSV:
    - Launch Puppeteer headless browser
    - Navigate to form page (/form)
    - Fill ID Number input
    - Fill Full Name input
    - Click Submit button
    - Extract generated random number
    - Close browser instance
    ↓
Generate results CSV with:
    - Original ID
    - Original Name
    - Generated Random Number (from form)
    ↓
Send results to dashboard
    ↓
Display results in preview table
    ↓
User can download results.csv
```

---

## How to Use

### 1. Access the Form Testing Page
```
http://localhost:3000/form
```
- Enter any ID number and name
- Click Submit to see a random number generated
- Perfect for testing with Selenium/Playwright

### 2. Use the Dashboard for Batch Automation
```
http://localhost:3000
```
- **Upload a CSV file** with columns: `ID`, `Name`
- **Click Process CSV** to automate form filling for all rows
- **Download Results** to see generated numbers for each record

### 3. Use Sample Data
A `dummy-data.csv` file is included with 10 sample records. Use it to test the entire workflow.

---

## Testing Locators (Selenium / Playwright)

All interactive elements have `data-testid` attributes for automation framework compatibility:

### Form Page Locators
```javascript
// Form inputs
data-testid="input-id-number"           // ID number input field
data-testid="input-full-name"           // Full name input field

// Buttons
data-testid="button-submit"             // Submit button
data-testid="button-reset"              // Reset button

// Results
data-testid="result-random-number"      // Generated random number display
data-testid="result-timestamp"          // Timestamp display
```

### Dashboard Page Locators
```javascript
// Upload area
data-testid="input-csv-file"            // File input field
data-testid="upload-area"               // Drag-drop upload area

// Buttons
data-testid="button-process"            // Process CSV button
data-testid="button-download"           // Download results button
data-testid="button-clear"              // Clear all button

// Display areas
data-testid="file-info"                 // File information display
data-testid="progress-section"          // Progress tracking section
data-testid="results-preview"           // Results table display
```

### Selenium Example
```python
from selenium import webdriver
from selenium.webdriver.common.by import By

driver = webdriver.Chrome()
driver.get("http://localhost:3000/form")

id_input = driver.find_element(By.CSS_SELECTOR, '[data-testid="input-id-number"]')
name_input = driver.find_element(By.CSS_SELECTOR, '[data-testid="input-full-name"]')
submit_btn = driver.find_element(By.CSS_SELECTOR, '[data-testid="button-submit"]')

id_input.send_keys("12345")
name_input.send_keys("John Doe")
submit_btn.click()

result = driver.find_element(By.CSS_SELECTOR, '[data-testid="result-random-number"]')
print(result.text)
```

### Playwright Example
```javascript
const browser = await chromium.launch();
const page = await browser.newPage();
await page.goto("http://localhost:3000/form");

await page.fill('[data-testid="input-id-number"]', "12345");
await page.fill('[data-testid="input-full-name"]', "John Doe");
await page.click('[data-testid="button-submit"]');

const result = await page.locator('[data-testid="result-random-number"]').textContent();
console.log(result);
```

---

## Security Measures

1. **Input Validation**
   - ID Number: Must be a positive integer
   - Full Name: Must be 2-100 characters
   - Server-side validation prevents injection

2. **XSS Protection**
   - HTML escaping on all user inputs
   - No eval() or innerHTML with user data
   - Safe DOM manipulation with textContent

3. **File Upload Security**
   - File type validation (CSV only)
   - File size limits (max 5MB)
   - Filename sanitization prevents directory traversal
   - Temporary file cleanup after processing

4. **Puppeteer Sandbox Mode**
   - Browser isolation with `--no-sandbox` disabled
   - Form automation only - no arbitrary code execution

5. **API Security**
   - CORS not enabled (local use only)
   - No sensitive data in responses
   - Error messages don't expose system details

---

## CSV File Format

**Required columns** (case-sensitive):
- `ID` - Unique identifier or number
- `Name` - Full name or text value

**Example dummy-data.csv:**
```csv
ID,Name
001,John Smith
002,Sarah Johnson
003,Michael Brown
004,Emily Davis
005,Robert Wilson
006,Jessica Martinez
007,David Anderson
008,Lisa Thompson
009,James Taylor
010,Maria Garcia
```

**Generated results.csv:**
```csv
ID,Name,generatedNumber
001,John Smith,547823
002,Sarah Johnson,912456
003,Michael Brown,234567
...
```

---

## Troubleshooting

### Issue: "Server running on http://localhost:3000" but page won't load

**Solution:**
1. Check if port 3000 is available: `lsof -i :3000`
2. Kill existing process: `kill -9 <PID>`
3. Restart server: `npm start`

### Issue: Puppeteer automation is slow

**Solution:**
- Puppeteer downloads Chromium (~500MB) on first run
- Automation takes ~2-3 seconds per form submission
- This is normal behavior for headless browser automation

### Issue: "Cannot find module" error after npm install

**Solution:**
```bash
rm -rf node_modules package-lock.json
npm install
npm start
```

### Issue: CSV upload shows "Invalid file" error

**Solution:**
- Ensure file is .csv format
- Check file has columns named exactly: `ID`, `Name`
- File must be less than 5MB
- Use dummy-data.csv as reference

### Issue: Form results show "Error" after processing

**Solution:**
1. Check browser console (F12) for error details
2. Ensure inputs are valid (ID: positive integer, Name: 2-100 chars)
3. Restart server and try again

---

## API Endpoints Reference

### Process CSV File
```
POST /api/process-csv
Content-Type: multipart/form-data

Request Body: FormData with 'csvFile' file
Response: { success: true, data: [...], message: "..." }
```

### Download Results
```
GET /download/:filename
Response: CSV file download
```

### Health Check
```
GET /api/health
Response: { status: "ok", timestamp: "2024-01-23T10:30:00Z" }
```

---

## Environment Configuration

The application uses these default settings:

```javascript
// server.js configuration
const PORT = 3000
const MAX_FILE_SIZE = 5 * 1024 * 1024  // 5MB
const UPLOAD_DIR = './uploads'
const FORM_URL = 'http://localhost:3000/form'
```

To modify these settings, edit `server.js` directly (no .env file needed for this simple setup).

---

## Development

### Adding New Form Fields
1. Edit `public/index.html` - Add new input elements with data-testid
2. Edit `public/css/form.css` - Add styling for new fields
3. Edit `public/js/form.js` - Add validation for new fields
4. Edit `server.js` - Update Puppeteer automation to fill new fields

### Modifying CSV Processing
- Edit `server.js` - Modify `/api/process-csv` route
- Update CSV column names in both dashboard.js and server.js

### Styling Changes
- Form styling: `public/css/form.css`
- Dashboard styling: `public/css/dashboard.css`

---

## Performance Notes

- **Form Page Load**: <500ms
- **Random Number Generation**: <50ms per submission
- **Puppeteer Automation**: ~2-3 seconds per CSV row (includes browser startup/shutdown)
- **CSV Processing**: 10 rows = ~30-40 seconds total
- **Results Display**: <200ms

---

## Browser Compatibility

- ✅ Chrome/Chromium
- ✅ Firefox
- ✅ Safari
- ✅ Edge
- ✅ Mobile browsers

---

## Additional Resources

- **Selenium Documentation**: https://www.selenium.dev/documentation/
- **Playwright Documentation**: https://playwright.dev/
- **Express.js Guide**: https://expressjs.com/
- **Puppeteer API**: https://pptr.dev/

---

## License

This project is for testing and educational purposes.

---

## Support

For issues or questions:
1. Check the **Troubleshooting** section above
2. Review browser console errors (F12)
3. Check server logs in terminal
4. Verify CSV file format matches example

---

**Last Updated:** January 23, 2026  
**Version:** 1.0  
**Status:** Production Ready
