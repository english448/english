const menuBtn = document.querySelector('.menu-btn');
const nav = document.querySelector('.nav');

menuBtn.addEventListener('click', () => {
  menuBtn.setAttribute('aria-expanded', nav.classList.toggle('open'));
});
const lightbox = document.querySelector('.lightbox');

document.querySelectorAll('.cert').forEach((cert) => {
  const open = () => {
    const big = lightbox.querySelector('img');
    big.src = cert.src;
    big.alt = cert.alt;
    lightbox.showModal();
  };
  cert.addEventListener('click', open);
  cert.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') open();
  });
});
{
  // اختيار المستوى
  const pills = document.querySelectorAll('.level-pills button');
  const text = document.querySelector('.level-text');
  const link = document.querySelector('.level-link');
  const phone = document.querySelector('.btn-wa').href.split('?')[0];

  const choose = (btn) => {
    pills.forEach((p) => p.classList.toggle('active', p === btn));
    text.textContent = btn.dataset.text;
    link.href = phone + '?text=' + encodeURIComponent('السلام عليكم، داير أسأل عن كورس مستوى ' + btn.textContent);
  };
  pills.forEach((p) => p.addEventListener('click', () => choose(p)));
  choose(pills[0]);

  // شريط التقدم
  const bar = document.createElement('div');
  bar.className = 'progress';
  document.body.append(bar);
  addEventListener('scroll', () => {
    const max = document.documentElement.scrollHeight - innerHeight;
    bar.style.width = (max ? (scrollY / max) * 100 : 0) + '%';
  });

  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (!calm) {
    // ظهور الأقسام
    const show = new IntersectionObserver((entries) => {
      entries.forEach((e) => e.isIntersecting && e.target.classList.add('show'));
    });
    document.querySelectorAll('section').forEach((s) => {
      s.classList.add('reveal');
      show.observe(s);
    });

    // عدّ الأرقام
    document.querySelectorAll('.stats strong').forEach((el) => {
      const target = parseInt(el.textContent.replace('+', ''), 10);
      if (!target) return;
      const watch = new IntersectionObserver(([entry]) => {
        if (!entry.isIntersecting) return;
        watch.disconnect();
        const start = performance.now();
        const tick = (now) => {
          const p = Math.min((now - start) / 1500, 1);
          el.textContent = '+' + Math.round(target * p);
          if (p < 1) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
      });
      watch.observe(el);
    });

    // ميلان الشهادات
    document.querySelectorAll('.cert').forEach((c) => {
      c.addEventListener('mousemove', (e) => {
        const r = c.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5;
        const y = (e.clientY - r.top) / r.height - 0.5;
        c.style.transform = `perspective(600px) rotateY(${x * 14}deg) rotateX(${-y * 14}deg)`;
      });
      c.addEventListener('mouseleave', () => (c.style.transform = ''));
    });
  }
}
{
  // عدّل الدروس من هنا
  const lessons = [
    { id: 'l1', title: 'الحروف والنطق', cat: 'مبتدئ', video: 'VIDEO_ID' },
    { id: 'l2', title: 'المضارع البسيط', cat: 'قواعد', video: 'VIDEO_ID' },
    { id: 'l3', title: 'التعريف بالنفس', cat: 'محادثة', video: 'VIDEO_ID' },
  ];

  const list = document.querySelector('.lessons');
  const filters = document.querySelector('.filters');
  const search = document.querySelector('.search');
  let category = 'الكل';
  let done = [];
  try { done = JSON.parse(localStorage.getItem('done')) || []; } catch {}

  const updateProgress = () => {
    const count = lessons.filter((l) => done.includes(l.id)).length;
    document.querySelector('.done-count').textContent = `أكملت ${count} من ${lessons.length} دروس`;
    const bar = document.querySelector('.done-bar');
    bar.max = lessons.length;
    bar.value = count;
  };

  const render = () => {
    list.innerHTML = '';
    lessons
      .filter((l) => (category === 'الكل' || l.cat === category) && l.title.includes(search.value.trim()))
      .forEach((l) => {
        const card = document.createElement('article');
        card.className = 'lesson' + (done.includes(l.id) ? ' done' : '');
        card.innerHTML = `
          <button class="video" aria-label="تشغيل الدرس">▶</button>
          <h3>${l.title}</h3>
          <button class="btn">${done.includes(l.id) ? '✓ مكتمل' : 'أكملت الدرس'}</button>`;
        const video = card.querySelector('.video');
        video.style.backgroundImage = `url(https://i.ytimg.com/vi/${l.video}/hqdefault.jpg)`;
        video.onclick = () => {
          video.outerHTML = `<iframe class="video" src="https://www.youtube.com/embed/${l.video}?autoplay=1" title="${l.title}" allow="autoplay; fullscreen" allowfullscreen></iframe>`;
        };
        card.querySelector('.btn').onclick = () => {
          done = done.includes(l.id) ? done.filter((x) => x !== l.id) : [...done, l.id];
          try { localStorage.setItem('done', JSON.stringify(done)); } catch {}
          render();
        };
        list.append(card);
      });
    if (!list.children.length) list.textContent = 'ما في درس بالاسم دا.';
    updateProgress();
  };

  ['الكل', ...new Set(lessons.map((l) => l.cat))].forEach((name) => {
    const b = document.createElement('button');
    b.textContent = name;
    if (name === category) b.className = 'active';
    b.onclick = () => {
      category = name;
      filters.querySelectorAll('button').forEach((x) => x.classList.toggle('active', x === b));
      render();
    };
    filters.append(b);
  });

  search.oninput = render;
  render();
}