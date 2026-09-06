/**
 * Google Apps Script for Design2Deploy Contact Form
 * This script receives form submissions and stores them in Google Sheets
 * with automatic email notifications
 * 
 * SETUP INSTRUCTIONS:
 * 1. Go to your Google Sheet → Extensions → Apps Script
 * 2. Replace all code with this file's content
 * 3. Update the configuration section below with your values
 * 4. Deploy as "Web app" with "Execute as" your email
 * 5. Copy the deployment ID to your website's script.js
 */

// ============================================================================
// CONFIGURATION - UPDATE THESE VALUES
// ============================================================================

const SHEET_NAME = "YOUR_SHEET_NAME"; // Example: "Design2Deploy Contact Responses"
const NOTIFICATION_EMAIL = "YOUR_EMAIL@gmail.com"; // Email that receives alerts
const RESPONSE_RECIPIENT = "design2deploy.2025@gmail.com"; // Contact email shown to visitors

// ============================================================================
// MAIN HANDLER - Receives data from website form
// ============================================================================

/**
 * Main function that handles POST requests from the website form
 * Google Apps Script automatically calls this function when data is sent
 */
function doPost(e) {
  try {
    // Parse the JSON data from the form
    const data = JSON.parse(e.postData.contents);
    
    // Get the Google Sheet
    const sheet = SpreadsheetApp.openById(SpreadsheetApp.getActiveSpreadsheet().getId());
    const ws = sheet.getSheetByName(SHEET_NAME);
    
    // Verify sheet exists
    if (!ws) {
      return ContentService
        .createTextOutput(JSON.stringify({ 
          success: false, 
          message: "Sheet not found. Check SHEET_NAME configuration." 
        }))
        .setMimeType(ContentService.MimeType.JSON);
    }
    
    // Format timestamp
    const timestamp = new Date().toLocaleString();
    
    // Add the response to the sheet
    ws.appendRow([
      timestamp,
      data.name,
      data.email,
      data.message
    ]);
    
    // Send notification email to admin
    sendNotificationEmail(data, timestamp);
    
    // Send confirmation email to the visitor
    sendConfirmationEmail(data.email, data.name);
    
    // Return success response
    return ContentService
      .createTextOutput(JSON.stringify({ 
        success: true, 
        message: "Data saved successfully" 
      }))
      .setMimeType(ContentService.MimeType.JSON);
      
  } catch (error) {
    Logger.log("Error in doPost: " + error.toString());
    return ContentService
      .createTextOutput(JSON.stringify({ 
        success: false, 
        message: error.toString() 
      }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}

// ============================================================================
// EMAIL FUNCTIONS
// ============================================================================

/**
 * Send admin notification email when new response is received
 */
function sendNotificationEmail(data, timestamp) {
  const subject = `New Contact Form Response: ${data.name}`;
  
  const htmlBody = `
    <!DOCTYPE html>
    <html>
      <head>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; }
          .header { background-color: #5EEAD4; padding: 20px; color: #090C13; border-radius: 4px 4px 0 0; }
          .header h2 { margin: 0; }
          .content { border: 1px solid #ddd; padding: 20px; border-radius: 0 0 4px 4px; }
          .field { margin-bottom: 15px; }
          .field-label { font-weight: bold; color: #5EEAD4; }
          .field-value { color: #666; }
          hr { border: none; border-top: 1px solid #eee; margin: 20px 0; }
          .footer { font-size: 12px; color: #999; margin-top: 20px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h2>New Contact Form Response</h2>
          </div>
          <div class="content">
            <div class="field">
              <span class="field-label">Submitted:</span>
              <div class="field-value">${timestamp}</div>
            </div>
            
            <div class="field">
              <span class="field-label">Name:</span>
              <div class="field-value">${escapeHtml(data.name)}</div>
            </div>
            
            <div class="field">
              <span class="field-label">Email:</span>
              <div class="field-value"><a href="mailto:${escapeHtml(data.email)}">${escapeHtml(data.email)}</a></div>
            </div>
            
            <div class="field">
              <span class="field-label">Message:</span>
              <div class="field-value">${escapeHtml(data.message).replace(/\n/g, '<br>')}</div>
            </div>
            
            <hr>
            
            <p>This response has been automatically saved to your Google Sheet and is ready for review.</p>
            
            <div class="footer">
              <p>Design2Deploy Contact Form Integration</p>
            </div>
          </div>
        </div>
      </body>
    </html>
  `;
  
  try {
    MailApp.sendEmail(
      NOTIFICATION_EMAIL, 
      subject, 
      "", 
      { 
        htmlBody: htmlBody,
        replyTo: data.email
      }
    );
    Logger.log("Notification email sent to " + NOTIFICATION_EMAIL);
  } catch (error) {
    Logger.log("Error sending notification email: " + error.toString());
  }
}

/**
 * Send confirmation email to the form visitor
 */
function sendConfirmationEmail(userEmail, userName) {
  const subject = "We received your message — Design2Deploy";
  
  const htmlBody = `
    <!DOCTYPE html>
    <html>
      <head>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; }
          .header { background-color: #5EEAD4; padding: 20px; color: #090C13; border-radius: 4px 4px 0 0; }
          .content { border: 1px solid #ddd; padding: 20px; border-radius: 0 0 4px 4px; background-color: #f9f9f9; }
          .cta-button { 
            display: inline-block; 
            background-color: #5EEAD4; 
            color: #090C13; 
            padding: 12px 24px; 
            text-decoration: none; 
            border-radius: 4px; 
            font-weight: bold;
            margin: 15px 10px 15px 0;
          }
          .cta-button:hover { background-color: #3aa89f; }
          .footer { font-size: 12px; color: #999; margin-top: 20px; text-align: center; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h2>Thank You for Reaching Out!</h2>
          </div>
          <div class="content">
            <p>Hi ${escapeHtml(userName)},</p>
            
            <p>Thanks for submitting your project details to Design2Deploy! We've received your message and will review it shortly.</p>
            
            <p><strong>What happens next?</strong></p>
            <ul>
              <li>We'll carefully review your message and requirements</li>
              <li>You can expect to hear from us within 1 business day</li>
              <li>We'll discuss next steps and answer any questions you have</li>
            </ul>
            
            <p><strong>In the meantime:</strong></p>
            <ul>
              <li>Book a quick intro call to discuss your project</li>
              <li>Email us directly at ${escapeHtml(RESPONSE_RECIPIENT)}</li>
              <li>Check out our work on our website</li>
            </ul>
            
            <div style="text-align: center; margin: 30px 0;">
              <a href="https://calendly.com/design2deploy-2025/30min" class="cta-button">Book a 30-Minute Call</a>
            </div>
            
            <p>We're excited to learn more about your business and see how we can help!</p>
            
            <p>Best regards,<br><strong>The Design2Deploy Team</strong></p>
            
            <div class="footer">
              <p>design2deploy.2025@gmail.com</p>
            </div>
          </div>
        </div>
      </body>
    </html>
  `;
  
  try {
    MailApp.sendEmail(
      userEmail, 
      subject, 
      "", 
      { htmlBody: htmlBody }
    );
    Logger.log("Confirmation email sent to " + userEmail);
  } catch (error) {
    Logger.log("Error sending confirmation email: " + error.toString());
  }
}

// ============================================================================
// UTILITY FUNCTIONS
// ============================================================================

/**
 * Escape HTML special characters to prevent injection
 */
function escapeHtml(text) {
  if (!text) return "";
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

/**
 * Test function - Run this to verify everything is working
 * From the Apps Script editor: Run → testDeployment
 */
function testDeployment() {
  try {
    const sheet = SpreadsheetApp.getActiveSpreadsheet();
    const ws = sheet.getSheetByName(SHEET_NAME);
    
    if (!ws) {
      Logger.log("ERROR: Sheet '" + SHEET_NAME + "' not found!");
      return;
    }
    
    // Add test data
    const timestamp = new Date().toLocaleString();
    ws.appendRow([
      timestamp,
      "Test User",
      "test@example.com",
      "This is a test message to verify the integration is working correctly."
    ]);
    
    Logger.log("✓ Test data added successfully!");
    Logger.log("✓ Sheet name verified: " + SHEET_NAME);
    Logger.log("✓ Your deployment is ready to use!");
    
  } catch (error) {
    Logger.log("✗ Error during test: " + error.toString());
  }
}

// ============================================================================
// ADVANCED OPTIONAL FUNCTIONS
// ============================================================================

/**
 * Optional: Get row count of responses
 * Use this to check how many responses you've received
 */
function getResponseCount() {
  const sheet = SpreadsheetApp.getActiveSpreadsheet();
  const ws = sheet.getSheetByName(SHEET_NAME);
  const count = ws.getLastRow() - 1; // Subtract 1 for header row
  Logger.log("Total responses: " + count);
  return count;
}

/**
 * Optional: Clear test data (if you ran the test function)
 * Be careful - this will delete rows! 
 * Modify the range as needed
 */
function clearTestData() {
  const sheet = SpreadsheetApp.getActiveSpreadsheet();
  const ws = sheet.getSheetByName(SHEET_NAME);
  
  // This example clears rows 2-5 (adjust as needed)
  // ws.deleteRows(2, 4);
  
  Logger.log("To use this function, uncomment the deleteRows line and specify your range");
}
