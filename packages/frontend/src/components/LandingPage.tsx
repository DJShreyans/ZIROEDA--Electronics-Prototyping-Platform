import React, { useRef, useState, useEffect } from 'react';
import ZiroedaLogo from './ZiroedaLogo';
import { Sparkles, Cpu, Code2, ArrowRight, Activity, Wrench, Layers } from 'lucide-react';

interface LandingPageProps {
  onStart: () => void;
}

// Custom hook for 3D tilt effect on mouse move
const useTilt = () => {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const handleMouseMove = (e: MouseEvent) => {
      const rect = el.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const centerX = rect.width / 2;
      const centerY = rect.height / 2;
      
      const rotateX = ((y - centerY) / centerY) * -10; // Max tilt 10deg
      const rotateY = ((x - centerX) / centerX) * 10;

      el.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(1.02, 1.02, 1.02)`;
    };

    const handleMouseLeave = () => {
      el.style.transform = 'perspective(1000px) rotateX(0) rotateY(0) scale3d(1, 1, 1)';
    };

    el.addEventListener('mousemove', handleMouseMove);
    el.addEventListener('mouseleave', handleMouseLeave);

    return () => {
      el.removeEventListener('mousemove', handleMouseMove);
      el.removeEventListener('mouseleave', handleMouseLeave);
    };
  }, []);

  return ref;
};

// Bento Card Component with Spotlight hover
const BentoCard = ({ children, className = '', title, subtitle, icon: Icon, delay = '' }: any) => {
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });
  const [isHovered, setIsHovered] = useState(false);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    setMousePosition({ x: e.clientX - rect.left, y: e.clientY - rect.top });
  };

  return (
    <div 
      className={`relative rounded-3xl bg-dark-800/50 border border-white/5 overflow-hidden group ${className} animate-in fade-in slide-in-from-bottom-8 duration-700 fill-mode-both ${delay}`}
      onMouseMove={handleMouseMove}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Spotlight Effect */}
      <div 
        className="pointer-events-none absolute -inset-px rounded-3xl opacity-0 transition duration-300 group-hover:opacity-100"
        style={{
          background: `radial-gradient(600px circle at ${mousePosition.x}px ${mousePosition.y}px, rgba(20, 184, 166, 0.1), transparent 40%)`
        }}
      />
      
      <div className="relative z-10 p-8 h-full flex flex-col">
        <div className="w-12 h-12 rounded-xl bg-dark-700/50 flex items-center justify-center mb-6 shadow-inner border border-white/5">
          <Icon className="w-6 h-6 text-brand-400" />
        </div>
        <h3 className="text-2xl font-bold text-gray-100 mb-2">{title}</h3>
        <p className="text-gray-400 leading-relaxed max-w-sm">{subtitle}</p>
        
        {/* Card Specific Content passed as children */}
        <div className="mt-8 flex-1 w-full relative">
            {children}
        </div>
      </div>
    </div>
  );
};

const LandingPage: React.FC<LandingPageProps> = ({ onStart }) => {
  const mockupRef = useTilt();

  return (
    <div className="min-h-screen bg-[#050505] text-white flex flex-col relative overflow-hidden font-sans selection:bg-brand-500/30">
      
      {/* Advanced Animated Background */}
      <div className="absolute inset-0 z-0">
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:24px_24px] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)]" />
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[500px] bg-brand-500/10 blur-[120px] rounded-full pointer-events-none" />
        <div className="absolute top-[20%] right-[-10%] w-[500px] h-[500px] bg-blue-500/10 blur-[120px] rounded-full pointer-events-none" />
      </div>

      {/* Header */}
      <header className="w-full max-w-7xl mx-auto px-6 py-6 flex items-center justify-between relative z-10 animate-fade-in">
        <div className="flex items-center gap-3">
          <ZiroedaLogo className="w-8 h-8 text-brand-500 shadow-[0_0_15px_rgba(20,184,166,0.5)] rounded-full" />
          <span className="text-xl font-bold tracking-tight">ZiroEDA</span>
        </div>
        <nav className="hidden md:flex gap-8 text-sm font-medium text-gray-400">
            <a href="#" className="hover:text-white transition-colors">Features</a>
            <a href="#" className="hover:text-white transition-colors">Documentation</a>
            <a href="#" className="hover:text-white transition-colors">Enterprise</a>
        </nav>
        <button 
          onClick={onStart}
          className="text-sm font-bold bg-white text-black px-5 py-2 rounded-full hover:bg-gray-200 transition-all hover:scale-105 active:scale-95"
        >
          Open Editor
        </button>
      </header>

      <main className="flex-1 flex flex-col items-center relative z-10 w-full max-w-7xl mx-auto px-4 sm:px-6">
        
        {/* Hero Section */}
        <div className="mt-20 md:mt-32 flex flex-col items-center text-center">
            
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-500/10 border border-brand-500/20 text-brand-400 text-sm font-semibold mb-8 shadow-[0_0_20px_rgba(20,184,166,0.1)]">
                <Sparkles className="w-4 h-4" />
                <span>ZiroEDA 2.0 is now live</span>
            </div>
            
            <h1 className="text-6xl md:text-8xl font-extrabold tracking-tight mb-8 max-w-5xl leading-[1.1] animate-in fade-in slide-in-from-bottom-8 duration-700">
                Design circuits at the <br className="hidden md:block" />
                <span className="text-transparent bg-clip-text bg-gradient-to-br from-white via-brand-100 to-brand-500 drop-shadow-lg">
                    speed of thought.
                </span>
            </h1>
            
            <p className="text-xl text-gray-400 max-w-2xl mb-12 leading-relaxed animate-in fade-in slide-in-from-bottom-8 duration-700 delay-100">
                The first AI-native Electronic Design Automation platform. 
                Generate schematics, write firmware, and simulate instantly in your browser.
            </p>

            <div className="flex items-center gap-4 animate-in fade-in slide-in-from-bottom-8 duration-700 delay-200">
                <button 
                    onClick={onStart}
                    className="group relative inline-flex items-center justify-center gap-2 px-8 py-4 bg-brand-500 text-white rounded-full font-bold text-lg hover:bg-brand-400 transition-all shadow-[0_0_30px_rgba(20,184,166,0.3)] hover:shadow-[0_0_50px_rgba(20,184,166,0.5)] hover:-translate-y-1"
                >
                    <span>Start Building</span>
                    <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </button>
                <button className="px-8 py-4 bg-dark-800 text-white border border-dark-700 rounded-full font-bold text-lg hover:bg-dark-700 transition-all">
                    View Demo
                </button>
            </div>
        </div>

        {/* 3D Interactive Mockup */}
        <div className="mt-24 w-full max-w-6xl perspective-[1200px] animate-in fade-in slide-in-from-bottom-12 duration-1000 delay-300">
            <div 
                ref={mockupRef}
                className="relative rounded-[2rem] overflow-hidden border border-white/10 shadow-[0_40px_100px_-20px_rgba(20,184,166,0.2)] transition-transform duration-200 ease-out"
                style={{ transformStyle: 'preserve-3d' }}
            >
                {/* Fallback gradient if image fails */}
                <div className="absolute inset-0 bg-gradient-to-br from-dark-800 to-dark-900" />
                
                {/* Using the generated image */}
                <img 
                    src="/hero-mockup.png" 
                    alt="ZiroEDA Interface" 
                    className="w-full h-auto object-cover relative z-10"
                    style={{ transform: 'translateZ(20px)' }} // Pops out slightly
                />
                
                {/* Glossy reflection overlay */}
                <div className="absolute inset-0 bg-gradient-to-tr from-white/5 to-transparent pointer-events-none z-20 mix-blend-overlay" />
            </div>
        </div>

        {/* Endless Marquee Banner */}
        <div className="w-full mt-32 mb-20 overflow-hidden border-y border-white/5 bg-dark-900/50 py-4 flex whitespace-nowrap">
            <div className="animate-marquee flex gap-16 min-w-full items-center">
                {[...Array(2)].map((_, i) => (
                    <React.Fragment key={i}>
                        <span className="text-xl font-bold text-gray-500 uppercase tracking-widest flex items-center gap-4"><Sparkles className="text-brand-500"/> Powered by AI</span>
                        <span className="text-xl font-bold text-gray-500 uppercase tracking-widest flex items-center gap-4"><Activity className="text-brand-500"/> Real-time Simulation</span>
                        <span className="text-xl font-bold text-gray-500 uppercase tracking-widest flex items-center gap-4"><Cpu className="text-brand-500"/> Hybrid Physics Engine</span>
                        <span className="text-xl font-bold text-gray-500 uppercase tracking-widest flex items-center gap-4"><Code2 className="text-brand-500"/> Auto-Firmware</span>
                    </React.Fragment>
                ))}
            </div>
        </div>

        {/* Bento Grid Features */}
        <div className="w-full max-w-6xl mb-40">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 auto-rows-[350px]">
                
                {/* Large Span Card */}
                <BentoCard 
                    className="md:col-span-2"
                    title="The Ultimate AI Hardware Engineer"
                    subtitle="Chat with Ziro to generate complete schematics, source code, and enclosures. It understands components, pins, and logic natively."
                    icon={Sparkles}
                    delay="delay-100"
                >
                    <div className="absolute bottom-0 right-0 w-3/4 h-48 bg-gradient-to-tl from-dark-700 to-dark-800 rounded-tl-3xl border-t border-l border-white/5 p-4 overflow-hidden mask-image-bottom">
                        <div className="flex flex-col gap-3 opacity-50">
                            <div className="bg-dark-600 rounded-xl p-3 w-3/4 border border-white/5">I need a temperature sensor that alerts when over 30C.</div>
                            <div className="bg-brand-500/20 text-brand-300 rounded-xl p-3 w-5/6 self-end border border-brand-500/30">I've added a DHT22 sensor and an LED to your canvas, and compiled the alert logic.</div>
                        </div>
                    </div>
                </BentoCard>

                {/* Medium Card */}
                <BentoCard 
                    className="md:col-span-1"
                    title="Live Logic Analyzer"
                    subtitle="Watch your digital and analog signals plot in real-time as your circuit runs."
                    icon={Activity}
                    delay="delay-200"
                >
                    <div className="absolute bottom-0 right-0 w-full h-40 overflow-hidden">
                        {/* Fake sine wave using SVG */}
                        <svg className="w-full h-full opacity-50 stroke-brand-500" preserveAspectRatio="none" viewBox="0 0 100 100">
                            <path d="M0 50 Q 25 0, 50 50 T 100 50" fill="transparent" strokeWidth="2" className="animate-pulse" />
                        </svg>
                    </div>
                </BentoCard>

                {/* Medium Card */}
                <BentoCard 
                    className="md:col-span-1"
                    title="AVR8js Integration"
                    subtitle="Your C++ code is compiled and executed in the browser at millions of ops/sec."
                    icon={Code2}
                    delay="delay-300"
                >
                    <div className="absolute inset-x-4 bottom-4 h-32 bg-dark-900 rounded-xl border border-white/5 p-4 font-mono text-[10px] text-gray-500 overflow-hidden">
                        <span className="text-brand-400">void</span> setup() {'{\n'}
                        {'  '}pinMode(13, <span className="text-blue-400">OUTPUT</span>);{'\n'}
                        {'}'}{'\n'}
                        <span className="text-brand-400">void</span> loop() {'{\n'}
                        {'  '}digitalWrite(13, <span className="text-blue-400">HIGH</span>);{'\n'}
                        {'  '}delay(1000);{'\n'}
                        {'}'}
                    </div>
                </BentoCard>

                {/* Large Span Card */}
                <BentoCard 
                    className="md:col-span-2"
                    title="From Canvas to Fabrication"
                    subtitle="Export Bill of Materials, generate interactive 3D enclosures via OpenSCAD, and share projects with a single link."
                    icon={Layers}
                    delay="delay-400"
                >
                    <div className="absolute right-8 bottom-0 w-64 h-48 bg-dark-700/50 rounded-t-3xl border-t border-x border-white/10 flex items-center justify-center">
                        <div className="w-32 h-32 border-4 border-dashed border-white/10 rounded-xl flex items-center justify-center rotate-12">
                            <Wrench className="w-12 h-12 text-gray-600" />
                        </div>
                    </div>
                </BentoCard>

            </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="w-full border-t border-white/5 bg-dark-900 py-12 relative z-10">
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row justify-between items-center gap-4">
            <div className="flex items-center gap-2">
                <ZiroedaLogo className="w-6 h-6 text-brand-500" />
                <span className="font-bold text-gray-300">ZiroEDA</span>
            </div>
            <p className="text-zinc-500 text-sm">
                Made with ❤️ by the ZiroEDA Team for Hackathons worldwide.
            </p>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;
