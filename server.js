import express from 'express';
import cors from 'cors';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import dotenv from 'dotenv';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.get('/', (req, res) => res.sendFile(join(__dirname, 'index.html')));
app.get('/style.css', (req, res) => res.sendFile(join(__dirname, 'style.css')));
app.get('/frontend.js', (req, res) => res.sendFile(join(__dirname, 'frontend.js')));

function getMockAnalysis(url) {
  const suspicious = /(free|login|secure|verify|update|account|bank|paypal|signin|confirm|password|credit)/i.test(url);
  const symbols = (url.match(/[%@?=&]/g) || []).length;
  const dots = (url.match(/\./g) || []).length;
  const score = suspicious ? Math.min(60 + symbols * 5 + dots * 2, 98) : Math.min(symbols * 6 + dots * 3, 30);

  return {
    isPhishing: score >= 50,
    confidence: score,
    threatLevel: score >= 70 ? 'High' : score >= 40 ? 'Medium' : 'Low',
    indicators: suspicious
      ? ['Suspicious keywords detected', 'Abnormal URL structure', 'Excessive special characters']
      : ['No suspicious patterns found'],
    analysis: suspicious
      ? 'This URL exhibits patterns commonly associated with phishing attempts.'
      : 'This URL appears benign based on pattern analysis.',
    recommendations: suspicious
      ? ['Do not enter personal information', 'Verify the domain owner', 'Contact the organization directly']
      : ['Exercise standard caution', 'Keep your browser updated']
  };
}

function validateUrl(url) {
  try { new URL(url); return true; } catch { return false; }
}

app.post('/api/analyze', async (req, res) => {
  const { url } = req.body;

  if (!url || typeof url !== 'string') {
    return res.status(400).json({ error: 'URL is required' });
  }

  const normalizedUrl = url.startsWith('http') ? url : `https://${url}`;
  if (!validateUrl(normalizedUrl)) {
    return res.status(400).json({ error: 'Invalid URL format' });
  }

  const analysis = getMockAnalysis(normalizedUrl);
  res.json({ url: normalizedUrl, ...analysis });
});

app.get('/api/health', (req, res) => {
  res.json({ status: 'healthy', timestamp: new Date().toISOString() });
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
