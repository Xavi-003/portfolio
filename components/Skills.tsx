import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Terminal, Database, Server, Globe, Cpu, Zap, Play, Pause } from 'lucide-react';

// The defined path for the data request
const pipelineSteps = [
    {
        id: 'client',
        label: 'React Client',
        subtext: 'Frontend State',
        icon: Globe,
        color: 'text-cyan-400',
        borderColor: 'border-cyan-500',
        borderTransparentColor: 'border-cyan-500/30',
        bgColor: 'bg-cyan-400',
        glow: 'shadow-cyan-400/50',
        code: `const fetchData = async () => {
  dispatch({ type: 'FETCH_START' });
  await api.get('/users');
};`,
        techs: ['React', 'Next.js', 'Tailwind', 'Zustand']
    },
    {
        id: 'gateway',
        label: 'API Gateway',
        subtext: 'Load Balancing',
        icon: Server,
        color: 'text-neon-fuchsia',
        borderColor: 'border-neon-500',
        borderTransparentColor: 'border-neon-500/30',
        bgColor: 'bg-neon-fuchsia',
        glow: 'shadow-neon-fuchsia/50',
        code: `app.use(async (req, res, next) => {
  const token = req.headers.authorization;
  if (await verify(token)) next();
});`,
        techs: ['NGINX', 'Express', 'GraphQL', 'Auth0']
    },
    {
        id: 'service',
        label: 'Microservice',
        subtext: 'Business Logic',
        icon: Cpu,
        color: 'text-neon-violet',
        borderColor: 'border-neon-500',
        borderTransparentColor: 'border-neon-500/30',
        bgColor: 'bg-neon-violet',
        glow: 'shadow-neon-violet/50',
        code: `async function getUserStats(userId) {
  const data = await redis.get(userId);
  if (!data) return db.query(userId);
  return JSON.parse(data);
}`,
        techs: ['Node.js', 'Go', 'Docker', 'K8s']
    },
    {
        id: 'database',
        label: 'Persistence',
        subtext: 'Data Layer',
        icon: Database,
        color: 'text-emerald-400',
        borderColor: 'border-emerald-500',
        borderTransparentColor: 'border-emerald-500/30',
        bgColor: 'bg-emerald-400',
        glow: 'shadow-emerald-400/50',
        code: `SELECT * FROM user_metrics 
WHERE user_id = $1 
AND status = 'active'
LIMIT 1;`,
        techs: ['PostgreSQL', 'Redis', 'MongoDB', 'Prisma']
    }
];

