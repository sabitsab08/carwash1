/* ============================================================
   Onyx Auto Spa — Shared interactivity (vanilla JS, no deps)
   ============================================================ */

document.addEventListener('DOMContentLoaded', function () {
  initMobileNav();
  initDropdowns();
  initActiveNavLink();
  initAccordion();
  initCarousel();
  initBookingForm();
  initBookingPrefill();
  initStickyCta();
  initScrollReveal();
  initCounters();
});

var MOBILE_BREAKPOINT = 960;
function isMobile() { return window.innerWidth <= MOBILE_BREAKPOINT; }

/* ---------- Mobile nav toggle ---------- */
function initMobileNav() {
  var toggle = document.querySelector('.nav-toggle');
  var links = document.querySelector('.nav-links');
  if (!toggle || !links) return;

  function setOpen(open) {
    links.classList.toggle('open', open);
    toggle.classList.toggle('open', open);
    toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    document.body.style.overflow = open ? 'hidden' : '';
  }

  toggle.addEventListener('click', function () {
    setOpen(!links.classList.contains('open'));
  });

  // Close on Escape and return focus to the toggle
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && links.classList.contains('open')) {
      setOpen(false);
      toggle.focus();
    }
  });

  // Close when a real destination link is used
  links.querySelectorAll('a').forEach(function (a) {
    a.addEventListener('click', function () {
      if (a.matches('.has-dropdown > .nav-link')) return;
      if (isMobile()) setOpen(false);
    });
  });

  // Reset state if the viewport grows past the breakpoint
  window.addEventListener('resize', function () {
    if (!isMobile() && links.classList.contains('open')) setOpen(false);
  });
}

/* ---------- Dropdown menus ---------- */
function initDropdowns() {
  var parents = document.querySelectorAll('.has-dropdown');

  function close(parent) {
    parent.classList.remove('open');
    var t = parent.querySelector('.nav-link');
    if (t) t.setAttribute('aria-expanded', 'false');
  }
  function open(parent) {
    parents.forEach(function (p) { if (p !== parent) close(p); });
    parent.classList.add('open');
    var t = parent.querySelector('.nav-link');
    if (t) t.setAttribute('aria-expanded', 'true');
  }

  parents.forEach(function (parent) {
    var trigger = parent.querySelector('.nav-link');
    if (!trigger) return;

    parent.addEventListener('mouseenter', function () { if (!isMobile()) open(parent); });
    parent.addEventListener('mouseleave', function () { if (!isMobile()) close(parent); });

    // Click toggles on mobile; on desktop the link still navigates.
    trigger.addEventListener('click', function (e) {
      if (isMobile()) {
        e.preventDefault();
        parent.classList.contains('open') ? close(parent) : open(parent);
      }
    });

    // Keyboard: Down / Alt+Down opens without leaving the page.
    trigger.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        open(parent);
        var first = parent.querySelector('.dropdown a');
        if (first) first.focus();
      }
      if (e.key === 'Escape') close(parent);
    });

    parent.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { close(parent); trigger.focus(); }
    });

    // Opening on focus keeps keyboard and mouse behaviour consistent.
    parent.addEventListener('focusin', function () { if (!isMobile()) open(parent); });
    parent.addEventListener('focusout', function (e) {
      if (!isMobile() && !parent.contains(e.relatedTarget)) close(parent);
    });
  });

  document.addEventListener('click', function (e) {
    if (!e.target.closest('.has-dropdown')) parents.forEach(close);
  });
}

