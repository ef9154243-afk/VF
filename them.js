
// Slider functionality - initialize all sliders on the page
function initSlider(sliderEl) {
    const sliderContainer = sliderEl.querySelector('.slider-container');
    if (!sliderContainer) return;

    const slides = Array.from(sliderContainer.querySelectorAll('.slide'));
    if (!slides.length) return;

    let current = 0;
    const total = slides.length;

    // create dots container
    const dotsContainer = document.createElement('div');
    dotsContainer.className = 'slider-dots';
    sliderEl.appendChild(dotsContainer);

    const dots = slides.map((_, i) => {
        const btn = document.createElement('button');
        btn.className = 'slider-dot';
        btn.setAttribute('aria-label', `Go to slide ${i+1}`);
        btn.addEventListener('click', () => goTo(i));
        dotsContainer.appendChild(btn);
        return btn;
    });

    function update() {
        sliderContainer.style.transform = `translateX(-${current * 100}%)`;
        slides.forEach((s, idx) => s.classList.toggle('active', idx === current));
        dots.forEach((d, idx) => d.classList.toggle('active', idx === current));
    }

    function goTo(index) {
        current = (index + total) % total;
        update();
    }

    function next() { goTo(current + 1); }
    function prev() { goTo(current - 1); }

    // pointer/drag handling (works for touch and mouse)
    let isDragging = false;
    let startX = 0;
    let currentTranslate = 0;
    let prevTranslate = 0;

    const slideWidth = () => sliderContainer.clientWidth;

    function setTranslate(x) {
        sliderContainer.style.transform = `translateX(${x}px)`;
    }

    function pointerDown(e) {
        isDragging = true;
        startX = (e.type === 'pointerdown') ? e.clientX : (e.touches ? e.touches[0].clientX : e.clientX);
        prevTranslate = -current * sliderContainer.clientWidth;
        currentTranslate = prevTranslate;
        sliderContainer.style.transition = 'none';
        pause();
        e.target.setPointerCapture?.(e.pointerId);
    }

    function pointerMove(e) {
        if (!isDragging) return;
        const clientX = e.type === 'pointermove' ? e.clientX : (e.touches ? e.touches[0].clientX : e.clientX);
        const diff = clientX - startX;
        currentTranslate = prevTranslate + diff;
        setTranslate(currentTranslate);
    }

    function pointerUp(e) {
        if (!isDragging) return;
        isDragging = false;
        sliderContainer.style.transition = '';
        const moved = currentTranslate - prevTranslate;
        const movedPercent = Math.abs(moved) / sliderContainer.clientWidth;
        const threshold = 0.18; // 18% of width to change slide
        if (movedPercent > threshold) {
            if (moved < 0) next(); else prev();
        } else {
            // snap back
            update();
        }
        setTimeout(resume, 250);
    }

    // Pointer events (pointer is best, falls back gracefully)
    sliderContainer.addEventListener('pointerdown', pointerDown);
    sliderContainer.addEventListener('pointermove', pointerMove);
    sliderContainer.addEventListener('pointerup', pointerUp);
    sliderContainer.addEventListener('pointercancel', pointerUp);
    // For older browsers/inputs also add touch fallback
    sliderContainer.addEventListener('touchstart', pointerDown, { passive: true });
    sliderContainer.addEventListener('touchmove', pointerMove, { passive: true });
    sliderContainer.addEventListener('touchend', pointerUp);

    // autoplay with 1 second interval
    let auto = setInterval(next, 1000);
    function pause() { if (auto) { clearInterval(auto); auto = null; sliderEl.classList.add('paused'); } }
    function resume() { if (!auto) { auto = setInterval(next, 1000); sliderEl.classList.remove('paused'); } }

    // pause on hover
    sliderEl.addEventListener('mouseenter', pause);
    sliderEl.addEventListener('mouseleave', resume);

    // keyboard navigation when slider is focused
    sliderEl.tabIndex = -1; // make focusable if needed
    sliderEl.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowRight') next();
        if (e.key === 'ArrowLeft') prev();
    });

    // initialize
    update();
}

// initialize all sliders found
document.querySelectorAll('.unique-slider').forEach(initSlider);

