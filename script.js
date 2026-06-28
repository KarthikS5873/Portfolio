const canvas = document.getElementById('particle-canvas');
const ctx = canvas.getContext('2d');
let particles = [];
let animationId;

function getPrimaryColor() {
  return getComputedStyle(document.documentElement).getPropertyValue('--primary').trim() || '#0EA5E9';
}

function initParticles() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;

  const count = Math.min(80, Math.floor((canvas.width * canvas.height) / 12000));
  particles = [];

  for (let i = 0; i < count; i++) {
    particles.push({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      vx: (Math.random() - 0.5) * 0.4,
      vy: (Math.random() - 0.5) * 0.4,
      r: Math.random() * 2 + 1,
      alpha: Math.random() * 0.4 + 0.1
    });
  }
}

function drawParticles() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  for (let i = 0; i < particles.length; i++) {
    const p = particles[i];
    p.x += p.vx;
    p.y += p.vy;

    if (p.x < 0) p.x = canvas.width;
    if (p.x > canvas.width) p.x = 0;
    if (p.y < 0) p.y = canvas.height;
    if (p.y > canvas.height) p.y = 0;

    const primary = getPrimaryColor();
    const r = parseInt(primary.slice(1,3), 16);
    const g = parseInt(primary.slice(3,5), 16);
    const b = parseInt(primary.slice(5,7), 16);

    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${p.alpha})`;
    ctx.fill();

    for (let j = i + 1; j < particles.length; j++) {
      const p2 = particles[j];
      const dx = p.x - p2.x;
      const dy = p.y - p2.y;
      const dist = Math.sqrt(dx * dx + dy * dy);

      if (dist < 150) {
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(p2.x, p2.y);
        ctx.strokeStyle = `rgba(${r}, ${g}, ${b}, ${(1 - dist / 150) * 0.12})`;
        ctx.lineWidth = 0.5;
        ctx.stroke();
      }
    }
  }

  animationId = requestAnimationFrame(drawParticles);
}

let resizeTimer;
window.addEventListener('resize', () => {
  cancelAnimationFrame(animationId);
  clearTimeout(resizeTimer);
  resizeTimer = setTimeout(() => {
    initParticles();
    drawParticles();
  }, 200);
});

initParticles();
drawParticles();


// ─── GitHub Contribution Heatmap ──────────────────────────
const contributionGrid = document.getElementById('contribution-grid');
if (contributionGrid) {
  const levelData = [];
  for (let i = 0; i < 112; i++) {
    levelData.push(Math.random() < 0.55 ? Math.floor(Math.random() * 4) : 0);
  }

  const colors = ['rgba(14,165,233,0.06)', 'rgba(14,165,233,0.2)', 'rgba(14,165,233,0.4)', 'rgba(14,165,233,0.65)'];

  levelData.forEach(level => {
    const cell = document.createElement('div');
    cell.className = 'contribution-cell';
    cell.style.backgroundColor = colors[level];
    contributionGrid.appendChild(cell);
  });
}


// ─── Theme Toggle ──────────────────────────────────────────
const themeToggle = document.getElementById('theme-toggle');
const savedTheme = localStorage.getItem('theme');

if (savedTheme === 'light') {
  document.documentElement.setAttribute('data-theme', 'light');
}

if (themeToggle) {
  themeToggle.addEventListener('click', () => {
    const isLight = document.documentElement.getAttribute('data-theme') === 'light';
    if (isLight) {
      document.documentElement.removeAttribute('data-theme');
      localStorage.setItem('theme', 'dark');
    } else {
      document.documentElement.setAttribute('data-theme', 'light');
      localStorage.setItem('theme', 'light');
    }
  });
}


// ─── Scroll Reveal ────────────────────────────────────────
const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      revealObserver.unobserve(entry.target);
    }
  });
}, {
  threshold: 0.08,
  rootMargin: '0px 0px -40px 0px'
});

document.querySelectorAll('[data-reveal]').forEach(el => {
  revealObserver.observe(el);
});


// ─── Animated Counters ────────────────────────────────────
function animateCounter(el) {
  const target = parseInt(el.dataset.target);
  const suffix = el.dataset.suffix || '+';
  let current = 0;
  const duration = 2000;
  const startTime = performance.now();

  function update(currentTime) {
    const elapsed = currentTime - startTime;
    const progress = Math.min(elapsed / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    current = Math.floor(eased * target);

    el.textContent = current + suffix;

    if (progress < 1) {
      requestAnimationFrame(update);
    } else {
      el.textContent = target + suffix;
    }
  }

  requestAnimationFrame(update);
}

const counterObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      const el = entry.target;
      if (!el.dataset.animated) {
        el.dataset.animated = 'true';
        animateCounter(el);
      }
      counterObserver.unobserve(el);
    }
  });
}, { threshold: 0.5 });

document.querySelectorAll('.counter-number, .stat-number').forEach(el => {
  counterObserver.observe(el);
});


// ─── Mobile Navigation ────────────────────────────────────
const hamburger = document.getElementById('hamburger');
const navLinks = document.getElementById('nav-links');

if (hamburger && navLinks) {
  hamburger.addEventListener('click', () => {
    const isOpen = navLinks.classList.toggle('open');
    hamburger.classList.toggle('active');
    hamburger.setAttribute('aria-expanded', isOpen);
  });

  navLinks.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
      navLinks.classList.remove('open');
      hamburger.classList.remove('active');
      hamburger.setAttribute('aria-expanded', 'false');
    });
  });

  document.addEventListener('click', (e) => {
    if (!navLinks.contains(e.target) && !hamburger.contains(e.target)) {
      navLinks.classList.remove('open');
      hamburger.classList.remove('active');
      hamburger.setAttribute('aria-expanded', 'false');
    }
  });
}


// ─── Active Nav Highlight (Scroll Spy) ────────────────────
const sections = document.querySelectorAll('section[id]');
const navAnchors = document.querySelectorAll('.nav-links a');

function updateActiveNav() {
  let current = '';
  const scrollPos = window.scrollY + 150;

  sections.forEach(section => {
    const top = section.offsetTop;
    const height = section.offsetHeight;
    if (scrollPos >= top && scrollPos < top + height) {
      current = section.getAttribute('id');
    }
  });

  navAnchors.forEach(a => {
    a.classList.toggle('active', a.getAttribute('href') === `#${current}`);
  });
}

