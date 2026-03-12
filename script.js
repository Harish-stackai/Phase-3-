// script.js

(function () {
    'use strict';
  
    document.addEventListener('DOMContentLoaded', () => {
      const form = document.querySelector('form');
      const participantsTable = document.querySelector('.participants table');
      const declarationCheckbox = document.querySelector('.declaration input[type="checkbox"]');
  
      if (!form || !participantsTable || !declarationCheckbox) {
        console.warn('Required form elements not found. Registration script not initialized.');
        return;
      }
  
      // Turn off browser default validation UI
      form.noValidate = true;
  
      const ui = createFormUI(form);
  
      form.addEventListener('submit', (event) => {
        event.preventDefault();
        handleSubmit(form, participantsTable, declarationCheckbox, ui);
      });
  
      form.addEventListener('reset', () => {
        ui.clearMessages();
      });
    });
  
    /**
     * Create and manage UI helpers for messages.
     */
    function createFormUI(form) {
      const messagesContainer = document.createElement('div');
      messagesContainer.className = 'form-messages';
      messagesContainer.setAttribute('aria-live', 'polite');
      messagesContainer.style.margin = '10px 0';
      messagesContainer.style.textAlign = 'left';
      form.insertBefore(messagesContainer, form.firstChild);
  
      function showErrors(errors) {
        if (!errors || errors.length === 0) {
          clearMessages();
          return;
        }
        messagesContainer.innerHTML =
          '<ul style="color:#d32f2f; padding-left:20px; margin:0;">' +
          errors.map((e) => `<li>${escapeHtml(e)}</li>`).join('') +
          '</ul>';
  
        const firstInput = form.querySelector('input, select, textarea');
        if (firstInput) {
          firstInput.focus();
        }
      }
  
      function showSuccess(message) {
        messagesContainer.innerHTML =
          `<p style="color:#2e7d32; margin:0;">${escapeHtml(message)}</p>`;
      }
  
      function clearMessages() {
        messagesContainer.innerHTML = '';
      }
  
      return { showErrors, showSuccess, clearMessages };
    }
  
    function handleSubmit(form, participantsTable, declarationCheckbox, ui) {
      const submitButton = form.querySelector('input[type="submit"], button[type="submit"]');
      if (submitButton) {
        submitButton.disabled = true;
      }
  
      const formData = collectFormData(form, declarationCheckbox);
      const errors = validateFormData(formData);
  
      if (errors.length > 0) {
        ui.showErrors(errors);
        if (submitButton) submitButton.disabled = false;
        return;
      }
  
      appendParticipantRow(participantsTable, formData);
      ui.showSuccess('Registration successful.');
  
      showSummaryDialog(formData);
      form.reset();
  
      if (submitButton) {
        submitButton.disabled = false;
      }
    }
  
    function collectFormData(form, declarationCheckbox) {
      const nameInput = form.querySelector('input[name="name"]');
      const emailInput = form.querySelector('input[name="email"]');
      const phoneInput = form.querySelector('input[name="phone"]');
      const dobInput = form.querySelector('input[name="dob"]');
      const organizationInput = form.querySelector('input[name="organization"]');
      const eventSelect = form.querySelector('select[name="event"]');
      const genderRadio = form.querySelector('input[name="gender"]:checked');
      const modeRadio = form.querySelector('input[name="mode"]:checked');
  
      return {
        name: safeValue(nameInput),
        email: safeValue(emailInput),
        phone: safeValue(phoneInput),
        dob: dobInput && dobInput.value ? dobInput.value : '',
        organization: safeValue(organizationInput),
        event: eventSelect ? eventSelect.value : '',
        gender: genderRadio ? getRadioLabelText(genderRadio) : '',
        mode: modeRadio ? getRadioLabelText(modeRadio) : '',
        isDeclarationChecked: !!declarationCheckbox.checked
      };
    }
  
    function validateFormData(data) {
      const errors = [];
  
      if (!data.name) errors.push('Full Name is required.');
      if (!data.email) errors.push('Email is required.');
      if (!data.phone) errors.push('Phone Number is required.');
      if (!data.dob) errors.push('Date of Birth is required.');
      if (!data.gender) errors.push('Please select a Gender.');
      if (!data.event || data.event === '-- Select an Event --') {
        errors.push('Please select an Event.');
      }
      if (!data.mode) errors.push('Please select Mode of Participation.');
      if (!data.organization) errors.push('College / Company Name is required.');
      if (!data.isDeclarationChecked) {
        errors.push('You must confirm that the details are correct.');
      }
  
      const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (data.email && !emailPattern.test(data.email)) {
        errors.push('Please enter a valid Email address.');
      }
  
      const phonePattern = /^[0-9]{10}$/;
      if (data.phone && !phonePattern.test(data.phone)) {
        errors.push('Phone Number must be exactly 10 digits (0–9).');
      }
  
      return errors;
    }
  
    function appendParticipantRow(table, data) {
      const tbody = table.tBodies[0] || table;
      const row = document.createElement('tr');
  
      row.innerHTML = [
        `<td>${escapeHtml(data.name)}</td>`,
        `<td>${escapeHtml(data.email)}</td>`,
        `<td>${escapeHtml(data.phone)}</td>`,
        `<td>${escapeHtml(data.event)}</td>`,
        `<td>${escapeHtml(data.mode)}</td>`
      ].join('');
  
      tbody.appendChild(row);
    }
  
    function showSummaryDialog(data) {
      const summary =
        'Registration successful!\n\n' +
        `Name: ${data.name}\n` +
        `Email: ${data.email}\n` +
        `Phone: ${data.phone}\n` +
        `Gender: ${data.gender}\n` +
        `Event: ${data.event}\n` +
        `Mode: ${data.mode}\n` +
        `Organization: ${data.organization}\n` +
        `Date of Birth: ${data.dob}`;
  
      alert(summary);
    }
  
    function safeValue(input) {
      return input && typeof input.value === 'string' ? input.value.trim() : '';
    }
  
    function getRadioLabelText(radio) {
      if (!radio) return '';
      let node = radio.nextSibling;
      while (node && node.nodeType !== Node.TEXT_NODE) {
        node = node.nextSibling;
      }
      return node ? node.textContent.trim() : '';
    }
  
    function escapeHtml(str) {
      return String(str).replace(/[&<>"']/g, (char) => {
        const map = {
          '&': '&amp;',
          '<': '&lt;',
          '>': '&gt;',
          '"': '&quot;',
          "'": '&#039;'
        };
        return map[char] || char;
      });
    }
  })();