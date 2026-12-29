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

  // ===== Three.js Visuals — flowing particles (Hero + Profile) & standalone trademark globe (Statement) =====
  if(typeof window.THREE !== 'undefined'){
    const THREE = window.THREE;
    const darkMq = matchMedia('(prefers-color-scheme: dark)');

    function makeDot(){
      const c = document.createElement('canvas');
      c.width = 64; c.height = 64;
      const g = c.getContext('2d');
      const grad = g.createRadialGradient(32, 32, 2, 32, 32, 30);
      grad.addColorStop(0, 'rgba(255,255,255,1)');
      grad.addColorStop(0.35, 'rgba(255,255,255,.82)');
      grad.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = grad; g.fillRect(0, 0, 64, 64);
      return new THREE.CanvasTexture(c);
    }
    const dotTex = makeDot();

    let mx = 0, my = 0;
    addEventListener('mousemove', e=>{
      mx = e.clientX / innerWidth * 2 - 1;
      my = e.clientY / innerHeight * 2 - 1;
    }, { passive:true });

    // 1. Flowing particles spanning Hero + Profile
    const bg = document.getElementById('bg3d');
    if(bg){
      try{
        const stage = document.getElementById('canvas-stage') || bg.parentElement;
        const renderer = new THREE.WebGLRenderer({ canvas:bg, alpha:true, antialias:true, powerPreference:'low-power' });
        renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
        const scene = new THREE.Scene();
        const cam = new THREE.PerspectiveCamera(48, 1, 0.1, 100);
        cam.position.z = 10;

        const FIELD_W = 28, FIELD_H = 18, halfH = FIELD_H / 2;
        const N = 640, dustPos = new Float32Array(N * 3), dustSpeed = new Float32Array(N);
        for(let i = 0; i < N; i++){
          dustPos[i*3]   = (Math.random() - 0.5) * FIELD_W;
          dustPos[i*3+1] = (Math.random() - 0.5) * FIELD_H;
          dustPos[i*3+2] = (Math.random() - 0.5) * 8 - 1.5;
          dustSpeed[i]   = 0.004 + Math.random() * 0.008;
        }
        const pg = new THREE.BufferGeometry();
        pg.setAttribute('position', new THREE.BufferAttribute(dustPos, 3));
        const dustMat = new THREE.PointsMaterial({ size:0.105, map:dotTex, transparent:true, depthWrite:false });
        scene.add(new THREE.Points(pg, dustMat));

        const N2 = 120, sparkPos = new Float32Array(N2 * 3), sparkSpeed = new Float32Array(N2);
        for(let i = 0; i < N2; i++){
          sparkPos[i*3]   = (Math.random() - 0.5) * FIELD_W * 0.9;
          sparkPos[i*3+1] = (Math.random() - 0.5) * FIELD_H;
          sparkPos[i*3+2] = (Math.random() - 0.5) * 6;
          sparkSpeed[i]   = 0.006 + Math.random() * 0.011;
        }
        const pg2 = new THREE.BufferGeometry();
        pg2.setAttribute('position', new THREE.BufferAttribute(sparkPos, 3));
        const sparkMat = new THREE.PointsMaterial({ size:0.17, map:dotTex, transparent:true, depthWrite:false });
        scene.add(new THREE.Points(pg2, sparkMat));

        const layoutStage = ()=>{
          const w = stage.clientWidth || innerWidth;
          const h = stage.clientHeight || innerHeight;
          renderer.setSize(w, h, false);
          cam.aspect = w / h;
          cam.updateProjectionMatrix();
        };
        layoutStage();
        addEventListener('resize', layoutStage);

        const applyStageTheme = ()=>{
          const dark = darkMq.matches;
          dustMat.color.setHex(dark ? 0xF5F5F7 : 0x1D1D1F);  dustMat.opacity = dark ? 0.38 : 0.36;
          sparkMat.color.setHex(dark ? 0x00C8FF : 0x0071E3); sparkMat.opacity = dark ? 0.82 : 0.76;
        };
        applyStageTheme();
        darkMq.addEventListener('change', applyStageTheme);

        let stageVisible = true;
        if('IntersectionObserver' in window){
          new IntersectionObserver(es=>{ stageVisible = es[0].isIntersecting; }, { threshold:0 }).observe(stage);
        }

        function drawStage(){
          if(stageVisible){
            const dp = pg.attributes.position.array;
            for(let i = 0; i < N; i++){
              dp[i*3+1] -= dustSpeed[i];
              if(dp[i*3+1] < -halfH) dp[i*3+1] = halfH;
            }
            pg.attributes.position.needsUpdate = true;

            const sp = pg2.attributes.position.array;
            for(let i = 0; i < N2; i++){
              sp[i*3+1] -= sparkSpeed[i];
              if(sp[i*3+1] < -halfH) sp[i*3+1] = halfH;
            }
            pg2.attributes.position.needsUpdate = true;

            cam.position.x += ((mx * 0.35) - cam.position.x) * 0.03;
            cam.position.y += ((-my * 0.2) - cam.position.y) * 0.03;
            cam.lookAt(0, 0, 0);
            renderer.render(scene, cam);
          }
          requestAnimationFrame(drawStage);
        }
        requestAnimationFrame(drawStage);
      }catch(_){}
    }

    // 2. Standalone Trademark Three.js Globe (directly under Statement — zero text overlap!)
    const globeCanvas = document.getElementById('globe-canvas');
    if(globeCanvas){
      try{
        const box = globeCanvas.parentElement;
        const renderer = new THREE.WebGLRenderer({ canvas:globeCanvas, alpha:true, antialias:true, powerPreference:'low-power' });
        renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
        const scene = new THREE.Scene();
        const cam = new THREE.PerspectiveCamera(42, 1, 0.1, 100);
        cam.position.z = 9.4;

        const rig = new THREE.Group();
        scene.add(rig);

        // Outer high-detail geodesic lattice
        const icoGeo = new THREE.IcosahedronGeometry(2.35, 2);
        const icoMat = new THREE.LineBasicMaterial({ transparent:true });
        const ico = new THREE.LineSegments(new THREE.EdgesGeometry(icoGeo), icoMat);
        rig.add(ico);

        // Crisp vertex nodes on outer geodesic sphere
        const nodeMat = new THREE.PointsMaterial({ size:0.15, map:dotTex, transparent:true, depthWrite:false });
        const nodes = new THREE.Points(icoGeo, nodeMat);
        rig.add(nodes);

        // Inner glowing cyan faceted core
        const coreGeo = new THREE.IcosahedronGeometry(1.12, 0);
        const coreMat = new THREE.LineBasicMaterial({ transparent:true });
        const core = new THREE.LineSegments(new THREE.EdgesGeometry(coreGeo), coreMat);
        rig.add(core);

        const coreNodeMat = new THREE.PointsMaterial({ size:0.22, map:dotTex, transparent:true, depthWrite:false });
        core.add(new THREE.Points(coreGeo, coreNodeMat));

        // Precision tilted orbital ring with 48 tick marks
        const ringGroup = new THREE.Group();
        ringGroup.rotation.x = Math.PI * 0.36;
        ringGroup.rotation.y = 0.22;
        const ringMat = new THREE.LineBasicMaterial({ transparent:true });
        const R = 3.05, segs = 128, ringPts = [];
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

        // Secondary faint counter-tilted ring
        const ring2Mat = new THREE.LineBasicMaterial({ transparent:true });
        const R2 = 3.45, ring2Pts = [];
        for(let i = 0; i <= segs; i++){
          const a = (i / segs) * Math.PI * 2;
          ring2Pts.push(new THREE.Vector3(Math.cos(a) * R2, Math.sin(a) * R2, 0));
        }
        const ring2 = new THREE.Line(new THREE.BufferGeometry().setFromPoints(ring2Pts), ring2Mat);
        ring2.rotation.x = -Math.PI * 0.28;
        ring2.rotation.y = 0.55;
        rig.add(ring2);

        const layoutGlobe = ()=>{
          const w = box.clientWidth || 360;
          const h = box.clientHeight || 360;
          renderer.setSize(w, h, false);
          cam.aspect = w / h;
          cam.updateProjectionMatrix();
        };
        layoutGlobe();
        addEventListener('resize', layoutGlobe);

        const applyGlobeTheme = ()=>{
          const dark = darkMq.matches;
          const mesh = dark ? 0xF5F5F7 : 0x1D1D1F;
          const acc  = dark ? 0x00C8FF : 0x0071E3;
          icoMat.color.setHex(mesh);     icoMat.opacity = dark ? 0.26 : 0.28;
          nodeMat.color.setHex(mesh);    nodeMat.opacity = dark ? 0.55 : 0.52;
          coreMat.color.setHex(acc);     coreMat.opacity = dark ? 0.85 : 0.82;
          coreNodeMat.color.setHex(acc); coreNodeMat.opacity = dark ? 0.98 : 0.94;
          ringMat.color.setHex(acc);     ringMat.opacity = dark ? 0.52 : 0.52;
          tickMat.color.setHex(mesh);    tickMat.opacity = dark ? 0.34 : 0.34;
          ring2Mat.color.setHex(mesh);   ring2Mat.opacity = dark ? 0.16 : 0.18;
        };
        applyGlobeTheme();
        darkMq.addEventListener('change', applyGlobeTheme);

        let globeVisible = true;
        if('IntersectionObserver' in window){
          new IntersectionObserver(es=>{ globeVisible = es[0].isIntersecting; }, { threshold:0 }).observe(box);
        }

        const start = performance.now();
        function drawGlobe(now){
          if(globeVisible){
            const t = (now - start) * 0.001;
            ico.rotation.y = t * 0.09;
            ico.rotation.x = t * 0.03;
            nodes.rotation.copy(ico.rotation);
            core.rotation.y = -t * 0.18;
            core.rotation.z = t * 0.06;
            ringGroup.rotation.z = t * 0.05;
            ring2.rotation.z = -t * 0.03;
            rig.rotation.y += ((mx * 0.28) - rig.rotation.y) * 0.04;
            rig.rotation.x += ((my * 0.16) - rig.rotation.x) * 0.04;
            renderer.render(scene, cam);
          }
          requestAnimationFrame(drawGlobe);
        }
        requestAnimationFrame(drawGlobe);
      }catch(_){}
    }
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
