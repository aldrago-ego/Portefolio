import React, { useEffect, useRef, useState } from 'react';
import DragonScrollbar from './scrollbar';

export default function App() {
  // L'intro est active par défaut pour afficher l'écran de bienvenue
  const [isIntroActive, setIsIntroActive] = useState(true);
  const [isNavbarScrolled, setIsNavbarScrolled] = useState(false);
  const [typedText, setTypedText] = useState('');
  
  const statsSectionRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  
  const [stats, setStats] = useState({ projects: 0, exp: 0, tech: 0, clients: 0 });
  const [activeSection, setActiveSection] = useState('hero');

  // 1. Gestion des Observers, du Scroll et de la Machine à écrire
  useEffect(() => {
    if (isIntroActive) return;

    // --- ANIMATION TYPEWRITER (Machine à écrire) ---
    const words = ["Développeur Fullstack", "Architecte Logiciel", "Passionné .NET & React"];
    let wordIdx = 0;
    let charIdx = 0;
    let isDeleting = false;
    let timeoutId: ReturnType<typeof setTimeout>;

    const typeEffect = () => {
      const currentWord = words[wordIdx];
      if (!isDeleting) {
        setTypedText(currentWord.substring(0, charIdx + 1));
        charIdx++;
        if (charIdx === currentWord.length) {
          isDeleting = true;
          timeoutId = setTimeout(typeEffect, 1500); // Pause quand le mot est complet
          return;
        }
      } else {
        setTypedText(currentWord.substring(0, charIdx - 1));
        charIdx--;
        if (charIdx === 0) {
          isDeleting = false;
          wordIdx = (wordIdx + 1) % words.length;
        }
      }
      timeoutId = setTimeout(typeEffect, isDeleting ? 40 : 80);
    };
    
    typeEffect(); // Lancement de la machine à écrire

    // --- GESTION DU NAVBAR SCROLL ---
    const handleScroll = () => {
      setIsNavbarScrolled(window.scrollY > 60);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });

    // --- OBSERVER : APPARITION AU SCROLL (.reveal) ---
    const revealElements = document.querySelectorAll('.reveal');
    const revealObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
        }
      });
    }, { threshold: 0.1 });
    revealElements.forEach(el => revealObserver.observe(el));

    // --- OBSERVER : DÉTECTION ANCRE ACTIVE (Soulignement Navbar) ---
    const sections = ['hero', 'about', 'skills', 'projects', 'contact'];
    const sectionObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          setActiveSection(entry.target.id);
        }
      });
    }, { rootMargin: '-30% 0px -60% 0px' });

    sections.forEach(id => {
      const el = document.getElementById(id);
      if (el) sectionObserver.observe(el);
    });

    // --- OBSERVER : ANIMATION DES COMPTEURS (Stats) ---
    const statsElement = statsSectionRef.current;
    const animateCount = (target: number, key: 'projects' | 'exp' | 'tech' | 'clients') => {
      let current = 0;
      const step = Math.ceil(target / 30);
      const interval = setInterval(() => {
        current = Math.min(current + step, target);
        setStats(prev => ({ ...prev, [key]: current }));
        if (current >= target) clearInterval(interval);
      }, 50);
    };

    const statsObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          animateCount(12, 'projects');
          animateCount(2, 'exp');
          animateCount(15, 'tech');
          animateCount(8, 'clients');
          statsObserver.disconnect();
        }
      });
    }, { threshold: 0.2 });

    if (statsElement) statsObserver.observe(statsElement);

    // Nettoyage complet à la désactivation
    return () => {
      clearTimeout(timeoutId);
      window.removeEventListener('scroll', handleScroll);
      revealObserver.disconnect();
      sectionObserver.disconnect();
      statsObserver.disconnect();
    };
  }, [isIntroActive]);

  // 2. Fond Étoilé Interactive (Canvas)
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let stars: Array<{ x: number; y: number; r: number; o: number; s: number; t: number; dx: number; dy: number }> = [];
    let animationFrameId: number;

    const initStars = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      stars = Array.from({ length: 180 }, () => ({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        r: Math.random() * 1.3 + 0.2,
        o: Math.random() * 0.8 + 0.1,
        s: Math.random() * 0.0015 + 0.0005,
        t: Math.random() * Math.PI * 2,
        dx: (Math.random() - 0.5) * 0.15,
        dy: (Math.random() - 0.5) * 0.08
      }));
    };

    const drawStars = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      stars.forEach(s => {
        s.t += s.s;
        s.x += s.dx;
        s.y += s.dy;
        if (s.x < 0) s.x = canvas.width;
        if (s.x > canvas.width) s.x = 0;
        if (s.y < 0) s.y = canvas.height;
        if (s.y > canvas.height) s.y = 0;

        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(200, 180, 255, ${s.o * (0.5 + 0.5 * Math.sin(s.t))})`;
        ctx.fill();
      });
      animationFrameId = requestAnimationFrame(drawStars);
    };

    initStars();
    drawStars();
    window.addEventListener('resize', initStars);

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', initStars);
    };
  }, []);

  return (
    <div className={`portfolio-app text-left text-[#e2d9f3] bg-[#030014] min-h-screen font-sans antialiased box-border selection:bg-pink-500 selection:text-white ${isIntroActive ? 'overflow-hidden h-screen' : ''}`}>
      <style>{`
        :root {
          --pink-signature: #ff0055;
          --pink-glow: rgba(255, 0, 85, 0.25);
        }
        
        .nav-link-dragon {
          color: #e2d9f3;
          background: linear-gradient(90deg, #e2d9f3 0%, #ff0055 50%, #e2d9f3 100%);
          background-size: 200% auto;
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          transition: all 0.4s ease;
        }

        .nav-link-dragon:hover {
          animation: waveRed 1.2s ease-in-out infinite alternate;
          text-shadow: 0 0 10px rgba(255, 0, 85, 0.4);
        }

        @keyframes waveRed {
          0% { background-position: 0% center; }
          100% { background-position: 200% center; }
        }
        
        html { scroll-behavior: smooth; }
        .reveal { opacity: 0; transform: translateY(30px); transition: opacity .8s ease, transform .8s ease; }
        .reveal.visible { opacity: 1; transform: translateY(0); }
        @keyframes floatGlow { 0%, 100% { transform: translate(0, 0) scale(1); } 50% { transform: translate(25px, -20px) scale(1.08); } }
        
        @keyframes drift {
          from { transform: translateX(0); }
          to { transform: translateX(-50%); }
        }
        .cloud-bg {
          background: radial-gradient(circle at 50% 50%, rgba(26, 10, 50, 0.4), transparent 70%);
          filter: blur(40px);
          animation: drift 30s linear infinite;
        }
      `}</style>

      {/* Fond canvas */}
      <canvas ref={canvasRef} className="fixed inset-0 z-0 pointer-events-none" />

      {/* Dragon Scrollbar */}
      <DragonScrollbar isIntroActive={isIntroActive} />

      {/* ══ ÉCRAN D'INTRO / LANDING CINÉMATIQUE ══ */}
      {isIntroActive && (
        <div className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[#030014]/80 backdrop-blur-2xl transition-all duration-1000 ease-out">
          <div className="absolute inset-0 pointer-events-none opacity-40 overflow-hidden">
            <div className="cloud-bg absolute w-[200%] h-[200%] top-[-50%] left-0 bg-[url('https://www.transparenttextures.com/patterns/asfalt-dark.png')]" />
          </div>

          <div className="relative z-10 text-center px-4 max-w-2xl">
            <h2 className="text-xs tracking-[0.4em] text-[#ff0055] uppercase font-bold mb-4 drop-shadow-[0_0_12px_rgba(255,0,85,0.5)]">
              Système Initialisé
            </h2>
            <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight text-white mb-8 leading-tight">
              Bienvenue sur le portfolio de <span className="bg-gradient-to-r from-white via-[#ff0055] to-[#7c3aed] bg-clip-text text-transparent">Aldragon</span>
            </h1>
            
            <button 
              onClick={() => setIsIntroActive(false)}
              className="group relative px-8 py-4 rounded-xl bg-[#0d0620] border border-[#1e1035] text-white font-semibold text-sm tracking-widest uppercase transition-all duration-300 hover:border-[#ff0055] hover:shadow-[0_0_25px_rgba(255,0,85,0.3)] hover:-translate-y-0.5 overflow-hidden"
            >
              <span className="absolute inset-0 w-full h-full bg-gradient-to-r from-[#7c3aed]/20 to-[#ff0055]/20 opacity-0 group-hover:opacity-100 transition-opacity" />
              Invoquer l'interface
            </button>
          </div>
        </div>
      )}

      {/* ══ NAVIGATION FIXED ══ */}
      <nav className={`fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-6 md:px-16 py-5 transition-all duration-300 ${
        isNavbarScrolled 
          ? 'bg-[#030014]/80 backdrop-blur-md border-b border-[#1e1035] shadow-[0_10px_30px_-10px_rgba(3,0,20,0.7)]' 
          : 'bg-transparent'
      }`}>
        <a href="#hero" className="font-extrabold text-2xl tracking-wider bg-gradient-to-r from-white via-[#ff0055] to-white bg-[length:200%_auto] animate-pulse bg-clip-text text-transparent no-underline">
          ALDRAGON.
        </a>
        <ul className="hidden md:flex gap-9 list-none m-0 p-0">
          {['About', 'Skills', 'Projects', 'Contact'].map((item) => {
            const isCurrent = activeSection === item.toLowerCase();
            return (
              <li key={item} className="relative py-1">
                <a 
                  href={`#${item.toLowerCase()}`} 
                  className="nav-link-dragon text-sm font-semibold tracking-widest no-underline uppercase"
                >
                  {item}
                </a>
                <span className={`absolute bottom-0 left-0 h-[2px] bg-[#ff0055] transition-all duration-300 ${
                  isCurrent ? 'w-full opacity-100 shadow-[0_0_8px_#ff0055]' : 'w-0 opacity-0'
                }`} />
              </li>
            );
          })}
        </ul>
      </nav>

      {/* Wrapper principal flouté pendant l'intro */}
      <div className={`transition-all duration-1000 ease-out ${isIntroActive ? 'blur-md scale-95 opacity-50 pointer-events-none' : 'blur-0 scale-100 opacity-100'}`}>

        {/* ══ HERO SECTION ══ */}
        <section id="hero" className="min-h-screen relative z-10 flex items-center px-6 md:px-16">
          <div className="absolute top-[15%] right-[5%] w-[450px] h-[450px] bg-[radial-gradient(circle,_rgba(255,0,85,0.08)_0%,_transparent_70%)] rounded-full pointer-events-none" style={{ animation: 'floatGlow 6s ease-in-out infinite' }} />
          
          <div className="max-w-[780px] text-left">
            <div className="text-sm md:text-base text-[#ff0055] font-medium tracking-[0.1em] mb-4 flex items-center gap-3">
              <span className="inline-block w-8 h-[1px] bg-[#ff0055]"></span>
              Bonjour, je suis
            </div>
            <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight mb-4 text-white">
              <span className="bg-gradient-to-r from-white via-[#e2d9f3] to-[#ff0055] bg-clip-text text-transparent">ALDRAGON</span>
            </h1>
            <div className="text-xl md:text-3xl font-semibold text-[#8b7aa8] mb-6 h-9">
              <span className="text-[#ff0055]">{typedText}</span>
              <span className="inline-block w-[2px] h-[1.1em] bg-[#ff0055] ml-1 animate-pulse" />
            </div>
            <p className="text-sm md:text-base leading-relaxed text-[#8b7aa8] max-w-[560px] mb-10">
              Passionné par la création d'expériences numériques modernes, performantes et l'architecture logicielle. Je transforme des visions complexes en interfaces interactives impeccables.
            </p>
            <div className="flex gap-4 flex-wrap justify-start">
              <a href="#projects" className="px-8 py-3.5 rounded-lg bg-gradient-to-r from-[#7c3aed] to-[#ff0055] text-white font-medium text-sm transition-all duration-200 hover:-translate-y-0.5 no-underline">Voir mes projets</a>
              <a href="#contact" className="px-8 py-3.5 rounded-lg border border-[#1e1035] text-white font-medium text-sm transition-all duration-200 hover:border-[#ff0055] hover:text-[#ff0055] hover:-translate-y-0.5 no-underline">Me contacter</a>
            </div>
          </div>
        </section>

        {/* ══ ABOUT SECTION ══ */}
        <section id="about" className="relative z-10 bg-gradient-to-b from-[#030014] to-[#07031a] py-24">
          <div className="max-w-[1100px] mx-auto px-6 md:px-16">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-16 items-center text-left">
              
              <div className="reveal">
                <div className="relative w-full max-w-[360px] aspect-square rounded-2xl overflow-hidden border border-[#1e1035] bg-[#0d0620] group hover:border-[#ff0055] transition-all duration-300 shadow-[0_0_30px_rgba(3,0,20,0.5)] hover:shadow-[0_0_25px_rgba(255,0,85,0.2)]">
                  <img 
                    src="sske.jpg" 
                    alt="Aldragon - Version Anime" 
                    className="w-full h-full object-cover object-center scale-100 group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#030014] via-transparent to-transparent opacity-80 pointer-events-none" />
                  <span className="absolute bottom-4 left-5 text-sm font-semibold text-white tracking-wider bg-[#030014]/40 backdrop-blur-sm px-3 py-1.5 rounded-lg border border-[#1e1035] group-hover:border-[#ff0055] transition-colors duration-300">
                    Aldragon
                  </span>
                </div>
                
                <div ref={statsSectionRef} className="grid grid-cols-2 gap-4 mt-8">
                  {[
                    { value: stats.projects, label: 'Projets réalisés', suffix: '+' },
                    { value: stats.exp, label: "Ans d'études & projets", suffix: '+' },
                    { value: stats.tech, label: 'Technologies maîtrisées', suffix: '+' },
                    { value: stats.clients, label: 'Collaborations', suffix: '+' }
                  ].map((stat, i) => (
                    <div key={i} className="bg-[#0d0620] border border-[#1e1035] rounded-xl p-5 hover:border-[#ff0055] transition-all duration-200">
                      <div className="text-2xl font-extrabold text-white">{stat.value}{stat.suffix}</div>
                      <div className="text-xs text-[#8b7aa8] mt-1">{stat.label}</div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="reveal md:delay-150 text-left">
                <div className="text-xs tracking-[0.2em] text-[#ff0055] uppercase font-semibold mb-3 flex items-center gap-2.5">
                  <span className="inline-block w-6 h-[1px] bg-[#ff0055]"></span>À propos
                </div>
                <h2 className="text-3xl md:text-4xl font-extrabold text-white mb-4">Qui suis-je ?</h2>
                <div className="w-16 h-[3px] bg-gradient-to-r from-[#7c3aed] to-[#ff0055] rounded-sm mb-8" />
                <div className="space-y-5 text-sm md:text-base leading-relaxed text-[#8b7aa8]">
                  <p>Bonjour ! Je suis un développeur passionné, rigoureux et adepte du code propre et bien architecturé.</p>
                  <p>Actuellement focalisé sur la création de solutions web robustes et scalables, j'allie des technologies modernes au niveau du frontend et des architectures sécurisées au niveau du backend.</p>
                  <p>J'aime relever des défis techniques stimulants et pousser l'interactivité d'un site web au maximum.</p>
                </div>
              </div>

            </div>
          </div>
        </section>

        {/* ══ SKILLS SECTION ══ */}
        <section id="skills" className="relative z-10 bg-[#030014] py-24">
          <div className="max-w-[1100px] mx-auto px-6 md:px-16 text-left">
            <div className="reveal mb-12">
              <div className="text-xs tracking-[0.2em] text-[#ff0055] uppercase font-semibold mb-3 flex items-center gap-2.5"><span className="inline-block w-6 h-[1px] bg-[#ff0055]"></span>Compétences</div>
              <h2 className="text-3xl md:text-4xl font-extrabold text-white mb-4">Mon Écosystème Tech</h2>
              <div className="w-16 h-[3px] bg-gradient-to-r from-[#7c3aed] to-[#ff0055] rounded-sm" />
            </div>

            <div className="reveal mb-12">
              <h3 className="text-sm font-bold text-[#ff0055] mb-5 tracking-wider uppercase flex items-center gap-3">Frontend & Interface</h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-4">
                {[
                  { icon: '⚛️', name: 'React' },
                  { icon: '🔷', name: 'TypeScript' },
                  { icon: '🌊', name: 'Tailwind CSS' },
                  { icon: '⚡', name: 'Blazor / .NET' },
                  { icon: '🌐', name: 'UML / Merise' },
                  { icon: '🎨', name: 'UI / UX Design' }
                ].map((skill, idx) => (
                  <div key={idx} className="bg-[#0d0620] border border-[#1e1035] rounded-xl p-5 flex flex-col items-center justify-center gap-2 hover:border-[#ff0055] transition-all duration-300">
                    <div className="text-3xl">{skill.icon}</div>
                    <div className="text-xs text-[#8b7aa8] font-medium text-center">{skill.name}</div>
                  </div>
                ))}
              </div>
            </div>

            <div className="reveal">
              <h3 className="text-sm font-bold text-[#ff0055] mb-5 tracking-wider uppercase flex items-center gap-3">Backend & Cloud</h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-4">
                {[
                  { icon: '⚙️', name: 'C# (.NET)' },
                  { icon: '🗄️', name: 'EF Core / SQL' },
                  { icon: '🔐', name: 'JWT Auth' },
                  { icon: '☁️', name: 'Cloud Computing' },
                  { icon: '🐙', name: 'Git / GitHub' },
                  { icon: '🐳', name: 'Docker / Linux' }
                ].map((skill, idx) => (
                  <div key={idx} className="bg-[#0d0620] border border-[#1e1035] rounded-xl p-5 flex flex-col items-center justify-center gap-2 hover:border-[#ff0055] transition-all duration-300">
                    <div className="text-3xl">{skill.icon}</div>
                    <div className="text-xs text-[#8b7aa8] font-medium text-center">{skill.name}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* ══ PROJECTS SECTION ══ */}
        <section id="projects" className="relative z-10 bg-gradient-to-b from-[#030014] to-[#07031a] py-24">
          <div className="max-w-[1100px] mx-auto px-6 md:px-16 text-left">
            <div className="reveal mb-12">
              <div className="text-xs tracking-[0.2em] text-[#ff0055] uppercase font-semibold mb-3 flex items-center gap-2.5">
                <span className="inline-block w-6 h-[1px] bg-[#ff0055]"></span>Portfolio
              </div>
              <h2 className="text-3xl md:text-4xl font-extrabold text-white mb-4">Mes Réalisations</h2>
              <div className="w-16 h-[3px] bg-gradient-to-r from-[#7c3aed] to-[#ff0055] rounded-sm" />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {[
                {
                  title: "NSHS Web Project",
                  desc: "Développement d'une interface web moderne et dynamique pour une revue scientifique universitaire.",
                  tech: ["React", "Tailwind CSS", "TypeScript"],
                  link: "#"
                },
                {
                  title: "CinemaClub API",
                  desc: "Architecture et développement d'un backend complet de gestion de club de cinéma avec authentification sécurisée.",
                  tech: ["C#", ".NET Core", "EF Core", "JWT"],
                  link: "#"
                },
                {
                  title: "3D Dragon Interactive Showcase",
                  desc: "Intégration d'un modèle 3D interactif optimisé pour une expérience utilisateur unique au défilement.",
                  tech: ["Three.js", "React Three Fiber", "Tailwind"],
                  link: "#"
                }
              ].map((project, idx) => (
                <div key={idx} className="reveal bg-[#0d0620] border border-[#1e1035] rounded-xl overflow-hidden hover:border-[#ff0055] transition-all duration-300 flex flex-col justify-between group">
                  <div className="p-6">
                    <h3 className="text-xl font-bold text-white mb-3 group-hover:text-[#ff0055] transition-colors">
                      {project.title}
                    </h3>
                    <p className="text-sm text-[#8b7aa8] leading-relaxed mb-6">
                      {project.desc}
                    </p>
                  </div>
                  <div className="px-6 pb-6">
                    <div className="flex flex-wrap gap-2 mb-4">
                      {project.tech.map((t, i) => (
                        <span key={i} className="text-[10px] uppercase tracking-wider font-semibold px-2.5 py-1 rounded-md bg-[#1e1035] text-[#ff0055]">
                          {t}
                        </span>
                      ))}
                    </div>
                    <a href={project.link} className="inline-flex items-center gap-2 text-xs font-semibold text-white no-underline hover:text-[#ff0055] transition-colors">
                      En savoir plus 
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M5 12h14M12 5l7 7-7 7"/></svg>
                    </a>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ══ CONTACT SECTION ══ */}
        <section id="contact" className="relative z-10 bg-gradient-to-b from-[#030014] to-[#07031a] py-24">
          <div className="max-w-[1100px] mx-auto px-6 md:px-16 text-left">
            <div className="reveal mb-12">
              <div className="text-xs tracking-[0.2em] text-[#ff0055] uppercase font-semibold mb-3 flex items-center gap-2.5">
                <span className="inline-block w-6 h-[1px] bg-[#ff0055]"></span>Contact
              </div>
              <h2 className="text-3xl md:text-5xl font-extrabold text-white mb-4 tracking-tight">Travaillons Ensemble</h2>
              <div className="w-16 h-[3px] bg-gradient-to-r from-[#7c3aed] to-[#ff0055] rounded-sm" />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-12 md:gap-16 items-start">
              <div className="reveal space-y-6">
                <p className="text-sm md:text-base leading-relaxed text-[#8b7aa8] mb-8">
                  Un projet en tête, une idée à développer ou besoin d'une architecture backend robuste ? 
                  N'hésite pas à me laisser un message. Je reste disponible pour des projets innovants et des défis techniques stimulants.
                </p>

                <div className="space-y-4">
                  <div className="flex items-center gap-4 p-4 rounded-xl bg-[#0d0620] border border-[#1e1035] hover:border-[#ff0055]/50 transition-colors">
                    <div className="w-10 h-10 rounded-lg bg-[#1e1035] flex items-center justify-center text-[#ff0055]">
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/></svg>
                    </div>
                    <div>
                      <div className="text-xs text-[#8b7aa8] font-medium">Email</div>
                      <a href="mailto:alhafidtchagnao33@gmail.com" className="text-sm font-semibold text-white hover:text-[#ff0055] transition-colors no-underline">alhafidtchagnao33@gmail.com</a>
                    </div>
                  </div>

                  <div className="flex items-center gap-4 p-4 rounded-xl bg-[#0d0620] border border-[#1e1035]">
                    <div className="w-10 h-10 rounded-lg bg-[#1e1035] flex items-center justify-center text-[#ff0055]">
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>
                    </div>
                    <div>
                      <div className="text-xs text-[#8b7aa8] font-medium">Localisation</div>
                      <div className="text-sm font-semibold text-white">Lomé, Togo</div>
                    </div>
                  </div>

                  <div className="flex items-center gap-4 p-4 rounded-xl bg-[#0d0620] border border-[#1e1035]">
                    <div className="w-10 h-10 rounded-lg bg-[#1e1035] flex items-center justify-center text-green-400 animate-pulse">
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
                    </div>
                    <div>
                      <div className="text-xs text-[#8b7aa8] font-medium">Disponibilité</div>
                      <div className="text-sm font-semibold text-white">Disponible dès maintenant</div>
                    </div>
                  </div>
                </div>
              </div>

              <form 
                action="https://api.web3forms.com/submit" 
                method="POST"
                className="reveal md:delay-150 bg-[#0d0620] border border-[#1e1035] p-6 md:p-8 rounded-2xl space-y-4 shadow-xl"
              >
                <input type="hidden" name="access_key" value="811a0d47-47dd-4b34-b480-7a25728c6511" />
                <input type="hidden" name="subject" value="Nouveau message de ton Portfolio Aldragon !" />
                <input type="hidden" name="from_name" value="Portfolio Aldragon" />

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs text-[#8b7aa8] font-semibold uppercase tracking-wider">Nom</label>
                  <input type="text" name="name" required className="w-full bg-[#030014] border border-[#1e1035] rounded-xl p-3.5 text-sm text-white outline-none focus:border-[#ff0055] transition-colors" placeholder="Ton nom..." />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs text-[#8b7aa8] font-semibold uppercase tracking-wider">Email</label>
                  <input type="email" name="email" required className="w-full bg-[#030014] border border-[#1e1035] rounded-xl p-3.5 text-sm text-white outline-none focus:border-[#ff0055] transition-colors" placeholder="ton@email.com" />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs text-[#8b7aa8] font-semibold uppercase tracking-wider">Sujet</label>
                  <input type="text" name="subject_custom" required className="w-full bg-[#030014] border border-[#1e1035] rounded-xl p-3.5 text-sm text-white outline-none focus:border-[#ff0055] transition-colors" placeholder="De quoi s'agit-il ?" />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs text-[#8b7aa8] font-semibold uppercase tracking-wider">Message</label>
                  <textarea name="message" rows={4} required className="w-full bg-[#030014] border border-[#1e1035] rounded-xl p-3.5 text-sm text-white outline-none focus:border-[#ff0055] transition-colors resize-none" placeholder="Décris ton projet ou ta question..." />
                </div>
                
                <button type="submit" className="w-full py-4 rounded-xl bg-gradient-to-r from-[#7c3aed] to-[#ff0055] text-white font-bold text-sm uppercase tracking-widest transition-all hover:shadow-[0_0_20px_rgba(255,0,85,0.4)] hover:-translate-y-0.5 active:translate-y-0">
                  Envoyer le message
                </button>
              </form>
            </div>
          </div>
        </section>

        {/* ══ FOOTER ══ */}
        <footer className="relative z-10 text-center py-8 border-t border-[#1e1035] text-xs text-[#8b7aa8]">
          Conçu & développé avec passion · <span>Aldragon</span> · 2026
        </footer>
      </div>
    </div>
  );
}