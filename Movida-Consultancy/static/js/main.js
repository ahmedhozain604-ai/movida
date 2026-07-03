/* ==========================================================================
   MOVIDA CONSULTANCY — MAIN JS
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {

  /* ---------------- Preloader ---------------- */
  const preloader = document.getElementById('preloader');
  // Remove preloader when page fully loads. Also add a fallback timeout
  // in case the load event is delayed (e.g., slow assets or dev servers).
  let preloaderFallbackTimeout = null;
  const removePreloader = () => {
    if (!preloader) return;
    preloader.classList.add('loaded');
    setTimeout(() => {
      try { preloader.remove(); } catch (e) { /* ignore */ }
    }, 700);
  };

  window.addEventListener('load', () => {
    if (preloader) {
      removePreloader();
      if (preloaderFallbackTimeout) clearTimeout(preloaderFallbackTimeout);
    }
  });

  // Fallback: remove preloader after 6s if still present
  if (preloader) {
    preloaderFallbackTimeout = setTimeout(() => {
      removePreloader();
    }, 6000);
  }

  /* ---------------- AOS Init ---------------- */
  if (window.AOS) {
    AOS.init({
      duration: 800,
      easing: 'ease-out-cubic',
      once: true,
      offset: 80,
    });
  }

  /* ---------------- Sticky Navbar ---------------- */
  const navbar = document.getElementById('mainNavbar');
  const toggleNavbarBg = () => {
    if (window.scrollY > 60) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }
  };
  toggleNavbarBg();
  window.addEventListener('scroll', toggleNavbarBg);

  /* Collapse mobile menu after clicking a link */
  const navLinks = document.querySelectorAll('#navMenu .nav-link');
  const navMenu = document.getElementById('navMenu');
  navLinks.forEach((link) => {
    link.addEventListener('click', () => {
      if (navMenu.classList.contains('show')) {
        const bsCollapse = bootstrap.Collapse.getOrCreateInstance(navMenu);
        bsCollapse.hide();
      }
    });
  });

  /* ---------------- Active Nav Link on Scroll ---------------- */
  const sections = document.querySelectorAll('section[id]');
  const highlightNav = () => {
    let current = '';
    sections.forEach((section) => {
      const sectionTop = section.offsetTop - 120;
      if (window.scrollY >= sectionTop) {
        current = section.getAttribute('id');
      }
    });
    navLinks.forEach((link) => {
      link.classList.remove('active');
      if (link.getAttribute('href') === `#${current}`) {
        link.classList.add('active');
      }
    });
  };
  window.addEventListener('scroll', highlightNav);

  /* ---------------- Animated Counters ---------------- */
  const counters = document.querySelectorAll('.stat-number');
  const animateCounter = (el) => {
    const target = parseInt(el.getAttribute('data-count'), 10) || 0;
    const duration = 1600;
    const startTime = performance.now();

    const step = (now) => {
      const progress = Math.min((now - startTime) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3); // ease-out-cubic
      el.textContent = Math.floor(eased * target);
      if (progress < 1) {
        requestAnimationFrame(step);
      } else {
        el.textContent = target;
      }
    };
    requestAnimationFrame(step);
  };

  if ('IntersectionObserver' in window && counters.length) {
    const counterObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          animateCounter(entry.target);
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.5 });

    counters.forEach((counter) => counterObserver.observe(counter));
  }

  /* ---------------- Back To Top Button ---------------- */
  const backToTop = document.getElementById('backToTop');
  window.addEventListener('scroll', () => {
    if (window.scrollY > 400) {
      backToTop.classList.add('show');
    } else {
      backToTop.classList.remove('show');
    }
  });
  backToTop.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  /* ---------------- Contact Form Submission ---------------- */
  const form = document.getElementById('contactForm');
  const submitBtn = document.getElementById('submitBtn');
  const formAlert = document.getElementById('formAlert');

  const fieldErrorMap = {
    name: 'nameError',
    email: 'emailError',
    phone: 'phoneError',
    message: 'messageError',
  };

  const clearFieldErrors = () => {
    Object.values(fieldErrorMap).forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.textContent = '';
    });
    form.querySelectorAll('.form-control').forEach((input) => {
      input.classList.remove('is-invalid');
    });
  };

  const showAlert = (message, type) => {
    formAlert.textContent = message;
    formAlert.className = `form-alert mt-3 ${type}`;
    formAlert.classList.remove('d-none');
  };

  if (form) {
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      clearFieldErrors();
      formAlert.classList.add('d-none');

      const formData = {
        name: form.name.value.trim(),
        email: form.email.value.trim(),
        phone: form.phone.value.trim(),
        visa_type: form.visa_type.value.trim(),
        message: form.message.value.trim(),
      };

      // Basic client-side validation
      let hasError = false;
      if (formData.name.length < 2) {
        document.getElementById('nameError').textContent = 'Please enter your full name.';
        form.name.classList.add('is-invalid');
        hasError = true;
      }
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(formData.email)) {
        document.getElementById('emailError').textContent = 'Please enter a valid email address.';
        form.email.classList.add('is-invalid');
        hasError = true;
      }
      if (formData.phone.length < 6) {
        document.getElementById('phoneError').textContent = 'Please enter a valid phone number.';
        form.phone.classList.add('is-invalid');
        hasError = true;
      }
      if (formData.message.length < 10) {
        document.getElementById('messageError').textContent = 'Message should be at least 10 characters.';
        form.message.classList.add('is-invalid');
        hasError = true;
      }

      if (hasError) return;

      // Show loading state
      submitBtn.disabled = true;
      submitBtn.querySelector('.btn-text').classList.add('d-none');
      submitBtn.querySelector('.btn-spinner').classList.remove('d-none');

      try {
        const response = await fetch('/contact', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(formData),
        });
        const result = await response.json();

        if (response.ok && result.success) {
          showAlert(result.message || 'Thank you! Your message has been sent.', 'success');
          form.reset();
        } else if (result.errors) {
          Object.entries(result.errors).forEach(([field, msg]) => {
            if (fieldErrorMap[field]) {
              document.getElementById(fieldErrorMap[field]).textContent = msg;
              form[field] && form[field].classList.add('is-invalid');
            } else {
              showAlert(msg, 'error');
            }
          });
        } else {
          showAlert('Something went wrong. Please try again.', 'error');
        }
      } catch (err) {
        showAlert('Network error. Please check your connection and try again.', 'error');
      } finally {
        submitBtn.disabled = false;
        submitBtn.querySelector('.btn-text').classList.remove('d-none');
        submitBtn.querySelector('.btn-spinner').classList.add('d-none');
      }
    });
  }

  /* ---------------- Lazy Load Images (native + fallback) ---------------- */
  document.querySelectorAll('img').forEach((img) => {
    if (!img.hasAttribute('loading')) {
      img.setAttribute('loading', 'lazy');
    }
  });

  /* ---------------- Simple client-side i18n ---------------- */
  const LANG_PATH = '/static/lang/';
  const defaultLang = localStorage.getItem('site_lang') || 'en';
  const langToggle = document.getElementById('langToggle');

  async function loadLang(lang) {
    try {
      const res = await fetch(`${LANG_PATH}${lang}.json`);
      if (!res.ok) throw new Error('Lang not found');
      const data = await res.json();
      applyTranslations(data, lang);
    } catch (err) {
      console.error('Failed to load language', err);
    }
  }

  function applyTranslations(data, lang) {
    document.documentElement.lang = lang;
    if (lang === 'ar') {
      document.body.setAttribute('dir', 'rtl');
      document.body.classList.add('rtl');
    } else {
      document.body.setAttribute('dir', 'ltr');
      document.body.classList.remove('rtl');
    }

    document.querySelectorAll('[data-i18n]').forEach((el) => {
      const key = el.getAttribute('data-i18n');
      const val = data[key];
      if (val !== undefined) {
        // allow HTML in translation values
        el.innerHTML = val;
      }
    });

    // set placeholders for inputs/textarea based on name attribute
    document.querySelectorAll('input[name], textarea[name], select[name]').forEach((el) => {
      const name = el.getAttribute('name');
      if (!name) return;
      const key = `placeholder.${name}`;
      if (data[key]) {
        el.setAttribute('placeholder', data[key]);
      }
    });

    // update lang toggle label
    if (langToggle) {
      const lab = data['lang.toggle_label'] || (lang === 'ar' ? 'EN' : 'العربية');
      langToggle.textContent = lab;
      langToggle.setAttribute('data-lang', lang === 'ar' ? 'en' : 'ar');
    }

    localStorage.setItem('site_lang', lang);
  }

  if (langToggle) {
    langToggle.addEventListener('click', (e) => {
      const next = e.currentTarget.getAttribute('data-lang') || 'ar';
      loadLang(next);
    });
  }

  // initial load
  loadLang(defaultLang);

});
