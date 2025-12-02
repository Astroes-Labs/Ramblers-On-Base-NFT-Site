import { Head, Link, usePage } from '@inertiajs/react';
import { type SharedData } from '@/types';
import { dashboard, login, register } from '@/routes';
import { useEffect, useRef } from 'react';


export default function Welcome({ canRegister = true }: { canRegister?: boolean }) {
    const { auth } = usePage<SharedData>().props;
    const canvasRef = useRef<HTMLCanvasElement>(null);

    // Create twinkling stars on canvas
    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;

        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;

        const stars: { x: number; y: number; size: number; opacity: number; speed: number }[] = [];

        // Generate 300 beautiful stars
        for (let i = 0; i < 300; i++) {
            stars.push({
                x: Math.random() * canvas.width,
                y: Math.random() * canvas.height,
                size: Math.random() * 2.5,
                opacity: Math.random(),
                speed: 0.005 + Math.random() * 0.015,
            });
        }

        const animate = () => {
            ctx.clearRect(0, 0, canvas.width, canvas.height);

            stars.forEach(star => {
                // Twinkle effect
                star.opacity += star.speed * (Math.random() > 0.5 ? 1 : -1);
                star.opacity = Math.max(0.1, Math.min(1, star.opacity));

                ctx.beginPath();
                ctx.arc(star.x, star.y, star.size, 0, Math.PI * 2);
                ctx.fillStyle = `rgba(255, 255, 255, ${star.opacity})`;
                ctx.shadowBlur = 10;
                ctx.shadowColor = '#fff';
                ctx.fill();
            });

            requestAnimationFrame(animate);
        };

        animate();

        // Resize handler
        const handleResize = () => {
            canvas.width = window.innerWidth;
            canvas.height = window.innerHeight;
        };
        window.addEventListener('resize', handleResize);

        return () => window.removeEventListener('resize', handleResize);
    }, []);

    return (
        <>
            <Head title="Welcome" />

            {/* Full Space Background */}
            <div className="fixed inset-0 overflow-hidden">
                {/* Deep space gradient */}
                <div className="absolute inset-0 bg-gradient-to-br from-[#0a001f] via-[#1a0033] to-[#000000]" />

                {/* Subtle purple nebula glow (optional but beautiful) */}
                <div className="absolute inset-0 opacity-30">
                    <div className="absolute top-20 left-20 w-96 h-96 bg-purple-600 rounded-full filter blur-3xl animate-pulse" />
                    <div className="absolute bottom-40 right-32 w-80 h-80 bg-pink-600 rounded-full filter blur-3xl animate-pulse delay-1000" />
                    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-indigo-800 rounded-full filter blur-3xl animate-pulse delay-500" />
                </div>

                {/* Stars Canvas */}
                <canvas
                    ref={canvasRef}
                    className="absolute inset-0 w-full h-full"
                    style={{ background: 'transparent' }}
                />
            </div>

            {/* Content on top of space */}
            <div className="relative z-10 min-h-screen flex flex-col">
                {/* Navbar */}
                <nav className="border-b border-white/10 bg-black/50 backdrop-blur-xl">
                    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                        <div className="flex justify-between items-center h-16">
                            {/* Logo */}
                            <Link href="/" className="flex items-center space-x-3">
                                <svg className="h-8 w-8 text-red-500" viewBox="0 0 438 104" fill="currentColor">
                                    <path d="M17.2036 -3H0V102.197H49.5189V86.7187H17.2036V-3Z" />
                                    <path d="M110.256 41.6337C108.061 38.1275 104.945 35.3731 100.905 33.3681C96.8667 31.3647 92.8016 30.3618 88.7131 30.3618C83.4247 30.3618 78.5885 31.3389 74.201 33.2923C69.8111 35.2456 66.0474 37.928 62.9059 41.3333C59.7643 44.7401 57.3198 48.6726 55.5754 53.1293C53.8287 57.589 52.9572 62.274 52.9572 67.1813C52.9572 72.1925 53.8287 76.8995 55.5754 81.3069C57.3191 85.7173 59.7636 89.6241 62.9059 93.0293C66.0474 96.4361 69.8119 99.1155 74.201 101.069C78.5885 103.022 83.4247 103.999 88.7131 103.999C92.8016 103.999 96.8667 102.997 100.905 100.994C104.945 98.9911 108.061 96.2359 110.256 92.7282V102.195H126.563V32.1642H110.256V41.6337Z" />
                                </svg>
                                <span className="text-2xl font-bold bg-gradient-to-r from-red-500 to-purple-500 bg-clip-text text-transparent">
                                    YourApp
                                </span>
                            </Link>

                            {/* Auth Links */}
                            <div className="flex items-center space-x-6">
                                {auth.user ? (
                                    <Link
                                        href={dashboard()}
                                        className="px-5 py-2 text-sm font-medium text-white bg-white/10 backdrop-blur-md border border-white/20 rounded-full hover:bg-white/20 transition"
                                    >
                                        Dashboard
                                    </Link>
                                ) : (
                                    <>
                                        <Link href={login()} className="text-gray-300 hover:text-white transition">
                                            Home
                                        </Link>
                                        <Link href={login()} className="text-gray-300 hover:text-white transition">
                                            Rambler Quest
                                        </Link>
                                        <Link href={login()} className="text-gray-300 hover:text-white transition">
                                            Trait Store
                                        </Link>
                                        <Link href={login()} className="text-gray-300 hover:text-white transition">
                                            Arcade
                                        </Link>
                                        <Link href={login()} className="text-gray-300 hover:text-white transition">
                                            Lore
                                        </Link>
                                        {canRegister && (
                                            <Link
                                                href={register()}
                                                className="px-6 py-2.5 text-sm font-semibold text-white bg-gradient-to-r from-red-600 to-purple-600 rounded-full hover:from-red-700 hover:to-purple-700 transform hover:scale-105 transition shadow-lg"
                                            >
                                                Launch Now
                                            </Link>
                                        )}
                                    </>
                                )}
                            </div>
                        </div>
                    </div>
                </nav>

                {/* Hero Section */}
                <main className="flex-1 flex items-center justify-center px-6">
                    <div className="text-center max-w-4xl">
                        <h1 className="text-5xl sm:text-6xl md:text-7xl font-bold text-white leading-tight">
                            Build the Future in
                            <span className="block mt-3 bg-gradient-to-r from-red-500 via-purple-500 to-pink-500 bg-clip-text text-transparent">
                                Infinite Space
                            </span>
                        </h1>

                        <p className="mt-8 text-xl text-gray-300 leading-relaxed">
                            Powered by Laravel • Inertia.js • React • Tailwind CSS
                            <br />
                            <span className="text-gray-400">Deploy your ideas at lightspeed.</span>
                        </p>

                        <div className="mt-12 flex flex-col sm:flex-row gap-6 justify-center items-center">
                            {!auth.user && canRegister && (
                                <Link
                                    href={register()}
                                    className="px-10 py-5 text-lg font-bold text-white bg-gradient-to-r from-red-600 to-purple-600 rounded-full hover:shadow-2xl hover:shadow-purple-500/50 transform hover:scale-105 transition-all duration-300"
                                >
                                    Start Building Now
                                </Link>
                            )}
                            <Link
                                href="https://laravel.com/docs"
                                className="text-gray-400 hover:text-white transition flex items-center gap-2"
                            >
                                Read the docs <span>→</span>
                            </Link>
                        </div>
                    </div>
                </main>

                {/* Optional: Footer */}
                <footer className="py-8 text-center text-gray-500 text-sm">
                    <p>© 2025 YourApp. Built for the stars.</p>
                </footer>
            </div>
        </>
    );
}