/* ---------- Active nav link highlighting ---------- */
function initActiveNavLink() {
  var current = window.location.pathname.split('/').pop();
  if (current === '') current = 'index.html';

  var isServiceDetail = current.indexOf('service-') === 0 && current !== 'service-areas.html';

  function markActive(link, isPage) {
    link.classList.add('active');
    if (isPage) link.setAttribute('aria-current', 'page');
  }

  document.querySelectorAll('.nav-link, .dropdown a').forEach(function (link) {
    var href = link.getAttribute('href');
    if (!href) return;
    if (href.split('#')[0] !== current) return;
    markActive(link, true);
    var parent = link.closest('.has-dropdown');
    if (parent) {
      var parentLink = parent.querySelector('.nav-link');
      if (parentLink && parentLink !== link) markActive(parentLink, false);
    }
  });

  if (isServiceDetail) {
    var servicesLink = document.querySelector('.nav-link[href="services.html"]');
    if (servicesLink) markActive(servicesLink, false);
  }

  document.querySelectorAll('.footer-links a').forEach(function (link) {
    var href = link.getAttribute('href');
    if (href && href.split('#')[0] === current) {
      link.classList.add('active');
      link.setAttribute('aria-current', 'page');
    }
  });
}

/* ---------- FAQ Accordion ---------- */
function initAccordion() {
  var items = document.querySelectorAll('.accordion-item');
  if (!items.length) return;

  function closeItem(item) {
    item.classList.remove('open');
    var body = item.querySelector('.accordion-body');
    var header = item.querySelector('.accordion-header');
    if (body) body.style.maxHeight = null;
    if (header) header.setAttribute('aria-expanded', 'false');
  }

  items.forEach(function (item) {
    var header = item.querySelector('.accordion-header');
    var body = item.querySelector('.accordion-body');
    if (!header || !body) return;

    header.addEventListener('click', function () {
      var wasOpen = item.classList.contains('open');
      items.forEach(closeItem);
      if (!wasOpen) {
        item.classList.add('open');
        body.style.maxHeight = body.scrollHeight + 'px';
        header.setAttribute('aria-expanded', 'true');
      }
    });
  });

  // Keep the open panel the right height if the text reflows
  window.addEventListener('resize', function () {
    var open = document.querySelector('.accordion-item.open .accordion-body');
    if (open) open.style.maxHeight = open.scrollHeight + 'px';
  });
}

/* ---------- Testimonial Carousel ---------- */
function initCarousel() {
  var carousel = document.querySelector('.carousel');
  if (!carousel) return;

  var track = carousel.querySelector('.carousel-slides');
  var slides = carousel.querySelectorAll('.carousel-slide');
  var prevBtn = carousel.querySelector('.carousel-prev');
  var nextBtn = carousel.querySelector('.carousel-next');
  var dotsWrap = carousel.querySelector('.carousel-dots');
  var index = 0;
  var autoplay = null;
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (!track || !slides.length) return;

  carousel.setAttribute('role', 'group');
  carousel.setAttribute('aria-roledescription', 'carousel');
  carousel.setAttribute('aria-label', 'Customer testimonials');

  if (dotsWrap) {
    dotsWrap.innerHTML = '';
    slides.forEach(function (_, i) {
      var dot = document.createElement('button');
      dot.type = 'button';
      dot.className = 'carousel-dot' + (i === 0 ? ' active' : '');
      dot.setAttribute('aria-label', 'Show testimonial ' + (i + 1) + ' of ' + slides.length);
      dot.addEventListener('click', function () { goTo(i); });
      dotsWrap.appendChild(dot);
    });
  }

  function update() {
    track.style.transform = 'translateX(-' + (index * 100) + '%)';
    slides.forEach(function (s, i) {
      // Off-screen slides must not be reachable by screen readers or Tab.
      s.setAttribute('aria-hidden', i === index ? 'false' : 'true');
      s.querySelectorAll('a, button').forEach(function (el) {
        el.tabIndex = i === index ? 0 : -1;
      });
    });
    if (dotsWrap) {
      dotsWrap.querySelectorAll('.carousel-dot').forEach(function (d, i) {
        d.classList.toggle('active', i === index);
        if (i === index) d.setAttribute('aria-current', 'true');
        else d.removeAttribute('aria-current');
      });
    }
  }

  function goTo(i) {
    index = (i + slides.length) % slides.length;
    update();
  }

  if (prevBtn) prevBtn.addEventListener('click', function () { goTo(index - 1); });
  if (nextBtn) nextBtn.addEventListener('click', function () { goTo(index + 1); });

  carousel.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowLeft') { goTo(index - 1); }
    if (e.key === 'ArrowRight') { goTo(index + 1); }
  });

  function start() {
    if (reduced || autoplay) return;
    autoplay = setInterval(function () { goTo(index + 1); }, 6000);
  }
  function stop() { clearInterval(autoplay); autoplay = null; }

  // Pause for pointer AND keyboard users
  carousel.addEventListener('mouseenter', stop);
  carousel.addEventListener('mouseleave', start);
  carousel.addEventListener('focusin', stop);
  carousel.addEventListener('focusout', function (e) {
    if (!carousel.contains(e.relatedTarget)) start();
  });
  document.addEventListener('visibilitychange', function () {
    document.hidden ? stop() : start();
  });

  update();
  start();
}

