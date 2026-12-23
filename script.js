// BEST SELLERS — Palitan ang pangalan at filename dito.
// Ilagay ang photos sa images/. Ang fallback ay dating larawan sa menu.
// Kopyahin ang isang linya para magdagdag pa ng kape.
const bestSellers = [
  { name: "Dark Chocolate", file: "best1.jpg", fallback: "cold8.png" },
  { name: "Iced Spanish Latte", file: "best2.jpg", fallback: "cold10.png" },
  { name: "Cookies N' Cream", file: "best3.jpg", fallback: "cookies.jpg" },
  { name: "Iced Creamy Oreo", file: "best4.jpg", fallback: "Iced.jpg" },
];

(function () {
  const section = document.querySelector('#best-sellers');
  if (!section || !bestSellers.length) return;
  section.hidden = false;
  const row = section.querySelector('.best-row');
  const controls = section.querySelector('.best-controls');
  const [prev, next] = controls.children;
  const preview = section.querySelector('dialog');

  for (const drink of bestSellers) {
    const card = document.createElement('button');
    card.type = 'button';
    card.className = 'best-card';
    card.setAttribute('aria-haspopup', 'dialog');
    card.innerHTML = '<span class="best-photo"><img alt=""></span><span class="best-caption"></span>';
    card.querySelector('.best-caption').textContent = drink.name;
    const img = card.querySelector('img');
    loadCafePhoto(img, drink.file, drink.fallback);
    card.onclick = () => {
      preview.querySelector('.best-photo').replaceWith(card.querySelector('.best-photo').cloneNode(true));
      preview.querySelector('h3').textContent = drink.name;
      preview.showModal();
    };
    row.append(card);
  }
  preview.onclick = event => {
    if (event.target === preview) preview.close();
  };
  function updateControls() {
    const end = row.scrollWidth - row.clientWidth;
    controls.hidden = end <= 1;
    prev.disabled = row.scrollLeft <= 1;
    next.disabled = row.scrollLeft >= end - 1;
  }
  function move(direction) {
    const step = row.firstElementChild.offsetWidth + parseFloat(getComputedStyle(row).columnGap);
    row.scrollBy({left: direction * step, behavior: 'smooth'});
  }
  prev.onclick = () => move(-1);
  next.onclick = () => move(1);
  row.addEventListener('scroll', updateControls, {passive:true});
  window.addEventListener('resize', updateControls);
  updateControls();
})();


// Try the preferred filename first. Missing optional photos never block the menu.
function loadCafePhoto(image, file, fallback) {
  const stem = file.replace(/\.[^.]+$/, '');
  const options = [...new Set([file, ...['jpg','png','webp','jpeg','JPG','PNG','WEBP','JPEG'].map(ext => stem + '.' + ext), fallback].filter(Boolean))];
  function attempt() {
    if (options.length) image.src = 'images/' + options.shift();
    else image.remove();
  }
  image.onerror = attempt;
  image.addEventListener('load', () => {
    if (image.src.endsWith('/' + file) || !fallback || !image.src.endsWith('/' + fallback)) image.classList.add('custom-photo');
    if ('serviceWorker' in navigator && location.protocol !== 'file:') {
      navigator.serviceWorker.ready.then(reg => reg.active?.postMessage({type:'SAVE_PHOTO', url:image.src}));
    }
  }, {once:true});
  attempt();
}

