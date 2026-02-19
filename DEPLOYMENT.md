# Deployment Guide

## Quick Deploy Options

### Option 1: Vercel (Recommended - Easiest)

1. **Install Vercel CLI** (if not already installed):
   ```bash
   npm install -g vercel
   ```

2. **Deploy**:
   ```bash
   vercel
   ```
   Follow the prompts. Your site will be live at `your-project.vercel.app`

3. **For production**:
   ```bash
   vercel --prod
   ```

**Or use Vercel Dashboard:**
- Go to [vercel.com](https://vercel.com)
- Click "New Project"
- Import your GitHub repository (or drag & drop)
- Vercel will auto-detect Vite and deploy

### Option 2: Netlify

1. **Install Netlify CLI**:
   ```bash
   npm install -g netlify-cli
   ```

2. **Build the project**:
   ```bash
   npm run build
   ```

3. **Deploy**:
   ```bash
   netlify deploy --prod --dir=dist
   ```

**Or use Netlify Dashboard:**
- Go to [netlify.com](https://netlify.com)
- Drag and drop the `dist` folder after running `npm run build`

### Option 3: GitHub Pages

1. **Install gh-pages**:
   ```bash
   npm install --save-dev gh-pages
   ```

2. **Add to package.json scripts**:
   ```json
   "predeploy": "npm run build",
   "deploy": "gh-pages -d dist"
   ```

3. **Deploy**:
   ```bash
   npm run deploy
   ```

4. **Enable GitHub Pages** in your repo settings (Settings > Pages)

## Google Sheets Integration Setup

1. **Create a Google Sheet**:
   - Go to [sheets.google.com](https://sheets.google.com)
   - Create a new spreadsheet
   - Name it "SkillsUSA Community Service Log"

2. **Set up Apps Script**:
   - In your Google Sheet, go to **Extensions > Apps Script**
   - Delete any existing code
   - Copy and paste the entire contents of `google-sheets-script.js`
   - Click **Save** (💾 icon)

3. **Deploy as Web App**:
   - Click **Deploy > New deployment**
   - Click the gear icon ⚙️ next to "Select type"
   - Choose **Web app**
   - Set:
     - **Execute as**: Me
     - **Who has access**: Anyone
   - Click **Deploy**
   - Copy the **Web App URL**

4. **Add Webhook URL to Environment Variables**:
   
   **For Vercel:**
   - Go to your project settings
   - Environment Variables
   - Add: `VITE_GOOGLE_SHEETS_WEBHOOK` = (your web app URL)
   - Redeploy

   **For Netlify:**
   - Go to Site settings > Environment variables
   - Add: `VITE_GOOGLE_SHEETS_WEBHOOK` = (your web app URL)
   - Redeploy

   **For local development:**
   - Create a `.env` file in the project root
   - Add: `VITE_GOOGLE_SHEETS_WEBHOOK=your-web-app-url`
   - Restart dev server

## Features

- ✅ **CSV Export**: Works immediately, no setup needed
- ✅ **Google Sheets Export**: Requires webhook setup (see above)
- ✅ **Automatic Export**: Activities are automatically sent to Google Sheets when submitted (if configured)
- ✅ **Manual Export**: Admins can export all data to CSV or Google Sheets

## Notes

- CSV export works offline and requires no configuration
- Google Sheets integration requires the webhook URL to be set
- All data is still saved to localStorage regardless of export status
- The Google Sheets script will create headers automatically on first use

