# BFHL API - Vercel Deployment

This is a Node.js API for BFHL (Bharat Finsec Hackathon) deployed on Vercel.

## 🚀 Deployment to Vercel

### Option 1: Using Vercel CLI (Recommended)

1. Install Vercel CLI:
```bash
npm install -g vercel
```

2. Login to Vercel:
```bash
vercel login
```

3. Deploy from project directory:
```bash
cd bfhl-api
vercel
```

4. Follow the prompts:
   - Link to existing project? → **No**
   - What's your project's name? → `bfhl-api` (or your preferred name)
   - Which directory is your code located? → `./` (current directory)
   - Override settings? → **No**

### Option 2: Using GitHub

1. Push your code to GitHub
2. Go to [vercel.com](https://vercel.com)
3. Click "Import Project"
4. Connect your GitHub repository
5. Vercel will auto-detect the settings

## 📡 API Endpoints

After deployment, your API will be available at:
```
https://your-project-name.vercel.app
```

### Available Endpoints:

- **POST** `/api/bfhl` - Main BFHL endpoint
  - Body: `{"fibonacci": 5}` or `{"prime": [1,2,3,4,5]}` or `{"AI": "Is the sky blue?"}`

- **GET** `/api/models` - List supported AI models

## 🔧 Environment Variables

Set these in your Vercel dashboard (Project Settings > Environment Variables):

- `GEMINI_API_KEY` - Your Google Gemini API key

## 🧪 Testing

Test your deployed API:

```bash
# Test fibonacci
curl -X POST https://your-project-name.vercel.app/api/bfhl \
  -H "Content-Type: application/json" \
  -d '{"fibonacci": 5}'

# Test AI
curl -X POST https://your-project-name.vercel.app/api/bfhl \
  -H "Content-Type: application/json" \
  -d '{"AI": "Is the sky blue?"}'
```

## 📁 Project Structure

```
bfhl-api/
├── api/
│   └── index.js          # Vercel serverless function
├── package.json          # Dependencies and config
├── vercel.json          # Vercel deployment config
├── .vercelignore        # Files to exclude from deployment
└── .env                 # Environment variables (local only)
```

## APIs

### POST /api/bfhl
Handles various computational and AI tasks based on the request body.

**Supported operations:**
- `fibonacci`: Generate Fibonacci series up to n
- `prime`: Filter prime numbers from an array
- `lcm`: Calculate LCM of an array of numbers
- `hcf`: Calculate HCF/GCD of an array of numbers
- `AI`: Get AI-powered single-word answers to questions

**Request format:**
```json
{
  "fibonacci": 7
}
```
or
```json
{
  "prime": [2,4,7,9,11]
}
```
etc.

**Response format:**
```json
{
  "is_success": true,
  "official_email": "raghav2187.be23@chitkara.edu.in",
  "data": [0,1,1,2,3,5,8]
}
```

### GET /api/models
Returns list of supported AI models.

## Notes

- The AI responses are designed to be single-word answers
- Make sure to set your GEMINI_API_KEY in Vercel environment variables
- Vercel automatically prefixes `/api` to your routes