(function() {
  console.log('RJD Frothy Friend\'s Cafe — Auto-slide active');

  const isTouchDevice = ('ontouchstart' in window) || (navigator.maxTouchPoints > 0);

  // SMOOTH SCROLL
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function(e) {
      const href = this.getAttribute('href');
      if (href === "#" || href === "") return;
      const target = document.querySelector(href);
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });

  // MENU TAB FILTERING
  const tabs = document.querySelectorAll('.menu-tab');
  const menuCards = document.querySelectorAll('.menu-card');

  tabs.forEach(tab => {
    tab.addEventListener('click', function() {
      tabs.forEach(t => t.classList.remove('active'));
      this.classList.add('active');

      const category = this.getAttribute('data-category');

      menuCards.forEach(card => {
        const cardCategory = card.getAttribute('data-category');
        if (category === 'all' || cardCategory === category) {
          card.classList.remove('hidden');
          card.style.animation = 'none';
          card.offsetHeight; 
          card.style.animation = 'fadeUp 0.5s ease forwards';
        } else {
          card.classList.add('hidden');
        }
      });
    });
  });

  // Soft points of light, positioned independently of the photos.
  const lights = document.querySelector('.fireflies');
  for (let i = 0; i < 26; i++) {
    const light = document.createElement('i');
    light.style.cssText = `left:${(i*37)%100}%;bottom:${(i*53)%94}%;width:${2+i%5}px;animation-delay:-${i*1.7}s;animation-duration:${7+i%8}s`;
    lights.append(light);
  }
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  reducedMotion.addEventListener('change', () => startAutoSlide());
  // HERO SLIDER
  const slides = document.querySelectorAll('.hero-slider .slide');
  const dots = document.querySelectorAll('.slider-dots .dot');
  let currentSlide = 0;
  let slideInterval;
  const SLIDE_DURATION = 4000; 

  function goToSlide(index) {
    slides.forEach((slide, i) => {
      slide.classList.remove('active', 'prev', 'next');
      
      if (i === index) {
        slide.classList.add('active');
      } else if (i === (index - 1 + slides.length) % slides.length) {
        slide.classList.add('prev'); 
      } else {
        slide.classList.add('next'); 
      }
    });

    dots.forEach((dot, i) => {
      dot.classList.toggle('active', i === index);
    });

    currentSlide = index;
  }

  function nextSlide() {
    const next = (currentSlide + 1) % slides.length;
    goToSlide(next);
  }

  function startAutoSlide() {
    if (slideInterval) clearInterval(slideInterval);
    if (reducedMotion.matches) return;
    slideInterval = setInterval(nextSlide, SLIDE_DURATION);
  }

  dots.forEach((dot, i) => {
    dot.addEventListener('click', () => {
      goToSlide(i);
      startAutoSlide(); 
    });
  });

  if (slides.length > 0) {
    goToSlide(0);
    startAutoSlide();

    const heroSection = document.querySelector('.hero');
    if (!isTouchDevice) {
      heroSection.addEventListener('mouseenter', () => {
        clearInterval(slideInterval);
      });
      heroSection.addEventListener('mouseleave', () => {
        startAutoSlide();
      });
    }

    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        clearInterval(slideInterval);
      } else {
        startAutoSlide();
      }
    });
  }

  // MOBILE SWIPE
  const heroSlider = document.querySelector('.hero-slider');
  let touchStartX = 0;
  let touchEndX = 0;

  if (heroSlider && isTouchDevice) {
    heroSlider.addEventListener('touchstart', (e) => {
      touchStartX = e.changedTouches[0].screenX;
      clearInterval(slideInterval);
    }, { passive: true });

    heroSlider.addEventListener('touchend', (e) => {
      touchEndX = e.changedTouches[0].screenX;
      handleSwipe();
      startAutoSlide();
    }, { passive: true });
  }

  function handleSwipe() {
    const swipeThreshold = 50;
    const diff = touchStartX - touchEndX;

    if (diff > swipeThreshold) {
      nextSlide(); 
    } else if (diff < -swipeThreshold) {
      const prev = (currentSlide - 1 + slides.length) % slides.length;
      goToSlide(prev); 
    }
  }

})();
// Offline support
if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  const status = document.getElementById('offline-status');
  status.textContent = 'Preparing offline access…';
  navigator.serviceWorker.register('./sw.js').then(() => navigator.serviceWorker.ready).then(reg => {
    const channel = new MessageChannel();
    channel.port1.onmessage = e => { status.textContent = e.data.ready ? '✓ Ready to use offline' : 'Offline setup incomplete. Check images and reload online.'; };
    reg.active.postMessage('CHECK_OFFLINE', [channel.port2]);
  }).catch(() => { status.textContent = 'Offline setup failed. Reload while online.'; });
}

