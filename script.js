document.addEventListener('DOMContentLoaded', function () {
  const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ============================================
  // 1. MOBILE NAV TOGGLE & SCROLLSPY ACTIVE LINK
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

  const here = location.pathname.split('/').pop() || 'index.html';
  const navAnchors = document.querySelectorAll('nav.links a');
  const sections = document.querySelectorAll('section[id]');

  if (sections.length > 1 && (here === 'index.html' || here === '')) {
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
          if (href === '#' + currentId || href.endsWith('#' + currentId)) {
            a.classList.add('active');
          } else {
            a.classList.remove('active');
          }
        });
      }
    }
    window.addEventListener('scroll', updateScrollSpy);
    updateScrollSpy();
  } else {
    navAnchors.forEach(function (a) {
      if (a.getAttribute('href') === here) a.classList.add('active');
    });
  }

  // Smooth scroll for internal anchor links
  document.querySelectorAll('a[href*="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
      const href = this.getAttribute('href');
      const hashIndex = href.indexOf('#');
      if (hashIndex !== -1) {
        const targetId = href.substring(hashIndex + 1);
        const targetEl = document.getElementById(targetId);
        if (targetEl && (href.startsWith('#') || href.startsWith('index.html#') || location.pathname.endsWith('index.html') || location.pathname === '/' || location.pathname === '')) {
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
  // 2. CUSTOM MAGNETIC CURSOR
  // ============================================
  if (!reduceMotion && window.innerWidth > 900) {
    const cursor = document.createElement('div');
    cursor.className = 'custom-cursor';
    const cursorDot = document.createElement('div');
    cursorDot.className = 'custom-cursor-dot';
    document.body.appendChild(cursor);
    document.body.appendChild(cursorDot);

    let mouseX = -100, mouseY = -100;
    let cursorX = -100, cursorY = -100;

    window.addEventListener('mousemove', e => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      cursorDot.style.left = mouseX + 'px';
      cursorDot.style.top = mouseY + 'px';
    });

    function renderCursor() {
      cursorX += (mouseX - cursorX) * 0.18;
      cursorY += (mouseY - cursorY) * 0.18;
      cursor.style.left = cursorX + 'px';
      cursor.style.top = cursorY + 'px';
      requestAnimationFrame(renderCursor);
    }
    renderCursor();

    const hoverables = 'a, button, input, textarea, .tag, .filter-btn, .node-dot';
    document.addEventListener('mouseover', e => {
      if (e.target.closest(hoverables)) cursor.classList.add('hovering');
    });
    document.addEventListener('mouseout', e => {
      if (e.target.closest(hoverables)) cursor.classList.remove('hovering');
    });
  }

  // ============================================
  // 3. MULTI-COLORED VECTOR CANVAS PARTICLE SYSTEM
  // ============================================
  const canvas = document.getElementById('vector-canvas');
  if (canvas && !reduceMotion) {
    const ctx = canvas.getContext('2d');
    let width = canvas.width = window.innerWidth;
    let height = canvas.height = window.innerHeight;

    window.addEventListener('resize', () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    });

    const colorPalette = [
      'rgba(0, 242, 254, ',   // Cyan
      'rgba(168, 85, 247, ',  // Purple
      'rgba(245, 158, 11, ',  // Amber
      'rgba(16, 185, 129, ',  // Emerald
      'rgba(236, 72, 153, '   // Pink
    ];

    const particles = [];
    const numParticles = Math.min(Math.floor(window.innerWidth / 20), 70);
    let mouse = { x: null, y: null, maxDist: 170 };

    window.addEventListener('mousemove', e => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
    });

    window.addEventListener('mouseleave', () => {
      mouse.x = null;
      mouse.y = null;
    });

    class Particle {
      constructor() {
        this.x = Math.random() * width;
        this.y = Math.random() * height;
        this.vx = (Math.random() - 0.5) * 0.7;
        this.vy = (Math.random() - 0.5) * 0.7;
        this.radius = Math.random() * 2.2 + 1.2;
        this.baseColor = colorPalette[Math.floor(Math.random() * colorPalette.length)];
      }

      update() {
        this.x += this.vx;
        this.y += this.vy;

        if (this.x < 0 || this.x > width) this.vx *= -1;
        if (this.y < 0 || this.y > height) this.vy *= -1;

        // Mouse attraction
        if (mouse.x !== null) {
          let dx = mouse.x - this.x;
          let dy = mouse.y - this.y;
          let dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < mouse.maxDist) {
            let force = (mouse.maxDist - dist) / mouse.maxDist;
            this.x += (dx / dist) * force * 0.9;
            this.y += (dy / dist) * force * 0.9;
          }
        }
      }

      draw() {
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
        ctx.fillStyle = this.baseColor + '0.75)';
        ctx.fill();
      }
    }

    for (let i = 0; i < numParticles; i++) {
      particles.push(new Particle());
    }

    function animateParticles() {
      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < particles.length; i++) {
        particles[i].update();
        particles[i].draw();

        for (let j = i + 1; j < particles.length; j++) {
          let dx = particles[i].x - particles[j].x;
          let dy = particles[i].y - particles[j].y;
          let dist = Math.sqrt(dx * dx + dy * dy);

          if (dist < 135) {
            let alpha = (1 - dist / 135) * 0.25;
            ctx.beginPath();
            ctx.moveTo(particles[i].x, particles[i].y);
            ctx.lineTo(particles[j].x, particles[j].y);
            ctx.strokeStyle = particles[i].baseColor + `${alpha})`;
            ctx.lineWidth = 0.9;
            ctx.stroke();
          }
        }
      }
      requestAnimationFrame(animateParticles);
    }
    animateParticles();
  }

  // ============================================
  // 4. ROTATING MULTI-PHRASE HERO TYPEWRITER
  // ============================================
  const typedEl = document.getElementById('typed-eyebrow');
  if (typedEl && !reduceMotion) {
    const phrases = [
      "Palakkad, Kerala  /  open to Data Science, AI/ML & Gen AI roles",
      "Data Science, Gen AI & RAG Pipelines",
      "Python, Pandas, SQL, FastAPI & React developer",
      "Turning raw data & embeddings into actionable insights"
    ];
    let phraseIndex = 0;
    let charIndex = 0;
    let isDeleting = false;

    function typeLoop() {
      const currentPhrase = phrases[phraseIndex];

      if (isDeleting) {
        typedEl.textContent = currentPhrase.substring(0, charIndex - 1);
        charIndex--;
      } else {
        typedEl.textContent = currentPhrase.substring(0, charIndex + 1);
        charIndex++;
      }

      let typeSpeed = isDeleting ? 18 : 34;

      if (!isDeleting && charIndex === currentPhrase.length) {
        typeSpeed = 2400; // Pause at full phrase
        isDeleting = true;
      } else if (isDeleting && charIndex === 0) {
        isDeleting = false;
        phraseIndex = (phraseIndex + 1) % phrases.length;
        typeSpeed = 400;
      }

      setTimeout(typeLoop, typeSpeed);
    }
    typeLoop();
  }

  // ============================================
  // 5. SCROLL REVEALS & ANIMATED STAT COUNTERS
  // ============================================
  const revealElements = document.querySelectorAll(
    '.hero > div, .graph-panel, .section-head, .card, ' +
    '.timeline-item, .project, .skill-card, .contact-grid > *'
  );

  if (!reduceMotion && 'IntersectionObserver' in window) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.style.opacity = 1;
          entry.target.style.transform = 'translateY(0)';
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.1 });

    revealElements.forEach(el => {
      el.style.opacity = 0;
      el.style.transform = 'translateY(20px)';
      el.style.transition = 'opacity 0.5s cubic-bezier(.2,.7,.3,1), transform 0.5s cubic-bezier(.2,.7,.3,1)';
      observer.observe(el);
    });
  }

  // Stat Counter Animation
  const statNumbers = document.querySelectorAll('.hero-stats .num');
  if (statNumbers.length && !reduceMotion && 'IntersectionObserver' in window) {
    const statObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const el = entry.target;
          const target = parseFloat(el.getAttribute('data-target') || el.textContent);
          const isDecimal = target % 1 !== 0;
          let current = 0;
          const duration = 1200;
          const stepTime = 30;
          const steps = duration / stepTime;
          const increment = target / steps;

          const timer = setInterval(() => {
            current += increment;
            if (current >= target) {
              el.textContent = isDecimal ? target.toFixed(1) : target;
              clearInterval(timer);
            } else {
              el.textContent = isDecimal ? current.toFixed(1) : Math.floor(current);
            }
          }, stepTime);

          statObserver.unobserve(el);
        }
      });
    }, { threshold: 0.5 });

    statNumbers.forEach(num => {
      num.setAttribute('data-target', num.textContent);
      statObserver.observe(num);
    });
  }

  // ============================================
  // 6. PROJECT & SKILL FILTER TABS
  // ============================================
  const filterBtns = document.querySelectorAll('.filter-btn');
  const projectCards = document.querySelectorAll('.project');
  const skillCardsList = document.querySelectorAll('.skill-card');

  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const cat = btn.dataset.filter;

      // Filter projects
      if (projectCards.length) {
        projectCards.forEach(p => {
          if (cat === 'all' || p.dataset.category === cat) {
            p.style.display = 'flex';
            p.style.opacity = '1';
          } else {
            p.style.display = 'none';
          }
        });
      }

      // Filter skills
      if (skillCardsList.length) {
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
  // 7. CONTACT FORM DIRECT GMAIL SUBMISSION
  // ============================================
  const contactForm = document.getElementById('contact-form');
  if (contactForm) {
    contactForm.addEventListener('submit', async function (e) {
      e.preventDefault();
      
      const nameInput = document.getElementById('name');
      const emailInput = document.getElementById('from-email');
      const messageInput = document.getElementById('message');
      
      const name = nameInput?.value?.trim() || '';
      const email = emailInput?.value?.trim() || '';
      const message = messageInput?.value?.trim() || '';
      
      const btn = contactForm.querySelector('button[type="submit"]');
      const originalBtnHTML = btn ? btn.innerHTML : '<span>Send Message</span>';

      // Inline status message container
      let statusBox = contactForm.querySelector('.form-status-msg');
      if (!statusBox) {
        statusBox = document.createElement('div');
        statusBox.className = 'form-status-msg';
        contactForm.appendChild(statusBox);
      }

      // Set sending UI state
      if (btn) {
        btn.disabled = true;
        btn.innerHTML = '<span>Sending to Gmail...</span> <svg class="svg-icon rotating" viewBox="0 0 24 24"><line x1="12" y1="2" x2="12" y2="6"></line><line x1="12" y1="18" x2="12" y2="22"></line><line x1="4.93" y1="4.93" x2="7.76" y2="7.76"></line><line x1="16.24" y1="16.24" x2="19.07" y2="19.07"></line><line x1="2" y1="12" x2="6" y2="12"></line><line x1="18" y1="12" x2="22" y2="12"></line><line x1="4.93" y1="19.07" x2="7.76" y2="16.24"></line><line x1="16.24" y1="7.76" x2="19.07" y2="4.93"></line></svg>';
        btn.style.opacity = '0.85';
        btn.style.cursor = 'not-allowed';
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
        const msgText = (data && data.message) ? String(data.message).toLowerCase() : '';

        if (isSuccess) {
          contactForm.reset();
          if (btn) {
            btn.innerHTML = '<span>Delivered to Gmail!</span> <svg class="svg-icon" viewBox="0 0 24 24"><polyline points="20 6 9 17 4 12"></polyline></svg>';
            btn.style.background = 'var(--emerald)';
            btn.style.color = '#ffffff';
            btn.style.opacity = '1';
            btn.style.cursor = 'pointer';
            btn.disabled = false;
          }

          statusBox.style.display = 'block';
          statusBox.style.borderColor = 'rgba(16, 185, 129, 0.4)';
          statusBox.style.background = 'rgba(16, 185, 129, 0.12)';
          statusBox.innerHTML = `
            <div style="display:flex; align-items:center; gap:8px; color:var(--emerald); font-weight:600; margin-bottom:6px;">
              <svg class="svg-icon" style="color:var(--emerald); width:18px; height:18px;" viewBox="0 0 24 24"><polyline points="20 6 9 17 4 12"></polyline></svg>
              <span>Sent Directly to Amritha's Gmail!</span>
            </div>
            <p style="margin:0; color:var(--ink-dim); font-size:0.88rem; line-height:1.5;">
              Thank you, <strong>${name || 'there'}</strong>! Your message was delivered straight to <strong>amritha.manikandan74@gmail.com</strong>.
            </p>
          `;

          setTimeout(() => {
            if (btn) {
              btn.innerHTML = originalBtnHTML;
              btn.style.background = '';
              btn.style.color = '';
            }
          }, 5000);

        } else if (msgText.includes('activation')) {
          // FormSubmit one-time activation needed
          if (btn) {
            btn.disabled = false;
            btn.style.opacity = '1';
            btn.style.cursor = 'pointer';
            btn.innerHTML = originalBtnHTML;
          }
          statusBox.style.display = 'block';
          statusBox.style.borderColor = 'rgba(245, 158, 11, 0.4)';
          statusBox.style.background = 'rgba(245, 158, 11, 0.1)';
          statusBox.innerHTML = `
            <div style="display:flex; align-items:center; gap:8px; color:#f59e0b; font-weight:600; margin-bottom:6px;">
              <svg class="svg-icon" style="color:#f59e0b; width:18px; height:18px;" viewBox="0 0 24 24"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"></path><polyline points="22,6 12,13 2,6"></polyline></svg>
              <span>One-Time Form Activation Required</span>
            </div>
            <p style="margin:0 0 10px 0; color:var(--ink-dim); font-size:0.88rem; line-height:1.5;">
              FormSubmit has sent a verification email to <strong>amritha.manikandan74@gmail.com</strong>. Please check your Gmail (including <strong>Spam / Promotions</strong> folder) and click <strong>"Activate Form"</strong>. Once activated, all future messages land directly in your inbox!
            </p>
          `;

        } else {
          throw new Error(data?.message || 'FormSubmit response not successful');
        }
      } catch (err) {
        console.warn('Form submission notice:', err);
        if (btn) {
          btn.disabled = false;
          btn.style.opacity = '1';
          btn.style.cursor = 'pointer';
          btn.innerHTML = originalBtnHTML;
        }

        const subject = encodeURIComponent('Portfolio Contact from ' + name);
        const body = encodeURIComponent(message + '\n\n— ' + name + ' (' + email + ')');
        const mailtoUrl = 'mailto:amritha.manikandan74@gmail.com?subject=' + subject + '&body=' + body;

        const isLocalFile = window.location.protocol === 'file:';

        statusBox.style.display = 'block';
        statusBox.style.borderColor = 'rgba(0, 242, 254, 0.3)';
        statusBox.style.background = 'rgba(0, 242, 254, 0.05)';
        statusBox.innerHTML = `
          <div style="display:flex; align-items:center; gap:8px; color:var(--cyan); font-weight:600; margin-bottom:6px;">
            <svg class="svg-icon" style="color:var(--cyan); width:18px; height:18px;" viewBox="0 0 24 24"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"></path><polyline points="22,6 12,13 2,6"></polyline></svg>
            <span>${isLocalFile ? 'Local File Preview' : 'Direct Message Ready'}</span>
          </div>
          <p style="margin:0 0 10px 0; color:var(--ink-dim); font-size:0.88rem; line-height:1.5;">
            ${isLocalFile 
              ? 'Automated delivery activates automatically once your portfolio is published online (e.g. on GitHub Pages) or run on a web server. For local testing, click below to open your email client or copy Amritha’s address:'
              : 'Could not send automatically at this moment. You can send via your mail client or copy Amritha’s address:'
            }
          </p>
          <div class="form-status-actions">
            <a href="${mailtoUrl}" class="form-status-btn primary">Open in Mail App</a>
            <button type="button" class="form-status-btn ghost" id="copy-email-btn">Copy Email Address</button>
          </div>
        `;

        const copyBtn = document.getElementById('copy-email-btn');
        if (copyBtn) {
          copyBtn.addEventListener('click', () => {
            if (navigator.clipboard) {
              navigator.clipboard.writeText('amritha.manikandan74@gmail.com').then(() => {
                copyBtn.textContent = 'Copied to Clipboard!';
                copyBtn.style.color = 'var(--cyan)';
                copyBtn.style.borderColor = 'var(--cyan)';
                setTimeout(() => {
                  copyBtn.textContent = 'Copy Email Address';
                  copyBtn.style.color = '';
                  copyBtn.style.borderColor = '';
                }, 2500);
              });
            }
          });
        }
      }
    });
  }
});