window.addEventListener('scroll', updateActiveNav, { passive: true });
window.addEventListener('load', updateActiveNav);


// ─── Smooth Scroll for Nav Links ──────────────────────────
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', function (e) {
    const href = this.getAttribute('href');
    if (href === '#') return;
    e.preventDefault();
    const target = document.querySelector(href);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth' });
    }
  });
});


// ─── Contact Form ─────────────────────────────────────────
const contactForm = document.getElementById('contact-form');
if (contactForm) {
  contactForm.addEventListener('submit', async function (e) {
    e.preventDefault();
    const name = document.getElementById('form-name').value.trim();
    const email = document.getElementById('form-email').value.trim();
    const message = document.getElementById('form-message').value.trim();

    if (!name || !email || !message) {
      alert('Please fill in all fields.');
      return;
    }

    const submitBtn = this.querySelector('button[type="submit"]');
    const originalText = submitBtn.textContent;
    submitBtn.textContent = 'Sending...';
    submitBtn.disabled = true;

    try {
      const res = await fetch('https://formsubmit.co/ajax/karthikrajan5873@gmail.com', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, message, _captcha: 'false' })
      });

      if (!res.ok) throw new Error('Send failed');

      submitBtn.textContent = 'Message Sent!';
      submitBtn.style.background = 'linear-gradient(135deg, #22c55e, #16a34a)';
      contactForm.reset();

      setTimeout(() => {
        submitBtn.textContent = originalText;
        submitBtn.style.background = '';
        submitBtn.disabled = false;
      }, 3000);
    } catch {
      submitBtn.textContent = 'Failed — Try Again';
      setTimeout(() => {
        submitBtn.textContent = originalText;
        submitBtn.disabled = false;
      }, 3000);
    }
  });
}


// ─── Timeline Item Animation ──────────────────────────────
const timelineObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      timelineObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.15 });

document.querySelectorAll('.timeline-item').forEach(el => {
  timelineObserver.observe(el);
});


// ─── Nav Background on Scroll ─────────────────────────────
const nav = document.querySelector('nav');
let lastScroll = 0;

window.addEventListener('scroll', () => {
  const currentScroll = window.scrollY;
  nav.classList.toggle('scrolled', currentScroll > 80);
  lastScroll = currentScroll;
}, { passive: true });


// ─── Console Greeting ─────────────────────────────────────
console.log('%c Karthik S — Cloud Engineer Portfolio ',
  'background: #0EA5E9; color: #020617; font-size: 14px; padding: 8px 12px; border-radius: 4px; font-weight: bold;');
console.log('%c Built with ❤ using HTML, CSS & JavaScript ',
  'color: #CBD5E1; font-size: 12px;');


// ─── LeetCode Stats (Dynamic Fetch) ──────────────────────
async function fetchLeetCodeStats() {
  try {
    const res = await fetch('https://leetcode-api-faisalshohag.vercel.app/karthik_615');
    if (!res.ok) return;
    const data = await res.json();

    const total = document.getElementById('lc-total');
    const easy = document.getElementById('lc-easy');
    const medium = document.getElementById('lc-medium');
    const hard = document.getElementById('lc-hard');

    if (total) total.textContent = (data.totalSolved || 208) + ' Problems Solved';
    if (easy) easy.textContent = data.easySolved ?? 134;
    if (medium) medium.textContent = data.mediumSolved ?? 68;
    if (hard) hard.textContent = data.hardSolved ?? 6;
  } catch {
    // keep fallback values
  }
}

fetchLeetCodeStats();


// ─── Open Gmail Compose ──────────────────────────────────
document.querySelectorAll('a[href^="mailto:"]').forEach(link => {
  link.addEventListener('click', function (e) {
    e.preventDefault();
    const email = this.href.replace('mailto:', '').split('?')[0];
    window.open(`https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(email)}`, '_blank');
  });
});
