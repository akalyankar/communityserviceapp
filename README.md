# South Forsyth SkillsUSA Community Service Tracker

A web application for tracking community service hours and activities for SkillsUSA members at South Forsyth High School.

## Features

- ✅ Member login with name and student ID
- ✅ Log service activities (event name, date, hours, role)
- ✅ Member profile showing total hours and activity history
- ✅ Chapter-wide Impact Board with statistics
- ✅ Admin panel for managing chapter stats
- ✅ **CSV Export** - Download all activities as CSV
- ✅ **Google Sheets Integration** - Automatically sync activities to Google Sheets
- ✅ Mobile responsive design
- ✅ Data persistence with localStorage

## Quick Start

### Local Development

1. **Install dependencies**:
   ```bash
   npm install
   ```

2. **Start development server**:
   ```bash
   npm run dev
   ```

3. **Open browser**:
   Navigate to `http://localhost:5173`

### Build for Production

```bash
npm run build
```

The built files will be in the `dist` folder.

## Deployment

See [DEPLOYMENT.md](./DEPLOYMENT.md) for detailed deployment instructions.

### Quick Deploy Options:

**Vercel** (Recommended):
```bash
npm install -g vercel
vercel
```

**Netlify**:
```bash
npm run build
netlify deploy --prod --dir=dist
```

## Google Sheets Setup

1. Create a Google Sheet
2. Go to **Extensions > Apps Script**
3. Copy the code from `google-sheets-script.js`
4. Deploy as **Web App** (Execute as: Me, Access: Anyone)
5. Copy the Web App URL
6. Add it as environment variable: `VITE_GOOGLE_SHEETS_WEBHOOK`

See [DEPLOYMENT.md](./DEPLOYMENT.md) for detailed instructions.

## Usage

### For Members:
1. Login with your name and student ID
2. Log your service activities
3. View your total hours and activity history
4. Activities are automatically exported to Google Sheets (if configured)

### For Admins:
- Password: `skillsusa2026`
- Update chapter statistics (packages donated, funds raised)
- Export all data to CSV or Google Sheets
- View all member logs

## Environment Variables

Create a `.env` file (or set in your hosting platform):

```
VITE_GOOGLE_SHEETS_WEBHOOK=https://script.google.com/your-webhook-url
```

## Tech Stack

- React 18
- Vite
- Tailwind CSS
- localStorage for data persistence

## License

For South Forsyth High School SkillsUSA use only.

