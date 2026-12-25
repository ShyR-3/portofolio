(() => {
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

    // Bungkus tools jadi panggung carousel 3D
    const tools = document.querySelector('.tools-grid');
    if (tools && !calm) {
        const stage = document.createElement('div');
        stage.className = 'ring-stage';
        tools.before(stage);
        stage.append(tools);
        tools.classList.add('ring');
    }

    if (calm) return;

    const cards = document.querySelectorAll('.about-text, .timeline-content, .experience-card, .skill-category, .project-card, .gallery-item');
    const observer = new IntersectionObserver(entries => {
        entries.forEach(entry => {
            if (!entry.isIntersecting) return;
            entry.target.classList.add('in');
            observer.unobserve(entry.target);
        });
    }, { threshold: 0.1 });

    cards.forEach(card => {
        card.classList.add('reveal');
        observer.observe(card);

        // Kartu yang berisi carousel tidak dimiringkan
        if (!matchMedia('(hover: hover)').matches || card.querySelector('.ring')) return;
        card.classList.add('tilt');
        card.addEventListener('pointermove', e => {
            const box = card.getBoundingClientRect();
            const x = (e.clientX - box.left) / box.width - 0.5;
            const y = (e.clientY - box.top) / box.height - 0.5;
            card.style.setProperty('--rx', `${-y * 12}deg`);
            card.style.setProperty('--ry', `${x * 12}deg`);
        });
        card.addEventListener('pointerleave', () => {
            card.style.removeProperty('--rx');
            card.style.removeProperty('--ry');
        });
    });

    const toggle = document.createElement('button');
    toggle.type = 'button';
    toggle.className = 'motion-toggle';
    toggle.textContent = 'Jeda animasi';
    toggle.addEventListener('click', () => {
        const paused = document.body.classList.toggle('paused');
        toggle.textContent = paused ? 'Putar animasi' : 'Jeda animasi';
    });
    document.body.append(toggle);
})();
