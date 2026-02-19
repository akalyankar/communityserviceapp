/**
 * Google Apps Script for SkillsUSA Community Service Tracker
 * 
 * Instructions:
 * 1. Open your Google Sheet
 * 2. Go to Extensions > Apps Script
 * 3. Delete any existing code
 * 4. Paste this entire script
 * 5. Click "Deploy" > "New deployment"
 * 6. Select type: "Web app"
 * 7. Execute as: "Me"
 * 8. Who has access: "Anyone"
 * 9. Click "Deploy"
 * 10. Copy the Web App URL and use it as VITE_GOOGLE_SHEETS_WEBHOOK
 */

function doPost(e) {
  try {
    const sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
    
    // If sheet is empty, add headers
    if (sheet.getLastRow() === 0) {
      sheet.appendRow(['Timestamp', 'Name', 'Student ID', 'Event Name', 'Date', 'Hours', 'Role']);
    }
    
    const data = JSON.parse(e.postData.contents);
    
    if (data.activity) {
      // Single activity submission
      const activity = data.activity;
      sheet.appendRow([
        data.timestamp || new Date().toISOString(),
        activity.name,
        activity.studentId,
        activity.eventName,
        activity.date,
        activity.hours,
        activity.role
      ]);
    } else if (data.activities) {
      // Bulk export
      data.activities.forEach(activity => {
        sheet.appendRow([
          data.timestamp || new Date().toISOString(),
          activity.name,
          activity.studentId,
          activity.eventName,
          activity.date,
          activity.hours,
          activity.role
        ]);
      });
    }
    
    return ContentService.createTextOutput(JSON.stringify({ success: true }))
      .setMimeType(ContentService.MimeType.JSON);
  } catch (error) {
    return ContentService.createTextOutput(JSON.stringify({ 
      success: false, 
      error: error.toString() 
    }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}

function doGet(e) {
  return ContentService.createTextOutput('SkillsUSA Community Service Tracker - Google Sheets Integration')
    .setMimeType(ContentService.MimeType.TEXT);
}