// Campus Gallery slider
(function initCampusGallery(){
    const gallery = document.querySelector('.campus-gallery');
    if (!gallery) return;
    const slidesWrap = gallery.querySelector('.cg-slides');
    const slides = Array.from(gallery.querySelectorAll('.cg-slide'));
    const thumbs = Array.from(gallery.querySelectorAll('.cg-thumb'));
    const prevBtn = gallery.querySelector('.cg-prev');
    const nextBtn = gallery.querySelector('.cg-next');
    if (!slides.length || !slidesWrap) return;

    let current = 0;

    function update(){
        slidesWrap.style.transform = `translateX(-${current * 100}%)`;
        slides.forEach((s, i)=> s.classList.toggle('active', i===current));
        thumbs.forEach((t, i)=> t.classList.toggle('active', i===current));
    }
    function goTo(i){ current = (i + slides.length) % slides.length; update(); }
    function next(){ goTo(current + 1); }
    function prev(){ goTo(current - 1); }

    thumbs.forEach((btn)=> {
        btn.addEventListener('click', ()=> {
            const i = parseInt(btn.getAttribute('data-index') || '0', 10);
            goTo(i);
        });
    });
    if (prevBtn) prevBtn.addEventListener('click', prev);
    if (nextBtn) nextBtn.addEventListener('click', next);

    // Swipe support on viewport
    const viewport = gallery.querySelector('.cg-viewport');
    if (viewport){
        let dragging=false, startX=0, startTx=0;
        viewport.addEventListener('pointerdown', (e)=>{ dragging=true; startX=e.clientX; startTx = -current * viewport.clientWidth; slidesWrap.style.transition='none'; });
        viewport.addEventListener('pointermove', (e)=>{ if(!dragging) return; const dx=e.clientX-startX; slidesWrap.style.transform = `translateX(${startTx+dx}px)`; });
        viewport.addEventListener('pointerup', (e)=>{ if(!dragging) return; dragging=false; slidesWrap.style.transition=''; const dx=e.clientX-startX; const threshold = viewport.clientWidth*0.18; if (Math.abs(dx)>threshold){ if (dx<0) next(); else prev(); } else { update(); } });
        viewport.addEventListener('pointercancel', ()=>{ dragging=false; slidesWrap.style.transition=''; update(); });
    }

    update();
})();

// Compact Campus Mini Slider
(function initCampusMini(){
    const mini = document.querySelector('.campus-mini');
    if (!mini) return;
    const wrap = mini.querySelector('.cm-slides');
    const slides = Array.from(mini.querySelectorAll('.cm-slide'));
    const prev = mini.querySelector('.cm-prev');
    const next = mini.querySelector('.cm-next');
    const viewport = mini.querySelector('.cm-viewport');
    if (!wrap || !slides.length) return;

    let current = 0;
    let auto = null;
    function update(){ wrap.style.transform = `translateX(-${current*100}%)`; }
    function goTo(i){ current = (i + slides.length) % slides.length; update(); }
    function goNext(){ goTo(current+1); }
    function goPrev(){ goTo(current-1); }
    if (prev) prev.addEventListener('click', goPrev);
    if (next) next.addEventListener('click', goNext);

    // swipe
    if (viewport){
        let dragging=false, sx=0, stx=0;
        viewport.addEventListener('pointerdown', (e)=>{ dragging=true; sx=e.clientX; stx=-current*viewport.clientWidth; wrap.style.transition='none'; stop(); });
        viewport.addEventListener('pointermove', (e)=>{ if(!dragging) return; const dx=e.clientX-sx; wrap.style.transform=`translateX(${stx+dx}px)`; });
        viewport.addEventListener('pointerup', (e)=>{ if(!dragging) return; dragging=false; wrap.style.transition=''; const dx=e.clientX-sx; const th=viewport.clientWidth*0.18; if (Math.abs(dx)>th){ if(dx<0) goNext(); else goPrev(); } else { update(); } start(); });
        viewport.addEventListener('pointercancel', ()=>{ dragging=false; wrap.style.transition=''; update(); start(); });
    }

    function start(){ if (mini.getAttribute('data-autoplay')==='true' && !auto){ auto=setInterval(goNext, 3000); } }
    function stop(){ if (auto){ clearInterval(auto); auto=null; } }
    mini.addEventListener('mouseenter', stop);
    mini.addEventListener('mouseleave', start);

    update();
    start();
})();

