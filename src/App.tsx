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

  // Écriture dynamique (ne s'enclenche que si l'intro est terminée pour optimiser les perfs)
  useEffect(() => {
    if (isIntroActive) return;

    const roles = [
      'Développeur Frontend 💻',
      'Développeur Fullstack 🚀',
      'UI / UX Enthusiast 🎨',
      'Passionné d\'Applications Web ⚡'
    ];
    let roleIndex = 0;
    let charIndex = 0;
    let isDeleting = false;
    let timeoutId: ReturnType<typeof setTimeout>;

    const handleTyping = () => {
      const currentRole = roles[roleIndex];
      
      if (!isDeleting) {
        setTypedText(currentRole.slice(0, charIndex++));
        if (charIndex > currentRole.length) {
          isDeleting = true;
          timeoutId = setTimeout(handleTyping, 1400);
          return;
        }
      } else {
        setTypedText(currentRole.slice(0, charIndex--));
        if (charIndex < 0) {
          isDeleting = false;
          roleIndex = (roleIndex + 1) % roles.length;
          charIndex = 0;
        }
      }
      timeoutId = setTimeout(handleTyping, isDeleting ? 45 : 80);
    };

    handleTyping();
    return () => clearTimeout(timeoutId);
  }, [isIntroActive]);

  // Fond Étoilé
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

  // Observers & Scroll
  useEffect(() => {
    if (isIntroActive) return; // Bloque le défilement et les animations des stats pendant l'intro

    const handleScroll = () => {
      setIsNavbarScrolled(window.scrollY > 60);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });

    const revealElements = document.querySelectorAll('.reveal');
    const revealObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
        }
      });
    }, { threshold: 0.1 });
    revealElements.forEach(el => revealObserver.observe(el));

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

    return () => {
      window.removeEventListener('scroll', handleScroll);
      revealObserver.disconnect();
      statsObserver.disconnect();
    };
  }, [isIntroActive]);

  return (
    <div className={`portfolio-app text-left text-[#e2d9f3] bg-[#030014] min-h-screen font-sans antialiased box-border selection:bg-pink-500 selection:text-white ${isIntroActive ? 'overflow-hidden h-screen' : ''}`}>
      <style>{`
        :root {
          --pink-signature: #ff0055;
          --pink-glow: rgba(255, 0, 85, 0.25);
        }
        html { scroll-behavior: smooth; }
        .reveal { opacity: 0; transform: translateY(30px); transition: opacity .8s ease, transform .8s ease; }
        .reveal.visible { opacity: 1; transform: translateY(0); }
        @keyframes floatGlow { 0%, 100% { transform: translate(0, 0) scale(1); } 50% { transform: translate(25px, -20px) scale(1.08); } }
        
        /* Animation CSS pour les nuages en arrière-plan de l'intro */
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

      {/* Dragon Scrollbar (Prend en compte l'état isIntroActive) */}
      <DragonScrollbar isIntroActive={isIntroActive} />

      {/* ══ ÉCRAN D'INTRO / LANDING CINÉMATIQUE ══ */}
      {isIntroActive && (
        <div className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[#030014]/80 backdrop-blur-2xl transition-all duration-1000 ease-out">
          
          {/* Effet d'ambiance de Nuages/Brume mystique en arrière-plan */}
          <div className="absolute inset-0 pointer-events-none opacity-40 overflow-hidden">
            <div className="cloud-bg absolute w-[200%] h-[200%] top-[-50%] left-0 bg-[url('https://www.transparenttextures.com/patterns/asfalt-dark.png')]" />
          </div>

          {/* Contenu textuel */}
          <div className="relative z-10 text-center px-4 max-w-2xl animate-fade-in">
            <h2 className="text-xs tracking-[0.4em] text-[#ff0055] uppercase font-bold mb-4 drop-shadow-[0_0_12px_rgba(255,0,85,0.5)]">
              Système Initialisé
            </h2>
            <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight text-white mb-8 leading-tight">
              Bienvenue sur le portfolio de <span className="bg-gradient-to-r from-white via-[#ff0055] to-[#7c3aed] bg-clip-text text-transparent">Aldragon</span>
            </h1>
            
            {/* Bouton d'entrée pour déclencher la cinématique */}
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

      {/* Le reste de ton portfolio est emballé dans un div qui se floute si l'intro est active */}
      <div className={`transition-all duration-1000 ease-out ${isIntroActive ? 'blur-md scale-95 opacity-50 pointer-events-none' : 'blur-0 scale-100 opacity-100'}`}>

        {/* ══ NAVIGATION ══ */}
        <nav className={`fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-6 md:px-16 py-5 transition-all duration-300 ${isNavbarScrolled ? 'bg-[#030014cc] backdrop-blur-xl border-b border-[#1e1035]' : 'bg-gradient-to-b from-[#030014ee] to-transparent'}`}>
          <a href="#hero" className="font-extrabold text-2xl bg-gradient-to-r from-white via-[#ff0055] to-[#06b6d4] bg-clip-text text-transparent no-underline">AL.</a>
          <ul className="hidden md:flex gap-9 list-none m-0 p-0">
            {['About', 'Skills', 'Projects', 'Contact'].map((item) => (
              <li key={item}>
                <a href={`#${item.toLowerCase()}`} className="text-[#8b7aa8] text-sm font-medium tracking-wide no-underline hover:text-white transition-colors duration-200">{item}</a>
              </li>
            ))}
          </ul>
        </nav>

        {/* ══ HERO SECTION ══ */}
        <section id="hero" className="min-h-screen relative z-10 flex items-center px-6 md:px-16">
          <div className="absolute top-[15%] right-[5%] w-[450px] h-[450px] bg-[radial-gradient(circle,_rgba(255,0,85,0.08)_0%,_transparent_70%)] rounded-full pointer-events-none" style={{ animation: 'floatGlow 6s ease-in-out infinite' }} />
          
          <div className="max-w-[780px] text-left">
            <div className="text-sm md:text-base text-[#ff0055] font-medium tracking-[0.1em] mb-4 flex items-center gap-3">
              <span className="inline-block w-8 h-[1px] bg-[#ff0055]"></span>
              Bonjour, je suis
            </div>
            <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight mb-4 text-white">
              <span className="bg-gradient-to-r from-white via-[#e2d9f3] to-[#ff0055] bg-clip-text text-transparent">Al</span>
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
                <div className="relative w-full max-w-[360px] aspect-square rounded-2xl overflow-hidden border border-[#1e1035] bg-[#0d0620] flex flex-col items-center justify-center gap-3 text-[#8b7aa8] text-sm">
                  <div className="w-16 h-16 rounded-full bg-[#1e1035] flex items-center justify-center opacity-70">
                    <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><circle cx="12" cy="8" r="4"/><path d="M4 20c0-4 3.6-7 8-7s8 3 8 7"/></svg>
                  </div>
                  <span>Aldragon</span>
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
        <section id="contact" className="relative z-10 bg-[#07031a] py-24">
          <div className="max-w-[1100px] mx-auto px-6 md:px-16 text-left">
            <div className="reveal mb-12">
              <div className="text-xs tracking-[0.2em] text-[#ff0055] uppercase font-semibold mb-3 flex items-center gap-2.5"><span className="inline-block w-6 h-[1px] bg-[#ff0055]"></span>Contact</div>
              <h2 className="text-3xl md:text-4xl font-extrabold text-white mb-4">Travaillons Ensemble</h2>
              <div className="w-16 h-[3px] bg-gradient-to-r from-[#7c3aed] to-[#ff0055] rounded-sm" />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-16 items-start">
              <div className="reveal space-y-6">
                <p className="text-sm md:text-base leading-relaxed text-[#8b7aa8]">
                  Un projet en tête, besoin d'une architecture backend robuste ou d'une interface web soignée ? Écris-moi ! Je réponds généralement sous 24 heures.
                </p>
              </div>

              <div className="reveal md:delay-150 space-y-4">
                {['Nom', 'Email', 'Sujet'].map((field) => (
                  <div key={field} className="flex flex-col gap-1.5">
                    <label className="text-xs text-[#8b7aa8] font-medium">{field}</label>
                    <input type={field === 'Email' ? 'email' : 'text'} className="bg-[#0d0620] border border-[#1e1035] rounded-xl p-3.5 text-sm text-white outline-none focus:border-[#ff0055] transition-colors" placeholder={`Ton ${field.toLowerCase()}...`} />
                  </div>
                ))}
                <button className="w-full py-3.5 rounded-xl bg-gradient-to-r from-[#7c3aed] to-[#ff0055] text-white font-medium text-sm transition-all hover:opacity-90">
                  Envoyer le message
                </button>
              </div>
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