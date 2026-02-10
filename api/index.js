require('dotenv').config();
const express = require('express');
const serverless = require('serverless-http');
const { GoogleGenerativeAI } = require('@google/generative-ai');

// Fix for fetch in Node.js
if (typeof fetch !== 'function') {
  const nodeFetch = require('node-fetch');
  global.fetch = nodeFetch;
}

const app = express();
app.use(express.json({ limit: "10kb" })); // security guardrail

const OFFICIAL_EMAIL = "raghav2187.be23@chitkara.edu.in";

const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
const genAI = GEMINI_API_KEY
  ? new GoogleGenerativeAI(GEMINI_API_KEY)
  : null;

/* ===========================
   HEALTH ROUTE (ADDED)
=========================== */

app.get('/health', (req, res) => {
  return res.status(200).json({
    is_success: true,
    official_email: OFFICIAL_EMAIL
  });
});

/* ===========================
   POST /bfhl
=========================== */

app.post('/bfhl', async (req, res) => {
  try {

    // Validate body existence
    if (!req.body || typeof req.body !== "object") {
      return sendError(res, 400, "Invalid JSON body");
    }

    const keys = Object.keys(req.body);

    // Enforce exactly one key
    if (keys.length !== 1) {
      return sendError(
        res,
        400,
        "Request must contain exactly one of: fibonacci, prime, lcm, hcf, AI"
      );
    }

    const key = keys[0];
    let data;

    switch (key) {

      case "fibonacci":
        const n = req.body.fibonacci;
        if (!Number.isInteger(n) || n < 0)
          return sendError(res, 400, "fibonacci must be a non-negative integer");
        data = fibonacci(n);
        break;

      case "prime":
        if (!Array.isArray(req.body.prime) ||
            req.body.prime.length === 0 ||
            !req.body.prime.every(Number.isInteger))
          return sendError(res, 400, "prime must be a non-empty integer array");
        data = req.body.prime.filter(isPrime);
        break;

      case "lcm":
        if (!Array.isArray(req.body.lcm) ||
            req.body.lcm.length === 0 ||
            !req.body.lcm.every(Number.isInteger))
          return sendError(res, 400, "lcm must be a non-empty integer array");
        data = lcmArray(req.body.lcm);
        break;

      case "hcf":
        if (!Array.isArray(req.body.hcf) ||
            req.body.hcf.length === 0 ||
            !req.body.hcf.every(Number.isInteger))
          return sendError(res, 400, "hcf must be a non-empty integer array");
        data = gcdArray(req.body.hcf);
        break;

      case "AI":
        if (typeof req.body.AI !== "string" ||
            req.body.AI.trim() === "")
          return sendError(res, 400, "AI must be a non-empty string");
        data = await askAI(req.body.AI);
        break;

      default:
        return sendError(res, 400, "Invalid functional key");
    }

    return res.status(200).json({
      is_success: true,
      official_email: OFFICIAL_EMAIL,
      data
    });

  } catch (error) {
    return sendError(res, 400, error.message);
  }
});

/* ===========================
   HELPER FUNCTIONS
=========================== */

function fibonacci(n) {
  if (n === 0) return [];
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
  return arr.reduce((acc, num) => gcd(acc, num));
}

function lcm(a, b) {
  return Math.abs((a * b) / gcd(a, b));
}

function lcmArray(arr) {
  return arr.reduce((acc, num) => lcm(acc, num));
}

/* ===========================
   GEMINI AI FUNCTION
=========================== */

async function askAI(question) {
  if (!genAI) {
    throw new Error("AI service unavailable");
  }

  try {
    const model = genAI.getGenerativeModel({
      model: "models/gemini-1.5-flash"
    });

    const prompt = `Answer in ONE WORD only: ${question}`;
    const result = await model.generateContent(prompt);
    const text = result.response.text().trim();

    return text.split(/\s+/)[0];

  } catch {
    throw new Error("AI processing failed");
  }
}

/* ===========================
   STANDARD ERROR RESPONSE
=========================== */

function sendError(res, status, message) {
  return res.status(status).json({
    is_success: false,
    official_email: OFFICIAL_EMAIL,
    message
  });
}

module.exports = serverless(app);
