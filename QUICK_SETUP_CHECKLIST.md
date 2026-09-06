# Quick Setup Checklist ✓

Complete these steps in order to get Google Sheets integration working.

## Phase 1: Google Sheet Setup (5 minutes)

- [ ] Go to [Google Sheets](https://sheets.google.com) and create a new spreadsheet
- [ ] Name it `Design2Deploy Contact Responses`
- [ ] Add column headers in row 1:
  - A1: `Timestamp`
  - B1: `Name`
  - C1: `Email`
  - D1: `Message`
- [ ] Keep the sheet open for next steps

## Phase 2: Google Apps Script Setup (10 minutes)

- [ ] In your Google Sheet: **Extensions** → **Apps Script**
- [ ] Delete all default code in the editor
- [ ] Copy the entire contents of `apps-script-code.gs` from this folder
- [ ] Paste it into the Apps Script editor
- [ ] **Update these THREE lines at the top:**
  ```javascript
  const SHEET_NAME = "Design2Deploy Contact Responses"; // Your sheet name
  const NOTIFICATION_EMAIL = "your.email@gmail.com"; // Your email
  const RESPONSE_RECIPIENT = "design2deploy.2025@gmail.com"; // Your contact email
  ```
- [ ] Click **Save** (Ctrl+S or Cmd+S)
- [ ] Click **Deploy** → **New deployment**
- [ ] Select **Type** → **Web app**
- [ ] **Execute as:** (Choose your Google account)
- [ ] **Who has access:** Select "Anyone"
- [ ] Click **Deploy**
- [ ] **COPY the Deployment ID** from the dialog (looks like: `AKfy...xyz`)
- [ ] Click **Authorize** if prompted and follow Google's verification steps

## Phase 3: Update Website Code (5 minutes)

- [ ] Open `script.js` in your portfolio folder
- [ ] Find this line (around line 165):
  ```javascript
  const GOOGLE_APPS_SCRIPT_URL = 'https://script.google.com/macros/d/YOUR_DEPLOYMENT_ID/usercontent';
  ```
- [ ] Replace `YOUR_DEPLOYMENT_ID` with your actual deployment ID from Phase 2
- [ ] Example:
  ```javascript
  const GOOGLE_APPS_SCRIPT_URL = 'https://script.google.com/macros/d/AKfycbzAbc123XYZ456/usercontent';
  ```
- [ ] **Save the file** (Ctrl+S)

## Phase 4: Testing (5 minutes)

- [ ] Open your website locally or upload to your server
- [ ] Scroll to the **Contact** section
- [ ] Fill out and submit the contact form
- [ ] You should see: **"Thank you! We received your message..."**
- [ ] Check your Google Sheet - you should see a new row with:
  - Timestamp ✓
  - Name ✓
  - Email ✓
  - Message ✓
- [ ] Check your email inbox for notifications
- [ ] Check the email you entered in the form for a confirmation email

## Troubleshooting

**Problem:** Form submission shows error  
**Solution:** Check that your Deployment ID is correct in script.js

**Problem:** Data not appearing in Google Sheet  
**Solution:**
1. Check your sheet name matches exactly (case-sensitive)
2. Open Apps Script logs: **Extensions** → **Apps Script** → **Executions**
3. Look for red error messages

**Problem:** Not receiving emails  
**Solution:**
1. Check spam/promotions folder
2. Verify email addresses in the Apps Script code
3. Check that MailApp has been granted permissions

**Problem:** "Sheet not found" error  
**Solution:**
1. Verify `SHEET_NAME` in Apps Script matches your actual sheet name exactly
2. Refresh Google Sheets page
3. Re-deploy the Apps Script

## Files in This Integration

- 📄 **script.js** - Updated form handler (already modified)
- 📄 **google-sheets-integration.js** - Helper functions reference
- 📄 **apps-script-code.gs** - Copy this into Google Apps Script
- 📄 **GOOGLE_SHEETS_SETUP.md** - Detailed setup instructions
- 📄 **QUICK_SETUP_CHECKLIST.md** - This file!
- 📄 **styles.css** - Updated with form message styling (already modified)

## Features You Now Have

✅ Automatic form data storage to Google Sheets  
✅ Email notifications when responses arrive  
✅ Auto-confirmation emails sent to visitors  
✅ Professional form feedback messages  
✅ Loading state while form submits  
✅ Error handling and validation  
✅ Timestamps on all responses  

## Need Help?

1. **Google Apps Script errors?** 
   - Check the Executions tab in Apps Script editor
   - Verify email and sheet permissions

2. **Form not submitting?**
   - Open browser console (F12) and check for errors
   - Verify Deployment ID is correct

3. **Emails not sending?**
   - Check spam folder
   - Review MailApp send logs in Apps Script

---

**Status:** After completing all 4 phases, your integration is complete! 🎉