/* ---------- Booking Form Validation ---------- */
function initBookingForm() {
  var form = document.getElementById('booking-form');
  if (!form) return;

  var successBox = document.getElementById('form-success');
  var submitted = false;

  var emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  var phonePattern = /^[0-9+\-\s()]{8,}$/;

  // Keep the specific message authored in the HTML.
  form.querySelectorAll('.field-error').forEach(function (el) {
    el.dataset.defaultMessage = el.textContent.trim();
  });

  // No bookings in the past.
  var dateField = form.querySelector('[data-min="today"]');
  if (dateField) {
    var today = new Date();
    var iso = new Date(today.getTime() - today.getTimezoneOffset() * 60000)
      .toISOString().split('T')[0];
    dateField.min = iso;
  }

  function setError(field, message) {
    var wrapper = field.closest('.field');
    if (!wrapper) return;
    wrapper.classList.add('error');
    field.setAttribute('aria-invalid', 'true');
    var errorEl = wrapper.querySelector('.field-error');
    if (errorEl) errorEl.textContent = message || errorEl.dataset.defaultMessage;
  }

  function clearError(field) {
    var wrapper = field.closest('.field');
    if (!wrapper) return;
    wrapper.classList.remove('error');
    field.removeAttribute('aria-invalid');
    var errorEl = wrapper.querySelector('.field-error');
    if (errorEl && errorEl.dataset.defaultMessage) {
      errorEl.textContent = errorEl.dataset.defaultMessage;
    }
  }

  function validateField(field) {
    var value = (field.value || '').trim();
    clearError(field);

    if (field.type === 'checkbox') {
      if (field.hasAttribute('required') && !field.checked) { setError(field); return false; }
      return true;
    }
    if (field.hasAttribute('required') && !value) { setError(field); return false; }
    if (field.type === 'email' && value && !emailPattern.test(value)) { setError(field); return false; }
    if (field.type === 'tel' && value && !phonePattern.test(value)) { setError(field); return false; }
    if (field.type === 'date' && value && field.min && value < field.min) {
      setError(field, 'Please choose today or a later date.');
      return false;
    }
    return true;
  }

  form.querySelectorAll('input, select, textarea').forEach(function (field) {
    // Only nag after the first submit, or when leaving a field the user filled.
    field.addEventListener('blur', function () {
      if (submitted || field.value) validateField(field);
    });
    field.addEventListener('input', function () {
      if (field.closest('.field') && field.closest('.field').classList.contains('error')) {
        validateField(field);
      }
    });
  });

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    submitted = true;
    var fields = form.querySelectorAll('input, select, textarea');
    var isValid = true;

    fields.forEach(function (field) {
      if (!validateField(field)) isValid = false;
    });

    if (!isValid) {
      var firstError = form.querySelector('.field.error input, .field.error select, .field.error textarea');
      if (firstError) firstError.focus();
      if (successBox) successBox.classList.remove('show');
      return;
    }

    var chosen = form.querySelector('#service');
    var chosenValue = chosen ? chosen.value : '';

    if (successBox) {
      successBox.classList.add('show');
      successBox.textContent =
        'Thanks! Your booking request has been received — our team will confirm your appointment shortly.';
      successBox.focus();
    }

    form.reset();
    submitted = false;
    form.querySelectorAll('[aria-invalid]').forEach(function (f) { f.removeAttribute('aria-invalid'); });
    form.querySelectorAll('.field.error').forEach(function (f) { f.classList.remove('error'); });

    // A reset would silently drop the service the user came in with.
    if (chosen && chosenValue) chosen.value = chosenValue;
    if (dateField && dateField.min) dateField.min = dateField.min;
    syncSelectedChip();
  });
}

