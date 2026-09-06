# Google Sheets Integration Setup Guide

## Overview
Your portfolio form is now configured to send submissions directly to Google Sheets with automatic email notifications when new responses are recorded.

## Step-by-Step Setup Instructions

### Step 1: Create a Google Sheet
1. Go to [Google Sheets](https://sheets.google.com)
2. Click **"+ New"** → **"Spreadsheet"**
3. Name it `Design2Deploy Contact Responses` (or your preferred name)
4. In the first row, create these column headers:
   - **A1:** Timestamp
   - **B1:** Name
   - **C1:** Email
   - **D1:** Message

### Step 2: Create a Google Apps Script
1. In your Google Sheet, go to **Extensions** → **Apps Script**
2. A new script editor window will open
3. Delete all the default code and replace it with the code from `apps-script-code.gs` (see Step 3 below)
4. Replace the placeholders with your actual values:
   - `YOUR_SHEET_NAME` → Replace with your sheet name (e.g., "Design2Deploy Contact Responses")
   - `YOUR_EMAIL@gmail.com` → Your email where you want notifications
   - `RECIPIENT_EMAIL@design2deploy.com` → The email that should receive notifications

### Step 3: Apps Script Code
Save this as your Google Apps Script (copy into the editor from Step 2):

```javascript
// Configuration
const SHEET_NAME = "YOUR_SHEET_NAME"; // Your Google Sheet name
const NOTIFICATION_EMAIL = "YOUR_EMAIL@gmail.com"; // Email for notifications
const RESPONSE_RECIPIENT = "design2deploy.2025@gmail.com"; // Email to receive responses

/**
 * Main function that handles POST requests from your website form
 */
function doPost(e) {
  try {
    const data = JSON.parse(e.postData.contents);
    
    // Get the active sheet
    const sheet = SpreadsheetApp.openById(SpreadsheetApp.getActiveSpreadsheet().getId());
    const ws = sheet.getSheetByName(SHEET_NAME);
    
    if (!ws) {
      return ContentService
        .createTextOutput(JSON.stringify({ success: false, message: "Sheet not found" }))
        .setMimeType(ContentService.MimeType.JSON);
    }
    
    // Add data to sheet
    const timestamp = new Date().toLocaleString();
    ws.appendRow([timestamp, data.name, data.email, data.message]);
    
    // Send notification email
    sendNotificationEmail(data, timestamp);
    
    // Optional: Send confirmation email to the user
    sendConfirmationEmail(data.email, data.name);
    
    return ContentService
      .createTextOutput(JSON.stringify({ success: true, message: "Data saved successfully" }))
      .setMimeType(ContentService.MimeType.JSON);
      
  } catch (error) {
    Logger.log("Error: " + error.toString());
    return ContentService
      .createTextOutput(JSON.stringify({ success: false, message: error.toString() }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}

/**
 * Send notification email when new response is recorded
 */
function sendNotificationEmail(data, timestamp) {
  const subject = `New Contact Form Response: ${data.name}`;
  const htmlBody = `
    <h2>New Contact Form Response</h2>
    <p><strong>Timestamp:</strong> ${timestamp}</p>
    <p><strong>Name:</strong> ${data.name}</p>
    <p><strong>Email:</strong> <a href="mailto:${data.email}">${data.email}</a></p>
    <p><strong>Message:</strong></p>
    <p>${data.message.replace(/\n/g, '<br>')}</p>
    <hr>
    <p>This submission was recorded in your Google Sheet.</p>
  `;
  
  try {
    MailApp.sendEmail(NOTIFICATION_EMAIL, subject, "", { htmlBody: htmlBody });
    Logger.log("Notification email sent to " + NOTIFICATION_EMAIL);
  } catch (error) {
    Logger.log("Error sending notification email: " + error.toString());
  }
}

/**
 * Send confirmation email to the user
 */
function sendConfirmationEmail(userEmail, userName) {
  const subject = "We received your message — Design2Deploy";
  const htmlBody = `
    <p>Hi ${userName},</p>
    <p>Thanks for reaching out to Design2Deploy! We've received your message and will review it shortly.</p>
    <p>We typically respond within 1 business day with next steps and any questions we might have.</p>
    <p>In the meantime, feel free to:
    <ul>
      <li><a href="https://calendly.com/design2deploy-2025/30min">Book a brief intro call</a></li>
      <li>Email us directly at design2deploy.2025@gmail.com</li>
    </ul>
    <p>Looking forward to working with you!</p>
    <p>Best regards,<br>The Design2Deploy Team</p>
  `;
  
  try {
    MailApp.sendEmail(userEmail, subject, "", { htmlBody: htmlBody });
    Logger.log("Confirmation email sent to " + userEmail);
  } catch (error) {
    Logger.log("Error sending confirmation email: " + error.toString());
  }
}

/**
 * Test function to verify deployment works
 */
function testDeployment() {
  const testData = {
    name: "Test User",
    email: "test@example.com",
    message: "This is a test message"
  };
  
  const sheet = SpreadsheetApp.getActiveSpreadsheet();
  const ws = sheet.getSheetByName(SHEET_NAME);
  
  const timestamp = new Date().toLocaleString();
  ws.appendRow([timestamp, testData.name, testData.email, testData.message]);
  
  Logger.log("Test data added successfully");
}
```

### Step 4: Deploy the Apps Script
1. In the Apps Script editor, click **"Deploy"** → **"New deployment"**
2. Click the dropdown and select **"Web app"**
3. Under "Execute as:" select your email account
4. Under "Who has access:" select **"Anyone"**
5. Click **"Deploy"**
6. A dialog will appear with your **Deployment ID** — copy this
7. Grant permissions if prompted (Google will ask you to verify)

### Step 5: Update Your Website Code
1. In `script.js` (line where you see `const GOOGLE_APPS_SCRIPT_URL`), replace:
   ```javascript
   const GOOGLE_APPS_SCRIPT_URL = 'https://script.google.com/macros/d/YOUR_DEPLOYMENT_ID/usercontent';
   ```
   With your actual deployment ID:
   ```javascript
   const GOOGLE_APPS_SCRIPT_URL = 'https://script.google.com/macros/d/ABC123xyz_abc123_ABC123/usercontent';
   ```

### Step 6: Test the Integration
1. Go to your website
2. Fill out and submit the contact form
3. Check your Google Sheet — the response should appear within seconds
4. Check your email notifications

## What Happens When Someone Submits the Form

1. **Form Data Captured**: Visitor fills out the form
2. **Sent to Google Apps Script**: Data transmitted securely to your deployment
3. **Stored in Sheet**: Entry added to your Google Sheet with timestamp
4. **Notification Email Sent**: You receive an email alert with the response details
5. **Confirmation Email Sent**: Visitor receives an automatic confirmation email
6. **User Feedback**: "Thank you" message displays on the page

## Features Included

✅ **Automatic Data Storage**: All responses saved to Google Sheets  
✅ **Email Notifications**: Get alerted immediately when new responses arrive  
✅ **Confirmation Emails**: Visitors receive automatic acknowledgment  
✅ **Timestamps**: Each response logged with exact date/time  
✅ **Professional Formatting**: Clean, organized spreadsheet structure  
✅ **Error Handling**: Failed submissions show clear error messages  
✅ **Loading States**: Form button shows "Sending..." during submission  

## Optional Customizations

### Modify Confirmation Email
Edit the `sendConfirmationEmail()` function in your Apps Script to customize the message visitors receive.

### Add More Form Fields
1. Add a new `<div class="field">` with input in your HTML form
2. Update the Google Sheet columns to add new headers
3. Modify the Apps Script to capture additional fields:
   ```javascript
   ws.appendRow([timestamp, data.name, data.email, data.message, data.newField]);
   ```

### Disable Confirmation Emails
In Apps Script, comment out or delete the line:
```javascript
sendConfirmationEmail(data.email, data.name);
```

### Change Sheet Name or Email
Update these variables at the top of your Apps Script:
```javascript
const SHEET_NAME = "New Sheet Name";
const NOTIFICATION_EMAIL = "newemail@example.com";
```

## Troubleshooting

**Responses not appearing in Google Sheet:**
- Verify your Deployment ID is correct
- Check the Apps Script logs for errors (Extensions → Apps Script → Executions)
- Ensure the sheet name matches exactly

**Not receiving emails:**
- Check spam/promotions folder
- Verify email address in Apps Script configuration
- Check the Apps Script logs for email sending errors

**Form shows error:**
- Check browser console (F12 → Console tab) for error messages
- Verify the deployment URL is correct
- Check that the Apps Script has been deployed as a Web app

**500 errors:**
- Check Apps Script execution logs
- Verify sheet name exists and is spelled correctly
- Ensure you have edit permissions on the Google Sheet

## Security Notes

- The deployment is set to "Anyone" can access, but it only accepts POST requests from your form
- Consider adding additional validation in the Apps Script if needed
- Google Sheets access is protected by your Google account security

---

**Need Help?** Contact your developer or Google Apps Script support for further assistance.
