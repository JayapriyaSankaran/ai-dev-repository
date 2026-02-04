import express from 'express';
import multer from 'multer';
import fs from 'fs';
import path from 'path';
import { parse } from 'csv-parse/sync';
import { stringify } from 'csv-stringify/sync';
import puppeteer from 'puppeteer';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3000;

// Configure multer for file uploads
const upload = multer({
    storage: multer.diskStorage({
        destination: (req, file, cb) => {
            cb(null, path.join(__dirname, 'uploads'));
        },
        filename: (req, file, cb) => {
            cb(null, `${Date.now()}-${file.originalname}`);
        }
    }),
    fileFilter: (req, file, cb) => {
        if (file.mimetype === 'text/csv' || file.originalname.endsWith('.csv')) {
            cb(null, true);
        } else {
            cb(new Error('Only CSV files are allowed'), false);
        }
    }
});

// Ensure uploads directory exists
if (!fs.existsSync(path.join(__dirname, 'uploads'))) {
    fs.mkdirSync(path.join(__dirname, 'uploads'));
}

// Middleware
app.use(express.json());

// Routes - Define explicit routes BEFORE static middleware
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'dashboard.html'));
});

app.get('/form', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Static files - After explicit routes
app.use(express.static(path.join(__dirname, 'public')));

// Process CSV endpoint
app.post('/api/process-csv', upload.single('csvFile'), async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ error: 'No file uploaded' });
        }

        const filePath = req.file.path;
        const fileContent = fs.readFileSync(filePath, 'utf-8');
        const records = parse(fileContent, {
            columns: true,
            skip_empty_lines: true,
        });

        if (!records || records.length === 0) {
            fs.unlinkSync(filePath);
            return res.status(400).json({ error: 'CSV file is empty' });
        }

        // Launch Puppeteer browser with system Chrome
        console.log('Launching Puppeteer browser with system Chrome...');
        let browser;
        try {
            browser = await puppeteer.launch({
                executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
                headless: 'new',
                product: 'chrome'
            });
            console.log('Browser launched successfully');
        } catch (launchError) {
            console.error('Browser launch error:', launchError.message);
            console.error('Full error:', launchError);
            fs.unlinkSync(filePath);
            return res.status(500).json({ 
                error: `Browser launch failed: ${launchError.message}`,
                details: process.platform + ' - ' + process.arch
            });
        }

        const results = [];

        try {
            // Process each record
            for (let i = 0; i < records.length; i++) {
                const record = records[i];
                const { ID, Name } = record;

                console.log(`[${i + 1}/${records.length}] Processing: ID=${ID}, Name=${Name}`);

                let page = null;
                try {
                    page = await browser.newPage();
                    console.log(`  -> Page created`);
                    
                    console.log(`  -> Navigating to form page...`);
                    // Navigate to form page with timeout
                    await page.goto('http://localhost:3000/form', { 
                        waitUntil: 'load',
                        timeout: 30000 
                    });
                    console.log(`  -> Page loaded`);

                    console.log(`  -> Filling ID field with: ${ID}`);
                    // Fill ID Number input
                    const idSelector = '[data-testid="input-id-number"]';
                    await page.waitForSelector(idSelector, { timeout: 5000 });
                    await page.type(idSelector, String(ID), { delay: 30 });

                    console.log(`  -> Filling Name field with: ${Name}`);
                    // Fill Full Name input
                    const nameSelector = '[data-testid="input-full-name"]';
                    await page.waitForSelector(nameSelector, { timeout: 5000 });
                    await page.type(nameSelector, String(Name), { delay: 30 });

                    console.log(`  -> Clicking submit button...`);
                    // Click Submit button
                    const submitSelector = '[data-testid="button-submit"]';
                    await page.waitForSelector(submitSelector, { timeout: 5000 });
                    await page.click(submitSelector);

                    console.log(`  -> Waiting for result...`);
                    // Wait for results to appear
                    await page.waitForSelector('[data-testid="result-random-number"]', { timeout: 10000 });
                    
                    // Wait a bit for value to be populated
                    await new Promise(resolve => setTimeout(resolve, 1000));

                    console.log(`  -> Extracting random number...`);
                    // Extract the generated random number
                    const generatedNumber = await page.evaluate(() => {
                        const element = document.querySelector('[data-testid="result-random-number"]');
                        return element ? element.textContent.trim() : '-';
                    });

                    console.log(`  -> Generated number: ${generatedNumber}`);
                    results.push({
                        ID,
                        Name,
                        generatedNumber: generatedNumber || '-',
                        status: 'Success'
                    });

                    console.log(`  -> ✅ Record ${i + 1} completed successfully\n`);

                } catch (error) {
                    console.error(`  -> ❌ Error processing record ${i + 1}: ${error.message}\n`);
                    results.push({
                        ID,
                        Name,
                        generatedNumber: '-',
                        status: `Error: ${error.message}`
                    });
                } finally {
                    // Always close the page
                    if (page) {
                        try {
                            await page.close();
                            console.log(`  -> Page closed\n`);
                        } catch (e) {
                            console.error('Error closing page:', e.message);
                        }
                    }
                }

                // Send progress update
                const progress = Math.round(((i + 1) / records.length) * 100);
                res.write(`data: ${JSON.stringify({ progress, current: i + 1, total: records.length })}\n\n`);
            }

        } finally {
            await browser.close();
            console.log('Browser closed\n');
        }

        // Generate results CSV
        const csvContent = stringify(results, { header: true });
        const outputFileName = `results-${Date.now()}.csv`;
        const outputFilePath = path.join(__dirname, 'uploads', outputFileName);
        fs.writeFileSync(outputFilePath, csvContent);

        // Clean up uploaded file
        fs.unlinkSync(filePath);

        // Send final results
        res.write(`data: ${JSON.stringify({ 
            completed: true, 
            results: results,
            downloadFileName: outputFileName 
        })}\n\n`);
        res.end();

    } catch (error) {
        console.error('Error processing CSV:', error);
        if (req.file && fs.existsSync(req.file.path)) {
            fs.unlinkSync(req.file.path);
        }
        res.status(500).json({ error: error.message });
    }
});

// Download results endpoint
app.get('/download/:filename', (req, res) => {
    try {
        const { filename } = req.params;
        // Security: prevent directory traversal
        if (filename.includes('..') || filename.includes('/')) {
            return res.status(400).json({ error: 'Invalid filename' });
        }
        const filePath = path.join(__dirname, 'uploads', filename);
        res.download(filePath, filename, (err) => {
            if (err && err.code !== 'ERR_HTTP_HEADERS_SENT') {
                console.error('Error downloading file:', err);
            }
            // Clean up after download
            if (fs.existsSync(filePath)) {
                fs.unlinkSync(filePath);
            }
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Health check endpoint
app.get('/api/health', (req, res) => {
    res.json({ status: 'Server is running', port: PORT });
});

// 404 handler
app.use((req, res) => {
    res.status(404).json({ error: 'Endpoint not found' });
});

// Start server
app.listen(PORT, () => {
    console.log('\n🚀 Server running at http://localhost:' + PORT);
    console.log('📊 Dashboard: http://localhost:' + PORT);
    console.log('📋 Form: http://localhost:' + PORT + '/form');
    console.log('\nReady for CSV processing!\n');
});