/* ---------- Carry the chosen service into the booking form ---------- */
var SERVICE_CATALOGUE = {
  'mini-detail': { name: 'Mini Detail', from: '$99', prices: { 'hatch-sedan': '$99', 'small-suv-wagon': '$115', 'large-suv-4wd-7seater': '$129' } },
  'interior-detail': { name: 'Interior Detail', from: '$149', prices: { 'hatch-sedan': '$149', 'small-suv-wagon': '$169', 'large-suv-4wd-7seater': '$189' } },
  'full-detail': { name: 'Full Detail', from: '$249', prices: { 'hatch-sedan': '$249', 'small-suv-wagon': '$289', 'large-suv-4wd-7seater': '$329' } },
  'cut-and-polish': { name: 'Cut & Polish', from: '$269', prices: { 'hatch-sedan': '$269', 'small-suv-wagon': '$299', 'large-suv-4wd-7seater': '$329' } },
  'ultimate-detail': { name: 'Ultimate Detail', from: '$349', prices: { 'hatch-sedan': '$349', 'small-suv-wagon': '$399', 'large-suv-4wd-7seater': '$449' } },
  'paint-protection': { name: 'Paint Protection', from: null, prices: null }
};

function syncSelectedChip() {
  var select = document.getElementById('service');
  var box = document.getElementById('booking-selected');
  if (!select || !box) return;

  var info = SERVICE_CATALOGUE[select.value];
  if (!info) { box.classList.remove('show'); return; }

  var vehicle = document.getElementById('vehicleType');
  var size = vehicle ? vehicle.value : '';
  var meta;

  if (!info.prices) {
    meta = 'Quoted per vehicle \u00b7 we will confirm the price before any work starts.';
  } else if (size && info.prices[size]) {
    meta = info.prices[size] + ' \u00b7 ' + vehicle.options[vehicle.selectedIndex].text + ' \u00b7 travel included.';
  } else {
    meta = 'From ' + info.from + ' \u00b7 choose a vehicle size for your exact price.';
  }

  document.getElementById('booking-selected-name').textContent = 'Booking: ' + info.name;
  document.getElementById('booking-selected-meta').textContent = meta;
  var change = document.getElementById('booking-selected-change');
  if (change) change.href = 'service-' + select.value + '.html';
  box.classList.add('show');
}

function initBookingPrefill() {
  var select = document.getElementById('service');
  if (!select) return;

  var match = window.location.search.match(/[?&]service=([^&]+)/);
  var slug = match ? decodeURIComponent(match[1]) : '';

  if (slug && SERVICE_CATALOGUE[slug]) {
    select.value = slug;

    var crumb = document.getElementById('booking-breadcrumb');
    if (crumb) {
      var ol = crumb.querySelector('ol');
      if (ol) {
        ol.innerHTML =
          '<li><a href="index.html">Home</a></li>' +
          '<li><a href="services.html">Services</a></li>' +
          '<li><a href="service-' + slug + '.html">' + SERVICE_CATALOGUE[slug].name + '</a></li>' +
          '<li><span aria-current="page">Book</span></li>';
      }
    }
  }

  syncSelectedChip();
  select.addEventListener('change', syncSelectedChip);
  var vehicle = document.getElementById('vehicleType');
  if (vehicle) vehicle.addEventListener('change', syncSelectedChip);
}

