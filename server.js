require('dotenv').config();
const express = require('express');
const { GoogleGenerativeAI } = require('@google/generative-ai');

// Fix for fetch in Node.js
if (typeof fetch !== 'function') {
  const nodeFetch = require('node-fetch');
  global.fetch = nodeFetch;
}

const app = express();
app.use(express.json());

const GEMINI_API_KEY = process.env.GEMINI_API_KEY;

const genAI = GEMINI_API_KEY
  ? new GoogleGenerativeAI(GEMINI_API_KEY)
  : null;

/* ===========================
   ROUTES
=========================== */

app.post('/bfhl', async (req, res) => {
  try {
    let data;

    if (req.body.fibonacci !== undefined) {
      const n = Number(req.body.fibonacci);
      if (isNaN(n)) throw new Error("fibonacci must be a number");
      data = fibonacci(n);

    } else if (req.body.prime !== undefined) {
      if (!Array.isArray(req.body.prime))
        throw new Error("prime must be an array");
      data = req.body.prime.map(Number).filter(isPrime);

    } else if (req.body.lcm !== undefined) {
      if (!Array.isArray(req.body.lcm))
        throw new Error("lcm must be an array");
      data = lcmArray(req.body.lcm.map(Number));

    } else if (req.body.hcf !== undefined) {
      if (!Array.isArray(req.body.hcf))
        throw new Error("hcf must be an array");
      data = gcdArray(req.body.hcf.map(Number));

    } else if (req.body.AI !== undefined) {
      if (typeof req.body.AI !== "string")
        throw new Error("AI must be a string");
      data = await askAI(req.body.AI);

    } else {
      return res.status(400).json({
        is_success: false,
        message: "Request must contain one of: fibonacci, prime, lcm, hcf, AI"
      });
    }

    res.json({
      is_success: true,
      official_email: "raghav2187.be23@chitkara.edu.in",
      data
    });

  } catch (error) {
    res.status(500).json({
      is_success: false,
      message: error.message
    });
  }
});

/* ===========================
   MODELS ROUTE
=========================== */

app.get('/models', (req, res) => {
  res.json({
    supported_models: [
      "gemini-1.5-flash",
      "gemini-1.5-pro",
      "gemini-2.0-flash"
    ]
  });
});

/* ===========================
   SERVER
=========================== */

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));

/* ===========================
   HELPER FUNCTIONS
=========================== */

function fibonacci(n) {
  if (n <= 0) return [];
  if (n === 1) return [0];

  const series = [0, 1];
  for (let i = 2; i < n; i++) {
    series.push(series[i - 1] + series[i - 2]);
  }
  return series;
}

function isPrime(num) {
  if (num <= 1) return false;
  if (num <= 3) return true;
  if (num % 2 === 0 || num % 3 === 0) return false;
  for (let i = 5; i * i <= num; i += 6) {
    if (num % i === 0 || num % (i + 2) === 0) return false;
  }
  return true;
}

function gcd(a, b) {
  return b === 0 ? Math.abs(a) : gcd(b, a % b);
}

function gcdArray(arr) {
  if (arr.length === 0) return 0;
  return arr.reduce((acc, num) => gcd(acc, num));
}

function lcm(a, b) {
  return Math.abs((a * b) / gcd(a, b));
}

function lcmArray(arr) {
  if (arr.length === 0) return 0;
  return arr.reduce((acc, num) => lcm(acc, num));
}

/* ===========================
   GEMINI AI FUNCTION
=========================== */

async function askAI(question) {
  if (!genAI) {
    throw new Error("Gemini API key not configured");
  }

  try {
    const model = genAI.getGenerativeModel({
      model: "models/gemini-2.0-flash-lite"
    });
    const prompt = `Answer the following question with a single word only: ${question}`;
    const result = await model.generateContent(prompt);
    const response = result.response;
    const text = response.text().trim();

    // Enforce single-word answer
    return text.split(/\s+/)[0];

  } catch (err) {
    // Handle rate limiting
    if (err.message.includes('429') || err.message.includes('quota') || err.message.includes('Too Many Requests')) {
      throw new Error("AI API quota exceeded. Please upgrade to paid tier at https://aistudio.google.com/api-keys or wait for quota reset (typically 24 hours).");
    }
    // Handle other API errors
    if (err.message.includes('fetch failed') || err.message.includes('network')) {
      throw new Error("AI API network error. Please check your internet connection and try again.");
    }
    throw new Error("AI API error: " + err.message);
  }
}
