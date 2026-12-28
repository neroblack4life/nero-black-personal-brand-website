// Nero Black — interactive workflow handoff + honest contact form

document.addEventListener('DOMContentLoaded', () => {
  const modeButtons = document.querySelectorAll('.mode-btn');
  const steps = Array.from(document.querySelectorAll('.step'));
  const result = document.getElementById('board-result');

  function setMode(mode) {
    const agentic = mode === 'agentic';

    modeButtons.forEach((btn) => {
      const active = btn.dataset.mode === mode;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', String(active));
    });

    steps.forEach((step, index) => {
      step.classList.remove('is-agent', 'is-checkpoint');
      const owner = step.querySelector('.step-owner');

      if (!agentic) {
        owner.textContent = 'You';
        return;
      }

      // Steps 0-3 run automatically; step 4 is the human approval gate; step 5 follows.
      if (index === 4) {
        step.classList.add('is-checkpoint');
        owner.textContent = 'You approve';
      } else {
        step.classList.add('is-agent');
        owner.textContent = 'Agent';
      }
    });

    result.textContent = agentic
      ? 'Four steps run on their own. You approve the project folder, then the welcome packet goes out.'
      : 'Six manual steps. You do all of them every time.';
  }

  modeButtons.forEach((btn) => {
    btn.addEventListener('click', () => setMode(btn.dataset.mode));
  });

  // Contact form: POST to a configured endpoint, or open a prefilled email draft.
  // Never claim a message was sent when no backend received it.
  const form = document.getElementById('contact-form');
  const status = document.getElementById('form-status');
  const submit = document.getElementById('submit-btn');

  if (form && status && submit) {
    form.addEventListener('submit', async (event) => {
      event.preventDefault();

      const data = new FormData(form);
      const name = String(data.get('name') || '').trim();
      const email = String(data.get('email') || '').trim();
      const topic = form.elements.topic.selectedOptions[0]?.textContent || '';
      const message = String(data.get('message') || '').trim();
      const endpoint = form.dataset.endpoint?.trim();
      const to = form.dataset.email?.trim();

      if (endpoint) {
        submit.disabled = true;
        status.textContent = 'Sending…';
        try {
          const response = await fetch(endpoint, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
            body: JSON.stringify({ name, email, topic, message }),
          });
          if (!response.ok) throw new Error(`HTTP ${response.status}`);
          status.textContent = `Thanks, ${name}. Your note is in — I'll reply shortly.`;
          form.reset();
        } catch (error) {
          status.textContent = `Couldn't send right now. Please email ${to || 'me'} directly instead.`;
        } finally {
          submit.disabled = false;
        }
        return;
      }

      if (!to) {
        status.textContent = 'No email address is configured on this form yet.';
        return;
      }

      const subject = `Workflow enquiry from ${name}`;
      const body = [
        `Name: ${name}`,
        `Email: ${email}`,
        `Topic: ${topic}`,
        '',
        message,
      ].join('\n');

      const mailto = `mailto:${to}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
      status.textContent = `Opening your email app with a draft to ${to}. If it doesn't open, write to ${to} directly.`;
      window.location.href = mailto;
    });
  }
});
