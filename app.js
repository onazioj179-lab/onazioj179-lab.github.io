/* Minimal, focused interactions — Lenis smooth scroll, sharp Three.js hero, image switchers & lightbox. */
(function(){
  const REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const EMAIL = 'Onazi75@gmail.com';

  // ===== Toast =====
  let toastTimer = null;
  function showToast(msg){
    const el = document.getElementById('toast');
    if(!el) return;
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(()=>el.classList.remove('show'), 2200);
  }

  // ===== Progress Bar =====
  const prog = document.getElementById('progress');
  if(prog){
    const tick = ()=>{
      const h = document.documentElement;
      prog.style.width = (h.scrollTop / ((h.scrollHeight - h.clientHeight) || 1) * 100) + '%';
    };
    addEventListener('scroll', tick, { passive:true });
    tick();
  }

  // ===== Lenis Smooth Scroll =====
  if(typeof window.Lenis !== 'undefined' && !REDUCED){
    try{
      const lenis = new window.Lenis({
        duration:1.1,
        easing:t=>Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        smoothWheel:true
      });
      window.__lenis = lenis;
      const raf = t =>{ lenis.raf(t); requestAnimationFrame(raf); };
      requestAnimationFrame(raf);
    }catch(_){}
  }

  // ===== Three.js Hero — Geodesic lattice, vertex nodes, orbital rings, auto dark/light =====
  const bg = document.getElementById('bg3d');
  if(bg && typeof window.THREE !== 'undefined'){
    try{
      const THREE = window.THREE;
      const hero = bg.closest('header');
      const renderer = new THREE.WebGLRenderer({ canvas:bg, alpha:true, antialias:true, powerPreference:'low-power' });
      renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
      const scene = new THREE.Scene();
      const cam = new THREE.PerspectiveCamera(48, 1, 0.1, 100);
      cam.position.z = 9.8;

      function makeDot(){
        const c = document.createElement('canvas');
        c.width = 64; c.height = 64;
        const g = c.getContext('2d');
        const grad = g.createRadialGradient(32, 32, 2, 32, 32, 30);
        grad.addColorStop(0, 'rgba(255,255,255,1)');
        grad.addColorStop(0.35, 'rgba(255,255,255,.8)');
        grad.addColorStop(1, 'rgba(255,255,255,0)');
        g.fillStyle = grad; g.fillRect(0, 0, 64, 64);
        return new THREE.CanvasTexture(c);
      }
      const dotTex = makeDot();

      // Subtle star/dust field
      const N = 460, pos = new Float32Array(N * 3);
      for(let i = 0; i < N; i++){
        pos[i*3]   = (Math.random() - 0.5) * 24;
        pos[i*3+1] = (Math.random() - 0.5) * 14;
        pos[i*3+2] = (Math.random() - 0.5) * 10 - 2;
      }
      const pg = new THREE.BufferGeometry();
      pg.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      const dustMat = new THREE.PointsMaterial({ size:0.095, map:dotTex, transparent:true, depthWrite:false });
      const dust = new THREE.Points(pg, dustMat);
      scene.add(dust);

      // Precision geodesic rig
      const rig = new THREE.Group();
      scene.add(rig);

      const icoGeo = new THREE.IcosahedronGeometry(2.9, 2);
      const icoMat = new THREE.LineBasicMaterial({ transparent:true });
      const ico = new THREE.LineSegments(new THREE.EdgesGeometry(icoGeo), icoMat);
      rig.add(ico);

      const nodeMat = new THREE.PointsMaterial({ size:0.12, map:dotTex, transparent:true, depthWrite:false });
      const nodes = new THREE.Points(icoGeo, nodeMat);
      rig.add(nodes);

      const coreGeo = new THREE.IcosahedronGeometry(1.32, 0);
      const coreMat = new THREE.LineBasicMaterial({ transparent:true });
      const core = new THREE.LineSegments(new THREE.EdgesGeometry(coreGeo), coreMat);
      rig.add(core);

      const coreNodeMat = new THREE.PointsMaterial({ size:0.18, map:dotTex, transparent:true, depthWrite:false });
      core.add(new THREE.Points(coreGeo, coreNodeMat));

      // Tilted orbital ring with precision ticks
      const ringGroup = new THREE.Group();
      ringGroup.rotation.x = Math.PI * 0.36;
      ringGroup.rotation.y = 0.2;
      const ringMat = new THREE.LineBasicMaterial({ transparent:true });
      const ringPts = [];
      const R = 3.65, segs = 128;
      for(let i = 0; i <= segs; i++){
        const a = (i / segs) * Math.PI * 2;
        ringPts.push(new THREE.Vector3(Math.cos(a) * R, Math.sin(a) * R, 0));
      }
      ringGroup.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(ringPts), ringMat));

      const ticks = 48, tickPos = [];
      for(let i = 0; i < ticks; i++){
        const a = (i / ticks) * Math.PI * 2;
        const inner = i % 4 === 0 ? R - 0.20 : R - 0.10;
        tickPos.push(Math.cos(a) * inner, Math.sin(a) * inner, 0, Math.cos(a) * R, Math.sin(a) * R, 0);
      }
      const tickGeo = new THREE.BufferGeometry();
      tickGeo.setAttribute('position', new THREE.Float32BufferAttribute(tickPos, 3));
      const tickMat = new THREE.LineBasicMaterial({ transparent:true });
      ringGroup.add(new THREE.LineSegments(tickGeo, tickMat));
      rig.add(ringGroup);

      function layout(){
        const w = hero.clientWidth || innerWidth;
        const h = hero.clientHeight || innerHeight;
        renderer.setSize(w, h, false);
        cam.aspect = w / h;
        cam.updateProjectionMatrix();
        if(w < 760){
          rig.position.set(0, 0.25, -2.6);
          rig.scale.setScalar(0.66);
        } else {
          rig.position.set(4.5, 0.15, -1.2);
          rig.scale.setScalar(0.95);
        }
      }
      layout();
      addEventListener('resize', layout);

      const darkMq = matchMedia('(prefers-color-scheme: dark)');
      function applyTheme(){
        const dark = darkMq.matches;
        const mesh = dark ? 0xF5F5F7 : 0x1D1D1F;
        const acc  = dark ? 0x00C8FF : 0x0071E3;
        dustMat.color.setHex(mesh);     dustMat.opacity = dark ? 0.28 : 0.30;
        icoMat.color.setHex(mesh);      icoMat.opacity = dark ? 0.15 : 0.18;
        nodeMat.color.setHex(mesh);     nodeMat.opacity = dark ? 0.32 : 0.34;
        coreMat.color.setHex(acc);      coreMat.opacity = dark ? 0.56 : 0.58;
        coreNodeMat.color.setHex(acc);  coreNodeMat.opacity = dark ? 0.90 : 0.85;
        ringMat.color.setHex(acc);      ringMat.opacity = dark ? 0.30 : 0.34;
        tickMat.color.setHex(mesh);     tickMat.opacity = dark ? 0.22 : 0.24;
      }
      applyTheme();
      darkMq.addEventListener('change', applyTheme);

      let mx = 0, my = 0, visible = true;
      addEventListener('mousemove', e=>{
        mx = e.clientX / innerWidth * 2 - 1;
        my = e.clientY / innerHeight * 2 - 1;
      }, { passive:true });
      if('IntersectionObserver' in window){
        new IntersectionObserver(es=>{ visible = es[0].isIntersecting; }, { threshold:0 }).observe(hero);
      }

      const start = performance.now();
      function draw(now){
        if(visible){
          const t = (now - start) * 0.001;
          const sr = Math.min(scrollY / (hero.clientHeight || 800), 1);
          dust.rotation.y = t * 0.014;
          ico.rotation.y = t * 0.055;
          ico.rotation.x = t * 0.02;
          nodes.rotation.copy(ico.rotation);
          core.rotation.y = -t * 0.12;
          core.rotation.z = t * 0.04;
          ringGroup.rotation.z = t * 0.035;
          cam.position.x += ((mx * 0.6) - cam.position.x) * 0.04;
          cam.position.y += ((-my * 0.35 - sr * 0.8) - cam.position.y) * 0.04;
          cam.lookAt(0, 0, 0);
          renderer.render(scene, cam);
        }
        requestAnimationFrame(draw);
      }
      requestAnimationFrame(draw);
    }catch(_){}
  }

  // ===== Scroll Reveals =====
  function revealAll(){ document.querySelectorAll('.reveal:not(.in)').forEach(el=>el.classList.add('in')); }
  if('IntersectionObserver' in window){
    const io = new IntersectionObserver(es=>{
      es.forEach(en=>{ if(en.isIntersecting){ en.target.classList.add('in'); io.unobserve(en.target); } });
    }, { threshold:.08 });
    document.querySelectorAll('.reveal').forEach(el=>io.observe(el));
    addEventListener('load', ()=>setTimeout(revealAll, 900));
  } else { revealAll(); }

  // ===== Mobile Menu =====
  const mbtn = document.getElementById('menu-btn');
  const mmenu = document.getElementById('mobile-menu');
  if(mbtn && mmenu){
    const setMenu = open =>{
      mbtn.classList.toggle('open', open);
      mmenu.classList.toggle('open', open);
      mbtn.setAttribute('aria-expanded', String(open));
      document.body.style.overflow = open ? 'hidden' : '';
      if(window.__lenis){ open ? window.__lenis.stop() : window.__lenis.start(); }
    };
    mbtn.addEventListener('click', ()=>setMenu(!mmenu.classList.contains('open')));
    mmenu.querySelectorAll('a').forEach(a=>a.addEventListener('click', ()=>setMenu(false)));
    addEventListener('keydown', e=>{ if(e.key === 'Escape' && mmenu.classList.contains('open')) setMenu(false); });
  }

  // ===== Active Nav =====
  const navLinks = [...document.querySelectorAll('.nav-links a[href^="#"]')];
  if(navLinks.length && 'IntersectionObserver' in window){
    const secs = navLinks.map(a=>document.querySelector(a.getAttribute('href'))).filter(Boolean);
    const nio = new IntersectionObserver(es=>{
      es.forEach(en=>{
        if(en.isIntersecting){
          const id = '#' + en.target.id;
          navLinks.forEach(a=>a.classList.toggle('active', a.getAttribute('href') === id));
        }
      });
    }, { rootMargin:'-42% 0px -50% 0px' });
    secs.forEach(s=>nio.observe(s));
  }

  // ===== Statement Scroll Highlight =====
  const stmt = document.getElementById('statement');
  if(stmt){
    const words = [...stmt.querySelectorAll('.word')];
    const update = ()=>{
      if(REDUCED){ words.forEach(w=>w.classList.add('lit')); return; }
      const r = stmt.getBoundingClientRect();
      const vh = innerHeight;
      const p = Math.min(1, Math.max(0, (vh * 0.85 - r.top) / (vh * 0.65)));
      const lit = Math.round(p * words.length);
      words.forEach((w,i)=>w.classList.toggle('lit', i < lit));
    };
    addEventListener('scroll', update, { passive:true });
    update();
  }

  // ===== Clean Screenshot Switchers (Magnify & Aurum) =====
  document.querySelectorAll('[data-switcher]').forEach(wrap=>{
    const img = wrap.querySelector('.shot-media img');
    const btns = [...wrap.querySelectorAll('.shot-sw[data-src]')];
    if(!img || !btns.length) return;
    btns.forEach(b=>{
      b.addEventListener('click', ()=>{
        if(b.classList.contains('active')) return;
        btns.forEach(x=>x.classList.toggle('active', x === b));
        img.style.opacity = '0.3';
        const next = new Image();
        next.onload = ()=>{
          img.src = b.dataset.src;
          img.alt = b.dataset.alt || img.alt;
          img.style.opacity = '1';
        };
        next.src = b.dataset.src;
      });
    });
  });

  // ===== Fullscreen Image Lightbox (both index.html and case.html) =====
  const lb = document.getElementById('lightbox');
  const lbImg = document.getElementById('lb-img');
  if(lb && lbImg){
    const open = src =>{
      lbImg.src = src;
      lb.classList.add('open'); lb.setAttribute('aria-hidden','false');
      document.body.style.overflow = 'hidden';
      if(window.__lenis) window.__lenis.stop();
    };
    const close = ()=>{
      lb.classList.remove('open'); lb.setAttribute('aria-hidden','true');
      document.body.style.overflow = '';
      if(window.__lenis) window.__lenis.start();
    };
    document.addEventListener('click', e=>{
      const target = e.target.closest('[data-zoom] img, .case-shot img');
      if(target){ open(target.currentSrc || target.src); return; }
      if(lb.classList.contains('open')) close();
    });
    document.addEventListener('keydown', e=>{
      if(e.key === 'Escape' && lb.classList.contains('open')) close();
      if((e.key === 'Enter' || e.key === ' ') && e.target.matches('[data-zoom]')){
        e.preventDefault();
        const img = e.target.querySelector('img');
        if(img) open(img.currentSrc || img.src);
      }
    });
  }

  // ===== Copy Email =====
  document.querySelectorAll('[data-copy-email]').forEach(btn=>{
    btn.addEventListener('click', async ()=>{
      try{ await navigator.clipboard.writeText(EMAIL); showToast('Copied ' + EMAIL); }
      catch(_){ showToast(EMAIL); }
    });
  });

  // ===== Contact Form with Loading State =====
  const cf = document.getElementById('cform');
  const note = document.getElementById('form-note');
  const submitBtn = document.getElementById('form-submit');
  if(cf && note && submitBtn){
    const orig = submitBtn.textContent;
    cf.addEventListener('submit', async ev=>{
      ev.preventDefault();
      submitBtn.disabled = true;
      submitBtn.innerHTML = '<span class="spin" aria-hidden="true"></span>Sending…';
      note.className = 'form-note'; note.textContent = '';
      try{
        const r = await fetch(cf.action, { method:'POST', body:new FormData(cf), headers:{ 'Accept':'application/json' } });
        if(r.ok){
          cf.reset();
          note.className = 'form-note ok';
          note.textContent = 'Message sent. I will get back to you shortly.';
        } else {
          note.textContent = 'Could not send right now. Please email ' + EMAIL + '.';
        }
      }catch(_){
        note.textContent = 'Network issue. Please email ' + EMAIL + '.';
      } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = orig;
      }
    });
  }
})();