// Activities Gallery Slider - Same as Campus Mini
(function initActivitiesGallery() {
    const gallery = document.querySelector('.activities-gallery');
    if (!gallery) return;
    const wrap = gallery.querySelector('.ag-slides');
    const slides = Array.from(gallery.querySelectorAll('.ag-slide'));
    const prev = gallery.querySelector('.ag-prev');
    const next = gallery.querySelector('.ag-next');
    const viewport = gallery.querySelector('.ag-viewport');
    if (!wrap || !slides.length) return;

    let current = 0;
    let auto = null;
    function update(){ wrap.style.transform = `translateX(-${current*100}%)`; }
    function goTo(i){ current = (i + slides.length) % slides.length; update(); }
    function goNext(){ goTo(current+1); }
    function goPrev(){ goTo(current-1); }
    if (prev) prev.addEventListener('click', goPrev);
    if (next) next.addEventListener('click', goNext);

    // swipe
    if (viewport){
        let dragging=false, sx=0, stx=0;
        viewport.addEventListener('pointerdown', (e)=>{ dragging=true; sx=e.clientX; stx=-current*viewport.clientWidth; wrap.style.transition='none'; stop(); });
        viewport.addEventListener('pointermove', (e)=>{ if(!dragging) return; const dx=e.clientX-sx; wrap.style.transform=`translateX(${stx+dx}px)`; });
        viewport.addEventListener('pointerup', (e)=>{ if(!dragging) return; dragging=false; wrap.style.transition=''; const dx=e.clientX-sx; const th=viewport.clientWidth*0.18; if (Math.abs(dx)>th){ if(dx<0) goNext(); else goPrev(); } else { update(); } start(); });
        viewport.addEventListener('pointercancel', ()=>{ dragging=false; wrap.style.transition=''; update(); start(); });
    }

    function start(){ if (gallery.getAttribute('data-autoplay')==='true' && !auto){ auto=setInterval(goNext, 3000); } }
    function stop(){ if (auto){ clearInterval(auto); auto=null; } }
    gallery.addEventListener('mouseenter', stop);
    gallery.addEventListener('mouseleave', start);

    update();
    start();
})();

// Hamburger menu toggle for mobile with animation
const hamburger = document.getElementById('navbarHamburger');
const menu = document.querySelector('.fscs-navbar-menu');
const contact = document.querySelector('.fscs-navbar-contact');

if (hamburger && menu) {
    hamburger.addEventListener('click', () => {
        hamburger.classList.toggle('active');
        menu.classList.toggle('active');
        if (contact) contact.classList.toggle('active');
    });

    // Close dropdown when clicking outside
    document.addEventListener('click', (e) => {
        const dropdowns = menu.querySelectorAll('.dropdown');
        dropdowns.forEach(dropdown => {
            if (!dropdown.contains(e.target)) {
                dropdown.classList.remove('open');
            }
        });
    });

    // Dropdown open/close for mobile
    menu.querySelectorAll('.dropdown > a').forEach(link => {
        link.addEventListener('click', function(e) {
            if (window.innerWidth <= 700) {
                e.preventDefault();
                const parent = this.parentElement;
                
                // Close other open dropdowns
                menu.querySelectorAll('.dropdown').forEach(otherDropdown => {
                    if (otherDropdown !== parent) {
                        otherDropdown.classList.remove('open');
                    }
                });

                parent.classList.toggle('open');
                e.stopPropagation(); // Prevent document click from immediately closing it
            }
        });
    });

    // Close menu and dropdowns when clicking outside
    document.addEventListener('click', (e) => {
        if (!menu.contains(e.target) && !hamburger.contains(e.target)) {
            menu.classList.remove('active');
            hamburger.classList.remove('active');
            if (contact) contact.classList.remove('active');
            menu.querySelectorAll('.dropdown').forEach(dropdown => {
                dropdown.classList.remove('open');
            });
        }
    });
}
