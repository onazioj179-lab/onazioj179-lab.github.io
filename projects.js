/* Single source of truth for project content — ordered to match Selected Work (01–06). */
window.PROJECT_ORDER = ['magnify','aurum','sable','dex','pathmap','hamma'];

window.PROJECTS = {
  magnify: {
    idx:'01',
    title:'Magnify',
    role:'System Monitor · Privacy Scanner · Workspace',
    tag:'Desktop · Security',
    categories:['desktop','security'],
    status:'Available',
    summary:'A live desktop app that explains what your computer is doing in plain English — tracking CPU, memory, risky apps, privacy leaks, and how files inside any folder connect.',
    body:[
      'Magnify watches your computer live: CPU, memory, network activity, and running apps appear on one clean screen in plain language. Every running process is scored so spyware, stalkerware, or suspicious connections stand out immediately.',
      'It checks your privacy — trackers, browser fingerprinting, and risky camera, microphone, or location permissions — and gives clear steps for what to fix next.',
      'Its Workspace turns any folder into a visual map showing how your files, media, and settings connect. Search everything, compare folders, and save investigations.',
      'No fake data: everything shown is real and stays strictly on your own device.'
    ],
    features:['Live Monitor','Privacy Scanner','Risk Scoring','100% On-Device'],
    access:{ label:'Download', value:'Magnify 1.9.6 for Windows (x64) — available now. © 2026 Onazi Treasure OJ.' },
    gallery:[
      { src:'assets/magnify/overview.png',    label:'Overview — live dashboard, scan & report' },
      { src:'assets/magnify/observatory.png', label:'Observatory — system & knowledge health' },
      { src:'assets/magnify/privacy.png',     label:'Privacy — risk score, permissions & trackers' },
      { src:'assets/magnify/priorities.png',  label:'Priorities — findings map & impact ranking' }
    ],
    link:{ href:'https://github.com/onazioj179-lab/TOOLS-REPO/releases/download/magnify-v1.9.6/Magnify_1.9.6_x64-setup.exe', label:'Download v1.9.6 · Windows x64' }
  },
  aurum: {
    idx:'02',
    title:'Aurum',
    role:'Mastering & Stem Separation Plugin',
    tag:'Audio · Desktop',
    categories:['audio','desktop'],
    status:'Available',
    summary:'A studio-grade mastering tool that shapes four frequency bands through warm tape, tube, and transformer tones — with built-in loudness metering and stem separation.',
    body:[
      'Aurum is a four-band saturation and mastering plugin for producers and engineers. Drive LOW, LOW-MID, HI-MID, and HIGH independently through TAPE, TUBE, or TRANSFORMER character modes — completely transparent until you push a dial.',
      'One Character knob handles subtle glue and polish. Full loudness metering (LUFS, peak, RMS), target guides (Club / Stream / Apple / EBU), and automatic Key & BPM detection sit right in the top bar.',
      'Export finished masters to WAV or split any track into separate KICK, DRUMS, BASS, and MELODY stems directly on your device.'
    ],
    features:['4-Band Saturation','Tape / Tube / Transformer','Loudness Metering','Stem Separation'],
    access:{ label:'Download', value:'Aurum 1.5.8 for Windows (x64) — available now. © 2026 Onazi Treasure OJ.' },
    gallery:[
      { src:'assets/aurum/aurum2.png', label:'Stems View — live waveform, analog drive & loudness targeting' },
      { src:'assets/aurum/aurum.png',  label:'Mastering View — four-band saturation & character control' }
    ],
    link:{ href:'https://github.com/onazioj179-lab/TOOLS-REPO/releases/download/aurum-v1.5.8/AURUM-Setup-1.5.8-x64.exe', label:'Download v1.5.8 · Windows x64' }
  },
  sable: {
    idx:'03',
    title:'Sable',
    role:'Analog-Style Software Synthesizer',
    tag:'Audio · Synth',
    categories:['audio','desktop'],
    status:'Available',
    summary:'A warm, punchy software synth built for producers — classic analog character inside a calm, distraction-free interface with 64 ready-to-play presets.',
    body:[
      'Sable brings the warmth and weight of classic hardware synthesizers straight to your computer. Deep sound design stays tucked inside clean tabs so the interface never gets in your way.',
      'Play immediately with your computer keyboard, the built-in keys, or any MIDI controller. Shape thick basses, bright leads, and wide pads using two main oscillators, a sub oscillator, three filter styles, modulation routing, a built-in arpeggiator, and master effects.',
      'Comes with 64 factory presets plus unlimited slots to save and share your own sounds.'
    ],
    features:['Dual Oscillators + Sub','Built-in FX Rack','Arp & Sequencer','64 Presets'],
    access:{ label:'Download', value:'Sable 1.0.5 for Windows (x64) — available now. © 2026 Onazi Treasure OJ.' },
    gallery:[
      { src:'assets/sable/sable.png', label:'OSC Panel — dual oscillators, sub oscillator & analog controls' }
    ],
    link:{ href:'https://github.com/onazioj179-lab/TOOLS-REPO/releases/download/sable-v1.0.5/SABLE_1.0.5_x64-setup.exe', label:'Download v1.0.5 · Windows x64' }
  },
  dex: {
    idx:'04',
    title:'DEX',
    role:'Desktop Control Hub',
    tag:'Desktop · Systems',
    categories:['desktop'],
    status:'Shipped',
    summary:'An all-in-one desktop control hub built like a personal mini-OS — combining 20+ built-in apps, file transfer, gaming, video editing, and smart resource controls.',
    body:[
      'DEX brings everyday desktop tools into one unified hub. Instead of juggling dozens of separate apps, it includes 20+ built-in utilities, a gaming space, file transfer, and automation inside one fast interface.',
      'Its core engine runs natively on Rust for smooth speed and low memory use. It also ships with the Vinx video editor, cloud-backed updates, and power modes (Phantom Mode & Xenon Reallocation) that let you decide how your computer prioritizes resources.'
    ],
    features:['20+ Built-in Apps','Native Rust Core','Vinx Video Editor','Resource Control'],
    access:{ label:'Access', value:'Private desktop project — reach out to request a live walkthrough.' },
    gallery:[],
    link:null
  },
  pathmap: {
    idx:'05',
    title:'PathMap',
    role:'Private Real-Time Location Platform',
    tag:'Web · Security',
    categories:['security'],
    status:'Commercial',
    summary:'An end-to-end encrypted location-tracking platform for private teams and operations — designed so the server only ever stores scrambled data it cannot read.',
    body:[
      'PathMap is built for private teams, fleets, and regulated operations that need live location sharing without exposing movement data to a cloud provider.',
      'Every coordinate is encrypted on the device before leaving it, so the server only sees unreadable ciphertext. It also supports offline route planning, geofenced zones, and a Ghost Mode for maximum privacy.'
    ],
    features:['End-to-End Encrypted','Offline Routing','Geofencing','Ghost Mode'],
    access:{ label:'Repository', value:'View the project on GitHub: github.com/onazioj179-lab/pathmap' },
    gallery:[],
    link:{ href:'https://github.com/onazioj179-lab/pathmap', label:'View on GitHub' }
  },
  hamma: {
    idx:'06',
    title:'HAMMA',
    role:'Local File Compression Workspace',
    tag:'Desktop · Open Source',
    categories:['desktop','opensource'],
    status:'Open Source',
    summary:'A free, open-source workspace for compressing files, opening archives, and converting media — running privately on your own computer with zero cloud uploads.',
    body:[
      'HAMMA puts file compression, archive extraction, media conversion, and downloads into one simple local workspace with searchable history and measured space savings.',
      'It supports everyday formats (ZIP, TAR, GZIP, BZIP2, XZ), verified Zstandard through its native engine, and browser-based SPK archive restoration. Optional FFmpeg adds video and audio conversion.',
      'Everything stays private on your device — no cloud uploads, no third-party tracking. Free and open source under the MIT license.'
    ],
    features:['Private & Local','Archive & Extract','Media Conversion','MIT Open Source'],
    access:{ label:'Source Code', value:'Free and open source on GitHub (MIT license). Run locally on Windows, macOS, or Linux — setup steps are in the README.' },
    gallery:[],
    link:{ href:'https://github.com/onazioj179-lab/Hamma-', label:'View on GitHub' }
  }
};