/* ---------- Sticky booking bar on service detail pages ---------- */
function initStickyCta() {
  var bar = document.getElementById('sticky-cta');
  var pricing = document.getElementById('pricing');
  var band = document.querySelector('.booking-band');
  if (!bar || !pricing || !('IntersectionObserver' in window)) return;

  function show(on) {
    bar.classList.toggle('show', on);
    bar.setAttribute('aria-hidden', on ? 'false' : 'true');
    bar.querySelectorAll('a').forEach(function (a) { a.tabIndex = on ? 0 : -1; });
  }

  var pastIntro = false;
  var atBooking = false;

  new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      // Once the reader is past the top of the page, offer the shortcut.
      pastIntro = e.boundingClientRect.top < 0 || e.isIntersecting;
      show(pastIntro && !atBooking);
    });
    // Only from the pricing section onward — the price shouldn't appear
    // in the sticky bar before the reader has been through the details.
  }, { threshold: 0 }).observe(pricing);

  if (band) {
    new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        atBooking = e.isIntersecting;
        show(pastIntro && !atBooking);
      });
    }, { threshold: 0.2 }).observe(band);
  }
}

/* ---------- Scroll-reveal animations ---------- */
function initScrollReveal() {
  var prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  var targets = document.querySelectorAll(
    '.card, .review-card, .step, .step-row, .area-chip, ' +
    '.section-head, .split > *, .featured-area, .stat-block, .accordion-item, ' +
    '.carousel, .form-card, .form-card + div > .card, ' +
    '.service-card, .note, .price-panel, .service-switch, ' +
    '.incl-card, .glance, .tier, .quote-panel'
  );

  targets.forEach(function (el) { el.classList.add('reveal'); });

  if (prefersReducedMotion || !('IntersectionObserver' in window)) {
    targets.forEach(function (el) { el.classList.add('is-visible'); });
    return;
  }

  var groups = {};
  targets.forEach(function (el) {
    var parent = el.parentElement;
    if (!parent) return;
    var key = '_revealIndex';
    if (!parent[key]) parent[key] = 0;
    el.style.transitionDelay = Math.min(parent[key] * 70, 350) + 'ms';
    parent[key] += 1;
  });

  var observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });

  targets.forEach(function (el) { observer.observe(el); });
}

/* ---------- Animated stat counters ---------- */
function initCounters() {
  var prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var counters = document.querySelectorAll('.hero-stats strong, .stat-block strong');
  if (!counters.length) return;

  if (prefersReducedMotion || !('IntersectionObserver' in window)) return;

  counters.forEach(function (el) {
    var raw = el.textContent.trim();
    var match = raw.match(/^([\d,]+(?:\.\d+)?)(.*)$/);
    if (!match) return;

    var numText = match[1];
    var suffix = match[2];
    var target = parseFloat(numText.replace(/,/g, ''));
    var isDecimal = numText.indexOf('.') !== -1;
    var hasComma = numText.indexOf(',') !== -1;
    if (isNaN(target)) return;

    // Screen readers should hear the final figure, not every frame of it.
    el.setAttribute('aria-label', raw);
    var duration = 1400;

    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        observer.unobserve(entry.target);

        var startTime = null;
        function tick(now) {
          if (startTime === null) startTime = now;
          var progress = Math.min((now - startTime) / duration, 1);
          var eased = 1 - Math.pow(1 - progress, 3);
          var current = target * eased;
          var display = isDecimal ? current.toFixed(1) : Math.round(current).toString();
          if (hasComma) display = Number(display).toLocaleString('en-AU', isDecimal ? { minimumFractionDigits: 1, maximumFractionDigits: 1 } : {});
          el.textContent = display + suffix;
          if (progress < 1) requestAnimationFrame(tick);
        }
        requestAnimationFrame(tick);
      });
    }, { threshold: 0.4 });

    observer.observe(el);
  });
}
