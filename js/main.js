// ============================================
// IRON CAGE — shared frontend logic
// Talks to the backend at /api/* (see backend/server.js)
// ============================================

const API_BASE = ''; // same-origin; change if backend is hosted elsewhere

// ---------- Mobile nav ----------
document.addEventListener('DOMContentLoaded', () => {
  const toggle = document.querySelector('.nav-toggle');
  const links = document.querySelector('.nav-links');
  if (toggle && links) {
    toggle.addEventListener('click', () => links.classList.toggle('open'));
  }
});

// ---------- Helpers ----------
function showFormMsg(el, text, ok) {
  el.textContent = text;
  el.classList.remove('ok', 'err');
  el.classList.add('show', ok ? 'ok' : 'err');
}

async function postJSON(path, data) {
  const res = await fetch(API_BASE + path, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  const body = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(body.error || 'Something went wrong. Try again.');
  return body;
}

// ---------- Contact form (contact.html) ----------
function initContactForm() {
  const form = document.getElementById('contact-form');
  if (!form) return;
  const msg = document.getElementById('contact-msg');

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const submitBtn = form.querySelector('button[type="submit"]');
    submitBtn.disabled = true;
    submitBtn.textContent = 'Sending...';

    const data = {
      name: form.name.value.trim(),
      email: form.email.value.trim(),
      message: form.message.value.trim(),
    };

    try {
      await postJSON('/api/contact', data);
      showFormMsg(msg, 'Message received. A coach will get back to you within one business day.', true);
      form.reset();
    } catch (err) {
      showFormMsg(msg, err.message, false);
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = 'Send Message';
    }
  });
}

// ---------- Membership signup form (membership.html) ----------
function initMembershipForm() {
  const form = document.getElementById('membership-form');
  if (!form) return;
  const msg = document.getElementById('membership-msg');

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const submitBtn = form.querySelector('button[type="submit"]');
    submitBtn.disabled = true;
    submitBtn.textContent = 'Submitting...';

    const data = {
      name: form.name.value.trim(),
      email: form.email.value.trim(),
      phone: form.phone.value.trim(),
      plan: form.plan.value,
    };

    try {
      await postJSON('/api/membership', data);
      showFormMsg(msg, `Application received for the ${data.plan} plan. We'll email you to set up your first session.`, true);
      form.reset();
    } catch (err) {
      showFormMsg(msg, err.message, false);
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = 'Apply Now';
    }
  });
}

// ---------- Load trainers from backend (trainers.html) ----------
async function loadTrainers() {
  const grid = document.getElementById('trainers-grid');
  if (!grid) return;

  try {
    const res = await fetch(API_BASE + '/api/trainers');
    const trainers = await res.json();
    grid.innerHTML = trainers.map(t => `
      <div class="trainer-card">
        <div class="trainer-photo">${t.initials}</div>
        <div class="trainer-body">
          <span class="role">${t.role}</span>
          <h3>${t.name}</h3>
          <p>${t.bio}</p>
          <div class="tags">
            ${t.tags.map(tag => `<span class="tag">${tag}</span>`).join('')}
          </div>
        </div>
      </div>
    `).join('');
  } catch (err) {
    grid.innerHTML = `<p class="lead">Couldn't load trainer roster. Refresh, or check that the backend server is running.</p>`;
  }
}

// ---------- Load plans from backend (membership.html) ----------
async function loadPlans() {
  const grid = document.getElementById('plans-grid');
  const select = document.getElementById('plan-select');
  if (!grid && !select) return;

  try {
    const res = await fetch(API_BASE + '/api/plans');
    const plans = await res.json();

    if (grid) {
      grid.innerHTML = plans.map(p => `
        <div class="plan ${p.featured ? 'featured' : ''}">
          <div class="plan-name">${p.name}</div>
          <div class="plan-price">$${p.price}<span>/${p.period}</span></div>
          <div class="plan-desc">${p.desc}</div>
          <ul class="plan-features">
            ${p.features.map(f => `<li>${f}</li>`).join('')}
          </ul>
          <a href="#membership-form" class="btn btn-primary">Choose ${p.name}</a>
        </div>
      `).join('');
    }

    if (select) {
      select.innerHTML = plans.map(p => `<option value="${p.name}">${p.name} — $${p.price}/${p.period}</option>`).join('');
    }
  } catch (err) {
    if (grid) grid.innerHTML = `<p class="lead">Couldn't load membership plans. Refresh, or check that the backend server is running.</p>`;
  }
}

document.addEventListener('DOMContentLoaded', () => {
  initContactForm();
  initMembershipForm();
  loadTrainers();
  loadPlans();
});
