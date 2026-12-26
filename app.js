(() => {
    const hero = document.querySelector('.hero');
    hero.id = 'home';

    // Menu Home
    const nav = document.getElementById('navLinks');
    const home = document.createElement('a');
    home.href = '#home';
    home.textContent = 'Home';
    home.addEventListener('click', () => {
        nav.classList.remove('active');
        document.getElementById('hamburger').classList.remove('active');
        document.getElementById('hamburger').setAttribute('aria-expanded', 'false');
    });
    nav.prepend(home);

    // Toolbar 3D pindah ke Home
    const tools = document.querySelector('.tools-grid');
    const oldBox = tools.closest('.skill-category');
    const bar = document.createElement('div');
    bar.className = 'container toolbar3d';
    bar.innerHTML = '<h3>Tools yang saya pakai</h3><div class="ring-stage"></div>';
    bar.querySelector('.ring-stage').append(tools);
    hero.append(bar);
    oldBox.remove();

    // Link proyek belum ada
    document.querySelectorAll('.project-link[href="#"]').forEach(link => {
        const note = document.createElement('span');
        note.textContent = 'Link segera hadir';
        link.replaceWith(note);
    });

    // Satu section = satu halaman
    const pages = [...document.querySelectorAll('body > section')];
    // Tanpa id, browser tidak lompat sendiri ke section saat hash berubah atau halaman dimuat ulang
    pages.forEach(page => {
        page.dataset.page = page.id;
        page.removeAttribute('id');
    });
    history.scrollRestoration = 'manual';
    const show = () => {
        const id = location.hash.slice(1);
        const current = pages.find(page => page.dataset.page === id) || hero;
        pages.forEach(page => { page.hidden = page !== current; });
        nav.querySelectorAll('a').forEach(link => {
            if (link.hash === `#${current.dataset.page}`) link.setAttribute('aria-current', 'page');
            else link.removeAttribute('aria-current');
        });
        requestAnimationFrame(() => scrollTo(0, 0));
    };
    addEventListener('hashchange', show);
    show();

    // Animasi mengikuti pengaturan perangkat
    document.body.classList.toggle('motion', !matchMedia('(prefers-reduced-motion: reduce)').matches);
    document.getElementById('hamburger').addEventListener('click', () => nav.classList.remove('leaving'));

    // Menu atas jadi toolbar 3D yang berputar
    const links = [...nav.querySelectorAll('a')];
    const step = 360 / links.length;
    let turn = 0;
    let timer;
    const ring = document.createElement('div');
    ring.className = 'nav-ring';
    links.forEach((link, i) => {
        link.style.setProperty('--a', `${i * step}deg`);
        const label = document.createElement('span');
        label.textContent = link.textContent;
        link.replaceChildren(label);
        ring.append(link);
    });
    nav.append(ring);
    nav.classList.add('spin-nav');

    // Irisan biru diam; salinan label di dalamnya ikut berputar bersama roda
    const view = document.createElement('div');
    view.className = 'nav-window';
    view.setAttribute('aria-hidden', 'true');
    links.forEach((link, i) => {
        const slot = document.createElement('i');
        slot.style.setProperty('--a', `${i * step}deg`);
        const label = document.createElement('span');
        label.textContent = link.textContent;
        slot.append(label);
        view.append(slot);
    });
    ring.append(view);

    const rotateTo = (i, extra) => {
        const offset = (((turn + i * step) % 360) + 360) % 360;
        // Tanpa putaran tambahan, ambil arah terdekat
        turn -= extra ? offset + extra : (offset > 180 ? offset - 360 : offset);
        ring.style.setProperty('--turn', `${turn}deg`);
    };
    const currentIndex = () => Math.max(0, links.findIndex(link => link.hash === location.hash));

    links.forEach((link, i) => {
        link.addEventListener('focus', () => { if (link.matches(':focus-visible')) rotateTo(i, 0); });
        link.addEventListener('click', event => {
            event.preventDefault();
            clearTimeout(timer);
            // Di HP, menu ditutup setelah putarannya sempat terlihat
            nav.classList.add('leaving');
            const moving = document.body.classList.contains('motion');
            rotateTo(i, 0);
            showPhoto(link.hash);
            timer = setTimeout(() => {
                location.hash = link.hash;
                nav.classList.remove('leaving');
            }, moving ? 900 : 0);
        });
    });
    addEventListener('hashchange', () => rotateTo(currentIndex(), 0));

    // Foto di atas roda, berganti sesuai halaman
    const photos = { home: '1785586675508.jpg', about: 'photo8.jpg', education: 'Education.jpg', experience: 'Experience.webp', skills: 'photo4.jpg', projects: 'Projects.jpg', gallery: 'galery.jpg' };
    const photo = document.createElement('img');
    photo.className = 'nav-photo';
    photo.width = 150;
    photo.height = 150;
    nav.before(photo);
    let shown;
    let swapTimer;
    const showPhoto = (hash = location.hash) => {
        const id = photos[hash.slice(1)] ? hash.slice(1) : 'home';
        if (id === shown) return;
        shown = id;
        clearTimeout(swapTimer);
        const name = id[0].toUpperCase() + id.slice(1);
        const swap = () => {
            photo.src = `images/${photos[id]}`;
            photo.alt = id === 'home' || id === 'about' ? 'Foto M. Irfan Permadi' : `Foto halaman ${name}`;
        };
        photo.getAnimations().forEach(animation => animation.cancel());
        if (!photo.hasAttribute('src') || !document.body.classList.contains('motion')) return swap();
        const turned = deg => `perspective(800px) rotateY(${deg}deg)`;
        photo.animate(
            [{ transform: turned(0) }, { transform: turned(90), offset: 0.5 }, { transform: turned(-90), offset: 0.5 }, { transform: turned(0) }],
            { duration: 900, easing: 'ease-in-out' }
        );
        // Foto diganti saat kartu tegak lurus, di tengah putaran
        swapTimer = setTimeout(swap, 450);
    };
    addEventListener('hashchange', () => showPhoto());
    showPhoto();
    rotateTo(currentIndex(), 0);

    // "Lihat selengkapnya" dibuka sebagai popup
    document.querySelectorAll('.project-more').forEach(details => {
        const title = details.closest('.project-card').querySelector('.project-title').textContent;
        const open = document.createElement('button');
        open.type = 'button';
        open.className = 'more-link';
        open.textContent = 'Lihat selengkapnya';

        const dialog = document.createElement('dialog');
        dialog.className = 'popup';
        dialog.setAttribute('aria-label', title);
        const heading = document.createElement('h3');
        heading.textContent = title;
        const close = document.createElement('button');
        close.type = 'button';
        close.className = 'more-button';
        close.textContent = 'Tutup';
        dialog.append(heading, ...details.querySelectorAll('p'), close);

        open.addEventListener('click', () => dialog.showModal());
        close.addEventListener('click', () => dialog.close());
        // Klik area gelap di luar kotak juga menutup
        dialog.addEventListener('click', event => {
            const box = dialog.getBoundingClientRect();
            const outside = event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom;
            if (event.target === dialog && outside) dialog.close();
        });
        addEventListener('hashchange', () => dialog.close());
        details.replaceWith(open);
        document.body.append(dialog);
    });
})();
