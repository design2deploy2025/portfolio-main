/**
 * Google Sheets Integration for Contact Form
 * This file handles sending form data to Google Sheets via Google Apps Script
 */

// Replace this with your Google Apps Script deployment URL
const GOOGLE_APPS_SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbzthcmGVS1Yt-9YJTOvOhFzvYoWlSw_YYjsIXZqnsNjsB3ds3s26MCpISC8wenW8i8f/exec';

/**
 * Send form data to Google Sheets
 * @param {Object} formData - Object containing form fields
 * @returns {Promise} - Promise that resolves when data is sent
 */
async function submitToGoogleSheets(formData) {
  try {
    const response = await fetch(GOOGLE_APPS_SCRIPT_URL, {
      method: 'POST',
      mode: 'no-cors',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        name: formData.name,
        email: formData.email,
        message: formData.message,
        timestamp: new Date().toISOString(),
      }),
    });

    return { success: true, message: 'Form submitted successfully!' };
  } catch (error) {
    console.error('Error submitting to Google Sheets:', error);
    return { success: false, message: 'Error submitting form. Please try again.' };
  }
}

/**
 * Show success or error message to user
 * @param {HTMLElement} form - Form element
 * @param {string} message - Message to display
 * @param {boolean} isSuccess - Whether it's a success message
 */
function showFormMessage(form, message, isSuccess) {
  // Remove any existing message
  const existingMessage = form.querySelector('.form-message');
  if (existingMessage) {
    existingMessage.remove();
  }

  // Create message element
  const messageEl = document.createElement('div');
  messageEl.className = `form-message ${isSuccess ? 'success' : 'error'}`;
  messageEl.textContent = message;
  messageEl.setAttribute('role', 'alert');

  // Insert message before submit button
  const submitBtn = form.querySelector('button[type="submit"]');
  submitBtn.parentNode.insertBefore(messageEl, submitBtn);

  // Auto-remove after 5 seconds if success
  if (isSuccess) {
    setTimeout(() => {
      messageEl.remove();
    }, 5000);
  }
}

/**
 * Reset form fields
 * @param {HTMLElement} form - Form element
 */
function resetFormFields(form) {
  form.reset();
}

export { submitToGoogleSheets, showFormMessage, resetFormFields };
