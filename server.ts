import express from 'express';
import { createServer as createViteServer } from 'vite';
import path from 'path';
import { fileURLToPath } from 'url';
import multer from 'multer';
import { PDFDocument } from 'pdf-lib';
import { GoogleGenerativeAI } from '@google/generative-ai';
import dotenv from 'dotenv';
import jsYaml from 'js-yaml';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const port = 3000;
  const upload = multer({ storage: multer.memoryStorage() });

  app.use(express.json({ limit: '10mb' }));

  // API Routes
  
  // PDF Trimming
  app.post('/api/trim-pdf', upload.single('pdf'), async (req, res) => {
    try {
      if (!req.file) throw new Error('No file uploaded');
      const { startPage, endPage } = req.body;
      const pdfDoc = await PDFDocument.load(req.file.buffer);
      const newPdf = await PDFDocument.create();
      
      const start = parseInt(startPage) - 1;
      const end = parseInt(endPage) - 1;
      const pages = pdfDoc.getPages();
      
      const pageIndices = [];
      for (let i = start; i <= end; i++) {
        if (i >= 0 && i < pages.length) {
          pageIndices.push(i);
        }
      }

      if (pageIndices.length === 0) throw new Error('Invalid page range');
      
      const copiedPages = await newPdf.copyPages(pdfDoc, pageIndices);
      copiedPages.forEach(page => newPdf.addPage(page));
      
      const pdfBytes = await newPdf.save();
      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', 'attachment; filename=trimmed.pdf');
      res.send(Buffer.from(pdfBytes));
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // LLM Proxy
  app.post('/api/llm', async (req, res) => {
    try {
      const { prompt, model = 'gemini-1.5-flash-latest', systemInstruction } = req.body;
      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey) throw new Error('GEMINI_API_KEY is not defined');

      const genAI = new GoogleGenerativeAI(apiKey);
      const modelInstance = genAI.getGenerativeModel({ 
        model,
        systemInstruction
      });

      const result = await modelInstance.generateContent(prompt);
      const response = await result.response;
      res.json({ text: response.text() });
    } catch (error: any) {
      console.error('LLM Error:', error);
      res.status(500).json({ error: error.message });
    }
  });

  // Skill/Agent Normalization
  app.post('/api/normalize-yaml', async (req, res) => {
    try {
      const { content } = req.body;
      const parsed = jsYaml.load(content) as any;
      // Basic normalization logic
      if (!parsed.agents) parsed.agents = [];
      res.json(parsed);
    } catch (error: any) {
      res.status(400).json({ error: 'Invalid YAML format: ' + error.message });
    }
  });

  // Vite Integration
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(port, '0.0.0.0', () => {
    console.log(`Server running at http://0.0.0.0:${port}`);
  });
}

startServer();
