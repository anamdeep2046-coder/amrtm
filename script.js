/* ============================================================
   AMRTM — Interactive JavaScript
   White & Platinum Theme + Dynamic Products
   ============================================================ */

document.addEventListener('DOMContentLoaded', () => {

  // ============================================
  // DYNAMIC PRODUCTS (from products.js)
  // ============================================
  const productsGrid = document.getElementById('productsGrid');
  if (productsGrid && typeof getProducts === 'function') {
    let products = getProducts();
    // Filter visible and sort by order
    products = products.filter(p => p.visible).sort((a,b) => (a.order || 0) - (b.order || 0));

    if (products.length === 0) {
      productsGrid.innerHTML = '<p style="grid-column:1/-1; text-align:center; color:var(--text-3); font-size:13px; font-weight:300;">New collections arriving soon.</p>';
    } else {
      productsGrid.innerHTML = '';
      products.forEach((p, idx) => {
        // Decide gradient based on index
        let gradient;
        if (idx % 3 === 0) gradient = '<linearGradient id="sg1_'+p.id+'" x1="0" y1="0" x2="24" y2="54" gradientUnits="userSpaceOnUse"><stop offset="0%" stop-color="#d6d9e4"/><stop offset="100%" stop-color="#8e93a6"/></linearGradient>';
        else if (idx % 3 === 1) gradient = '<linearGradient id="sg2_'+p.id+'" x1="0" y1="0" x2="34" y2="64" gradientUnits="userSpaceOnUse"><stop offset="0%" stop-color="#c8cad6"/><stop offset="100%" stop-color="#6b7087"/></linearGradient>';
        else gradient = '<linearGradient id="sg3_'+p.id+'" x1="0" y1="0" x2="24" y2="50" gradientUnits="userSpaceOnUse"><stop offset="0%" stop-color="#e8eaf2"/><stop offset="100%" stop-color="#9ea3b8"/></linearGradient>';

        // Sizes based on index
        let svgCode;
        if (idx % 3 === 0) {
          svgCode = `<svg class="p-svg" width="48" height="84" viewBox="0 0 48 84" fill="none"><rect x="16" y="0" width="16" height="9" rx="3" fill="#0e0e12" opacity="0.08"/><rect x="8" y="9" width="32" height="66" rx="8" fill="#0e0e12" opacity="0.07"/><rect x="12" y="13" width="24" height="54" rx="6" fill="url(#sg1_${p.id})" opacity="0.6"/><defs>${gradient}</defs></svg>`;
        } else if (idx % 3 === 1) {
          svgCode = `<svg class="p-svg" width="54" height="96" viewBox="0 0 54 96" fill="none"><rect x="19" y="0" width="16" height="11" rx="3" fill="#0e0e12" opacity="0.15"/><rect x="6" y="11" width="42" height="76" rx="10" fill="#0e0e12" opacity="0.1"/><rect x="10" y="15" width="34" height="64" rx="8" fill="url(#sg2_${p.id})" opacity="0.7"/><defs>${gradient}</defs></svg>`;
        } else {
          svgCode = `<svg class="p-svg" width="44" height="76" viewBox="0 0 44 76" fill="none"><rect x="14" y="0" width="16" height="8" rx="3" fill="#0e0e12" opacity="0.08"/><rect x="6" y="8" width="32" height="60" rx="8" fill="#0e0e12" opacity="0.06"/><rect x="10" y="12" width="24" height="50" rx="6" fill="url(#sg3_${p.id})" opacity="0.55"/><defs>${gradient}</defs></svg>`;
        }

        const badgeHtml = p.badge ? `<div class="product-badge ${p.featured ? 'badge-dark' : ''}">${p.badge}</div>` : '';
        const cardCls = p.featured ? 'product-card product-featured pc-hover reveal' : 'product-card pc-hover reveal';
        const btnCls = p.featured ? 'btn-product btn-product-dark add-cart' : 'btn-product add-cart';

        const card = document.createElement('div');
        card.className = cardCls;
        card.id = 'prod_' + p.id;
        card.innerHTML = `
          <div class="pc-top">${badgeHtml}</div>
          <div class="product-visual">${svgCode}</div>
          <h3 class="product-name">${p.name}</h3>
          <p class="product-sub">${p.size || ''} ${p.type ? '· '+p.type : ''} ${p.sub ? '· '+p.sub : ''}</p>
          <p class="product-desc">${p.desc}</p>
          <div class="product-price-row">
            <span class="product-price">₹${p.price}</span>
            <span class="product-per">per bottle</span>
          </div>
          <button class="${btnCls}" data-name="${p.name}">
            <span class="bp-text">Add to Cart</span>
            <span class="bp-icon">+</span>
          </button>
        `;
        productsGrid.appendChild(card);
      });
    }
  }

  // ============================================
  // PAGE LOADER
  // ============================================
  const loader = document.getElementById('pageLoader');
  const loaderFill = document.getElementById('loaderFill');
  if (loader && loaderFill) {
    let progress = 0;
    const interval = setInterval(() => {
      progress += Math.random() * 15 + 5;
      if (progress > 100) progress = 100;
      loaderFill.style.width = progress + '%';
      if (progress === 100) {
        clearInterval(interval);
        setTimeout(() => {
          loader.style.opacity = '0';
          setTimeout(() => loader.remove(), 600);
        }, 400);
      }
    }, 100);
  }

  // ============================================
  // CUSTOM CURSOR
  // ============================================
  const cursorDot = document.getElementById('cursorDot');
  const cursorRing = document.getElementById('cursorRing');
  let mouseX = window.innerWidth / 2, mouseY = window.innerHeight / 2;
  let ringX = mouseX, ringY = mouseY;

  document.addEventListener('mousemove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
    if (cursorDot) {
      cursorDot.style.left = mouseX + 'px';
      cursorDot.style.top = mouseY + 'px';
    }
  });

  function animateRing() {
    ringX += (mouseX - ringX) * 0.15;
    ringY += (mouseY - ringY) * 0.15;
    if (cursorRing) {
      cursorRing.style.left = ringX + 'px';
      cursorRing.style.top = ringY + 'px';
    }
    requestAnimationFrame(animateRing);
  }
  animateRing();

  document.addEventListener('mousedown', () => cursorRing?.classList.add('clicking'));
  document.addEventListener('mouseup', () => cursorRing?.classList.remove('clicking'));

  document.querySelectorAll('a, button, input, select, textarea, .pc-hover, .sc-hover, .pi-hover').forEach(el => {
    el.addEventListener('mouseenter', () => cursorRing?.classList.add('hovering'));
    el.addEventListener('mouseleave', () => cursorRing?.classList.remove('hovering'));
  });

  // ============================================
  // SCROLL PROGRESS
  // ============================================
  const scrollProg = document.getElementById('scrollProgress');
  window.addEventListener('scroll', () => {
    if (scrollProg) {
      const h = document.documentElement;
      const pct = (h.scrollTop || document.body.scrollTop) / ((h.scrollHeight || document.body.scrollHeight) - h.clientHeight) * 100;
      scrollProg.style.width = pct + '%';
    }
  });

  // ============================================
  // NAVBAR & MOBILE MENU
  // ============================================
  const navbar = document.getElementById('navbar');
  window.addEventListener('scroll', () => {
    if (window.scrollY > 40) navbar?.classList.add('scrolled');
    else navbar?.classList.remove('scrolled');
  });

  const hamburger = document.getElementById('hamburger');
  const mobileMenu = document.getElementById('mobileMenu');
  hamburger?.addEventListener('click', () => {
    const isOpen = mobileMenu.classList.contains('open');
    if (isOpen) {
      mobileMenu.classList.remove('open');
      document.body.style.overflow = '';
      hamburger.querySelector('.h-line:nth-child(1)').style.transform = 'translateY(0) rotate(0)';
      hamburger.querySelector('.h-line:nth-child(2)').style.transform = 'translateY(0) rotate(0)';
    } else {
      mobileMenu.classList.add('open');
      document.body.style.overflow = 'hidden';
      hamburger.querySelector('.h-line:nth-child(1)').style.transform = 'translateY(4px) rotate(45deg)';
      hamburger.querySelector('.h-line:nth-child(2)').style.transform = 'translateY(-4px) rotate(-45deg)';
    }
  });

  document.querySelectorAll('.mob-link').forEach(l => {
    l.addEventListener('click', () => hamburger?.click());
  });

  // ============================================
  // HERO CANVAS RIPPLES
  // ============================================
  const canvas = document.getElementById('heroCanvas');
  if (canvas) {
    const ctx = canvas.getContext('2d');
    let width, height;
    function resize() {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    }
    window.addEventListener('resize', resize);
    resize();

    const ripples = [];
    setInterval(() => {
      if (Math.random() > 0.4 && document.hasFocus() && window.scrollY < height) {
        ripples.push({
          x: Math.random() * width,
          y: Math.random() * height,
          r: 0,
          maxR: Math.random() * 150 + 100,
          opacity: 0.15
        });
      }
    }, 800);

    function drawRipples() {
      ctx.clearRect(0,0,width,height);
      for (let i = ripples.length - 1; i >= 0; i--) {
        let r = ripples[i];
        r.r += 0.8;
        r.opacity -= 0.0015;
        if (r.opacity <= 0 || r.r > r.maxR) { ripples.splice(i, 1); continue; }
        ctx.beginPath();
        ctx.arc(r.x, r.y, r.r, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(184, 188, 200, ${r.opacity})`;
        ctx.lineWidth = 1;
        ctx.stroke();
      }
      requestAnimationFrame(drawRipples);
    }
    drawRipples();
  }

  // ============================================
  // PARALLAX & TILT
  // ============================================
  const botImg = document.getElementById('heroBotImg');
  const heroBg = document.querySelector('.hero-bg-img');
  window.addEventListener('scroll', () => {
    const y = window.scrollY;
    if (botImg) botImg.style.transform = `translateY(${y * -0.15}px)`;
    if (heroBg) heroBg.style.transform = `translateY(${y * 0.25}px)`;
  });

  document.querySelectorAll('.pc-hover').forEach(card => {
    card.addEventListener('mousemove', e => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left - rect.width / 2;
      const y = e.clientY - rect.top - rect.height / 2;
      card.style.transform = `translateY(-10px) perspective(800px) rotateX(${-y*0.03}deg) rotateY(${x*0.03}deg)`;
    });
    card.addEventListener('mouseleave', () => {
      card.style.transform = '';
    });
  });

  // ============================================
  // MAGNETIC BUTTONS
  // ============================================
  document.querySelectorAll('.magnetic').forEach(btn => {
    btn.addEventListener('mousemove', e => {
      const rect = btn.getBoundingClientRect();
      const x = e.clientX - rect.left - rect.width / 2;
      const y = e.clientY - rect.top - rect.height / 2;
      btn.style.transform = `translate(${x * 0.2}px, ${y * 0.2}px)`;
    });
    btn.addEventListener('mouseleave', () => {
      btn.style.transform = 'translate(0,0)';
    });
  });

  // ============================================
  // COUNTERS
  // ============================================
  const counters = document.querySelectorAll('.counter');
  const obsCounter = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const el = entry.target;
        const target = parseInt(el.dataset.target);
        const suffix = el.dataset.suffix || '';
        let current = 0;
        const inc = target / 60;
        const timer = setInterval(() => {
          current += inc;
          if (current >= target) {
            el.textContent = target + suffix;
            clearInterval(timer);
          } else {
            el.textContent = Math.floor(current) + suffix;
          }
        }, 30);
        obsCounter.unobserve(el);
      }
    });
  }, { threshold: 0.5 });
  counters.forEach(c => obsCounter.observe(c));

  // ============================================
  // INTERSECTION REVEALS
  // ============================================
  const obsReveal = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('in');
        obsReveal.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15 });

  document.querySelectorAll('.split-text').forEach(el => {
    const text = el.innerHTML;
    el.innerHTML = `<span class="line-wrap"><span class="line-inner">${text}</span></span>`;
    obsReveal.observe(el);
  });

  document.querySelectorAll('.reveal').forEach(el => obsReveal.observe(el));

  // ============================================
  // ADD TO CART TOAST
  // ============================================
  const cartToast = document.getElementById('cartToast');
  const toastMsg = document.getElementById('toastMsg');
  
  // Need to delegate since products are dynamically added
  document.body.addEventListener('click', e => {
    const btn = e.target.closest('.add-cart');
    if (!btn) return;
    const name = btn.dataset.name || 'Item';
    toastMsg.textContent = `${name} added to cart`;
    cartToast.classList.add('show');
    clearTimeout(cartToast._timer);
    cartToast._timer = setTimeout(() => cartToast.classList.remove('show'), 2500);

    // Button feedback
    const orig = btn.innerHTML;
    btn.innerHTML = `<span class="bp-text">Added ✓</span>`;
    setTimeout(() => { btn.innerHTML = orig; }, 1500);
  });

  // ============================================
  // TESTIMONIALS CAROUSEL
  // ============================================
  const tcTrack = document.getElementById('testimonialsTrack');
  const tcCards = document.querySelectorAll('.testimonial-card');
  const tcDots = document.querySelectorAll('.tc-dot');
  const tcPrev = document.getElementById('tcPrev');
  const tcNext = document.getElementById('tcNext');
  let tcIndex = 0;

  function updateTc() {
    tcCards.forEach((c, i) => {
      c.classList.remove('tc-active');
      if (i === tcIndex) c.classList.add('tc-active');
    });
    tcDots.forEach((d, i) => {
      d.classList.remove('active');
      if (i === tcIndex) d.classList.add('active');
    });
    // On mobile we need to scroll track
    if (window.innerWidth <= 1024 && tcTrack) {
      const cardW = tcCards[0].offsetWidth + 20;
      tcTrack.style.transform = `translateX(-${tcIndex * cardW}px)`;
      tcTrack.style.transition = 'transform 0.5s ease';
    } else if (tcTrack) {
      tcTrack.style.transform = 'none';
    }
  }

  tcNext?.addEventListener('click', () => { tcIndex = (tcIndex + 1) % tcCards.length; updateTc(); });
  tcPrev?.addEventListener('click', () => { tcIndex = (tcIndex - 1 + tcCards.length) % tcCards.length; updateTc(); });
  tcDots.forEach((d, i) => d.addEventListener('click', () => { tcIndex = i; updateTc(); }));

  // ============================================
  // NEWSLETTER
  // ============================================
  const nlForm = document.getElementById('newsletterForm');
  nlForm?.addEventListener('submit', e => {
    e.preventDefault();
    document.getElementById('formGroup').style.display = 'none';
    document.getElementById('formSuccess').classList.add('visible');
  });
});
