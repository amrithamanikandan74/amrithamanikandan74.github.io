document.addEventListener('DOMContentLoaded', function () {
  const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Interactive background light tracking over technical grid
  if (!reduceMotion) {
    window.addEventListener('mousemove', function (e) {
      document.documentElement.style.setProperty('--mouse-x', e.clientX + 'px');
      document.documentElement.style.setProperty('--mouse-y', e.clientY + 'px');
    });
  }

  // Creative background canvas tone switcher
  const themeBtns = document.querySelectorAll('.theme-dot-btn');
  if (themeBtns.length) {
    let savedTheme = localStorage.getItem('amritha-portfolio-theme') || 'pink';
    if (savedTheme !== 'pink' && savedTheme !== 'blue' && savedTheme !== 'dark') {
      savedTheme = 'pink';
      localStorage.setItem('amritha-portfolio-theme', 'pink');
    }
    document.body.setAttribute('data-theme', savedTheme);
    themeBtns.forEach(btn => {
      if (btn.dataset.theme === savedTheme) btn.classList.add('active');
      else btn.classList.remove('active');

      btn.addEventListener('click', () => {
        const theme = btn.dataset.theme;
        document.body.setAttribute('data-theme', theme);
        localStorage.setItem('amritha-portfolio-theme', theme);
        themeBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
      });
    });
  }

  // ============================================
  // 1. MOBILE NAV TOGGLE & SCROLLSPY
  // ============================================
  const toggle = document.querySelector('.nav-toggle');
  const links = document.querySelector('nav.links');
  if (toggle && links) {
    toggle.addEventListener('click', function () {
      links.classList.toggle('open');
    });
    links.querySelectorAll('a').forEach(function (a) {
      a.addEventListener('click', function () { links.classList.remove('open'); });
    });
  }

  const navAnchors = document.querySelectorAll('nav.links a[href^="#"]');
  const sections = document.querySelectorAll('section[id]');

  if (sections.length > 0 && navAnchors.length > 0) {
    function updateScrollSpy() {
      let currentId = '';
      const scrollPos = window.scrollY + 140;

      sections.forEach(sec => {
        const top = sec.offsetTop;
        const height = sec.offsetHeight;
        if (scrollPos >= top && scrollPos < top + height) {
          currentId = sec.getAttribute('id');
        }
      });

      if (currentId) {
        navAnchors.forEach(a => {
          const href = a.getAttribute('href');
          if (href === '#' + currentId) {
            a.classList.add('active');
          } else {
            a.classList.remove('active');
          }
        });
      }
    }
    window.addEventListener('scroll', updateScrollSpy);
    updateScrollSpy();
  }

  // Smooth scroll for internal anchor links
  document.querySelectorAll('a[href*="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
      const href = this.getAttribute('href');
      const hashIndex = href.indexOf('#');
      if (hashIndex !== -1) {
        const targetId = href.substring(hashIndex + 1);
        const targetEl = document.getElementById(targetId);
        if (targetEl) {
          e.preventDefault();
          targetEl.scrollIntoView({ behavior: 'smooth' });
          if (history.pushState) {
            history.pushState(null, null, '#' + targetId);
          }
        }
      }
    });
  });

  // ============================================
  // 2. PROJECT & SKILL FILTER TABS
  // ============================================
  const filterBtns = document.querySelectorAll('.filter-btn');
  const projectCards = document.querySelectorAll('.project');
  const skillCardsList = document.querySelectorAll('.skill-card');

  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      // Find siblings filter-buttons in the same container
      const parentContainer = btn.closest('.filter-tabs');
      if (parentContainer) {
        parentContainer.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
      }
      btn.classList.add('active');
      const cat = btn.dataset.filter;

      // If clicked inside project filter
      if (btn.closest('#projects')) {
        projectCards.forEach(p => {
          if (cat === 'all' || p.dataset.category === cat) {
            p.style.display = 'flex';
            p.style.opacity = '1';
          } else {
            p.style.display = 'none';
          }
        });
      }

      // If clicked inside skills filter
      if (btn.closest('#skills')) {
        skillCardsList.forEach(s => {
          if (cat === 'all' || s.dataset.category === cat) {
            s.style.display = 'block';
            s.style.opacity = '1';
          } else {
            s.style.display = 'none';
          }
        });
      }
    });
  });

  // ============================================
  // 3. CONTACT FORM GMAIL SUBMISSION
  // ============================================
  const contactForm = document.getElementById('contact-form');
  if (contactForm) {
    contactForm.addEventListener('submit', async function (e) {
      e.preventDefault();

      const nameInput = document.getElementById('name');
      const emailInput = document.getElementById('from-email');
      const messageInput = document.getElementById('message');

      const name = nameInput ? nameInput.value.trim() : '';
      const email = emailInput ? emailInput.value.trim() : '';
      const message = messageInput ? messageInput.value.trim() : '';

      const btn = contactForm.querySelector('button[type="submit"]');
      const originalBtnHTML = btn ? btn.innerHTML : '<span>Send Message</span>';

      let statusBox = contactForm.querySelector('.form-status-msg');
      if (!statusBox) {
        statusBox = document.createElement('div');
        statusBox.className = 'form-status-msg';
        contactForm.appendChild(statusBox);
      }

      if (btn) {
        btn.disabled = true;
        btn.innerHTML = '<span>Sending...</span> <svg class="svg-icon rotating" viewBox="0 0 24 24"><line x1="12" y1="2" x2="12" y2="6"></line><line x1="12" y1="18" x2="12" y2="22"></line><line x1="4.93" y1="4.93" x2="7.76" y2="7.76"></line><line x1="16.24" y1="16.24" x2="19.07" y2="19.07"></line><line x1="2" y1="12" x2="6" y2="12"></line><line x1="18" y1="12" x2="22" y2="12"></line><line x1="4.93" y1="19.07" x2="7.76" y2="16.24"></line><line x1="16.24" y1="7.76" x2="19.07" y2="4.93"></line></svg>';
        btn.style.opacity = '0.7';
      }
      statusBox.style.display = 'none';

      try {
        const response = await fetch('https://formsubmit.co/ajax/amritha.manikandan74@gmail.com', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json'
          },
          body: JSON.stringify({
            name: name,
            email: email,
            message: message,
            _subject: `New Portfolio Message from ${name} (${email})`,
            _template: 'table',
            _captcha: 'false'
          })
        });

        const data = await response.json();
        const isSuccess = data && (data.success === 'true' || data.success === true);

        if (isSuccess) {
          contactForm.reset();
          if (btn) {
            btn.innerHTML = '<span>Message Sent!</span> <svg class="svg-icon" viewBox="0 0 24 24"><polyline points="20 6 9 17 4 12"></polyline></svg>';
            btn.style.background = '#10b981';
            btn.style.borderColor = '#10b981';
            btn.style.opacity = '1';
            btn.disabled = false;
          }

          statusBox.style.display = 'block';
          statusBox.style.borderColor = '#a7f3d0';
          statusBox.style.background = '#ecfdf5';
          statusBox.style.color = '#065f46';
          statusBox.innerHTML = `
            <strong>Thank you, ${name || 'there'}!</strong> Your message has been sent directly to amritha.manikandan74@gmail.com.
          `;

          setTimeout(() => {
            if (btn) {
              btn.innerHTML = originalBtnHTML;
              btn.style.background = '';
              btn.style.borderColor = '';
            }
          }, 5000);
        } else {
          throw new Error(data ? data.message : 'Submission not successful');
        }
      } catch (err) {
        console.warn('Form notice:', err);
        if (btn) {
          btn.disabled = false;
          btn.style.opacity = '1';
          btn.innerHTML = originalBtnHTML;
        }

        const subject = encodeURIComponent('Portfolio Contact from ' + name);
        const body = encodeURIComponent(message + '\n\n— ' + name + ' (' + email + ')');
        const mailtoUrl = 'mailto:amritha.manikandan74@gmail.com?subject=' + subject + '&body=' + body;

        statusBox.style.display = 'block';
        statusBox.style.borderColor = '#e4e4e7';
        statusBox.style.background = '#f4f4f5';
        statusBox.style.color = '#09090b';
        statusBox.innerHTML = `
          <p style="margin: 0 0 8px 0;">You can send this message directly via your email client:</p>
          <div class="form-status-actions">
            <a href="${mailtoUrl}" class="form-status-btn primary">Open Email App</a>
            <button type="button" class="form-status-btn ghost" id="copy-email-btn">Copy Email</button>
          </div>
        `;

        const copyBtn = document.getElementById('copy-email-btn');
        if (copyBtn) {
          copyBtn.addEventListener('click', () => {
            if (navigator.clipboard) {
              navigator.clipboard.writeText('amritha.manikandan74@gmail.com').then(() => {
                copyBtn.textContent = 'Copied!';
                setTimeout(() => { copyBtn.textContent = 'Copy Email'; }, 2000);
              });
            }
          });
        }
      }
    });
  }
});