const Skills: React.FC = () => {
    const [activeStepIndex, setActiveStepIndex] = useState(0);
    const [isPaused, setIsPaused] = useState(false);

    useEffect(() => {
        if (isPaused) return;
        const interval = setInterval(() => {
            if (document.hidden) return;
            setActiveStepIndex((prev) => (prev + 1) % pipelineSteps.length);
        }, 3000);
        return () => clearInterval(interval);
    }, [isPaused]);

    const activeStep = pipelineSteps[activeStepIndex];

    return (
        <section className="w-full min-h-dvh lg:h-dvh flex flex-col items-center justify-center px-4 pt-20 pb-28 lg:py-0 relative z-10 overflow-x-clip">
            {/* Background Tech Grid */}
            <div
                aria-hidden="true"
                className="absolute inset-0 z-0 opacity-10"
                style={{ backgroundImage: 'linear-gradient(#7c3aed 1px, transparent 1px), linear-gradient(90deg, #7c3aed 1px, transparent 1px)', backgroundSize: '50px 50px' }}
            />

            <div className="w-full max-w-7xl relative z-10">

                {/* Header */}
                <div className="text-center mb-8">
                    <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#0a0015]/88 md:bg-white/5 border border-white/15 mb-5 md:backdrop-blur-md">
                        <Zap size={14} className="text-yellow-400 fill-yellow-400" aria-hidden="true" />
                        <span className="text-xs font-mono text-gray-200 uppercase tracking-wider">Real-time Stack Visualization</span>
                        <button
                            type="button"
                            onClick={() => setIsPaused((p) => !p)}
                            aria-label={isPaused ? 'Play pipeline cycle' : 'Pause pipeline cycle'}
                            className="ml-1 w-6 h-6 rounded-full flex items-center justify-center bg-white/10 text-white hover:bg-white/20 transition-colors cursor-pointer"
                        >
                            {isPaused ? <Play size={11} aria-hidden="true" /> : <Pause size={11} aria-hidden="true" />}
                        </button>
                    </div>
                    <h2 className="text-3xl sm:text-4xl md:text-6xl font-display font-bold text-white mb-4">
                        The <span className="text-transparent bg-clip-text bg-gradient-to-r from-neon-violet to-neon-fuchsia">Request Pipeline</span>
                    </h2>
                </div>

                {/* Pipeline Container */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 lg:gap-4 relative w-full">

                    {/* Connecting Line (Desktop Background) */}
                    <div className="hidden lg:block absolute top-16 left-0 right-0 h-1 bg-white/5 -z-10 rounded-full overflow-hidden">
                        {!isPaused && (
                            <motion.div
                                className="h-full bg-gradient-to-r from-transparent via-neon-fuchsia to-transparent w-1/3"
                                animate={{ x: ['-100%', '400%'] }}
                                transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
                            />
                        )}
                    </div>

                    {pipelineSteps.map((step, index) => {
                        const isActive = index === activeStepIndex;
                        const Icon = step.icon;

                        return (
                            <div key={step.id} className="relative group h-full min-w-0">
                                {/* Mobile Connector Line */}
                                {index !== pipelineSteps.length - 1 && (
                                    <div className="sm:hidden absolute left-8 top-20 bottom-[-1.25rem] w-0.5 bg-white/10 z-0" aria-hidden="true" />
                                )}

                                {/* Node Card Button */}
                                <button
                                    type="button"
                                    onClick={() => setActiveStepIndex(index)}
                                    aria-pressed={isActive}
                                    className={`w-full text-left relative z-10 p-1 rounded-3xl transition-transform duration-300 h-full cursor-pointer ${isActive ? 'bg-gradient-to-br from-white/20 to-white/5 lg:scale-105' : 'bg-transparent'}`}
                                >
                                    <div className={`relative p-4 lg:p-5 rounded-[1.3rem] bg-[#0a0015] border transition-colors duration-300 flex flex-col h-full ${isActive ? `${step.borderColor} shadow-[0_0_40px_-10px_rgba(0,0,0,0.5)]` : 'border-white/15 hover:border-white/30'}`}>

                                        {/* Node Header */}
                                        <div className="flex items-center gap-3 mb-4">
                                            <div className={`relative w-12 h-12 lg:w-14 lg:h-14 rounded-2xl flex items-center justify-center shrink-0 transition-colors duration-300 ${isActive ? `${step.color} bg-white/10 ${step.glow} shadow-lg` : 'text-gray-300 bg-white/5'}`}>
                                                <Icon size={26} aria-hidden="true" />
                                                {isActive && !isPaused && (
                                                    <span aria-hidden="true" className="absolute inset-0 rounded-2xl border border-current motion-safe:animate-ping opacity-30" />
                                                )}
                                            </div>
                                            <div className="min-w-0">
                                                <h3 className={`font-display font-bold text-lg lg:text-xl transition-colors duration-300 ${isActive ? 'text-white' : 'text-gray-200'}`}>
                                                    {step.label}
                                                </h3>
                                                <p className="text-xs font-mono text-gray-400 uppercase tracking-wider">{step.subtext}</p>
                                            </div>
                                        </div>

                                        {/* Tech Stack Tags */}
                                        <div className="flex flex-wrap gap-2 mb-4">
                                            {step.techs.map(tech => (
                                                <span
                                                    key={tech}
                                                    className={`px-2 py-1 rounded text-[11px] font-mono border transition-colors duration-300 ${isActive ? `${step.borderTransparentColor} text-white bg-white/10` : 'border-white/10 text-gray-300 bg-transparent'}`}
                                                >
                                                    {tech}
                                                </span>
                                            ))}
                                        </div>

                                        {/* Active State Indicator */}
                                        <div className={`mt-auto h-1 w-full rounded-full overflow-hidden bg-white/10 ${isActive ? 'opacity-100' : 'opacity-0'}`}>
                                            {isActive && !isPaused ? (
                                                <motion.div
                                                    key={`bar-${activeStepIndex}`}
                                                    className={`h-full ${step.bgColor}`}
                                                    initial={{ scaleX: 0 }}
                                                    animate={{ scaleX: 1 }}
                                                    style={{ transformOrigin: 'left' }}
                                                    transition={{ duration: 3, ease: "linear" }}
                                                />
                                            ) : isActive ? (
                                                <div className={`h-full w-full ${step.bgColor}`} />
                                            ) : null}
                                        </div>
                                    </div>
                                </button>

                                {/* Processing Pulse (Desktop between nodes) */}
                                {isActive && index !== pipelineSteps.length - 1 && (
                                    <motion.div
                                        layoutId="pulse-orb"
                                        aria-hidden="true"
                                        className={`hidden lg:block absolute top-[3.5rem] -right-6 w-4 h-4 rounded-full ${step.bgColor} z-20 shadow-[0_0_20px_currentColor]`}
                                        transition={{ type: "spring", stiffness: 500, damping: 30 }}
                                    />
                                )}
                            </div>
                        );
                    })}
                </div>

                {/* Live Code Terminal */}
                <div className="mt-6 w-full max-w-3xl mx-auto glass-panel rounded-2xl overflow-hidden border border-white/15 shadow-2xl">
                    <div className="flex items-center justify-between px-4 py-3 bg-black/50 border-b border-white/10">
                        <div className="flex gap-2" aria-hidden="true">
                            <div className="w-3 h-3 rounded-full bg-red-500/30 border border-red-500/60" />
                            <div className="w-3 h-3 rounded-full bg-yellow-500/30 border border-yellow-500/60" />
                            <div className="w-3 h-3 rounded-full bg-green-500/30 border border-green-500/60" />
                        </div>
                        <div className="text-xs font-mono text-gray-300 flex items-center gap-2">
                            <Terminal size={12} aria-hidden="true" />
                            process_monitor.exe
                        </div>
                        <div className="w-12" />
                    </div>

                    <div className="p-4 lg:p-6 bg-[#05010a] font-mono text-xs lg:text-sm relative min-h-36 lg:h-40 flex items-center overflow-x-auto">
                        <AnimatePresence mode="wait">
                            <motion.div
                                key={activeStep.id}
                                initial={{ opacity: 0, x: 10 }}
                                animate={{ opacity: 1, x: 0 }}
                                exit={{ opacity: 0, x: -10 }}
                                transition={{ duration: 0.2 }}
                                className="w-full min-w-0"
                            >
                                <div className="flex items-center gap-2 mb-2 text-gray-300">
                                    <span className={`${activeStep.color}`} aria-hidden="true">➜</span>
                                    <span>~/{activeStep.id}/execute</span>
                                </div>
                                <pre className={`${activeStep.color} overflow-x-auto`}>
                                    <code>{activeStep.code}</code>
                                </pre>

                                {/* Blinking Cursor */}
                                <span
                                    aria-hidden="true"
                                    className={`cursor-blink w-2.5 h-5 ${activeStep.bgColor} mt-2 inline-block`}
                                />
                            </motion.div>
                        </AnimatePresence>

                        {/* Scanlines */}
                        <div
                            aria-hidden="true"
                            className="hidden md:block absolute inset-0 bg-[linear-gradient(rgba(18,16,19,0)_50%,rgba(0,0,0,0.25)_50%),linear-gradient(90deg,rgba(255,0,0,0.06),rgba(0,255,0,0.02),rgba(0,0,255,0.06))] z-10 bg-[length:100%_2px,3px_100%] pointer-events-none opacity-20"
                        />
                    </div>
                </div>

            </div>
        </section>
    );
};

export default Skills;