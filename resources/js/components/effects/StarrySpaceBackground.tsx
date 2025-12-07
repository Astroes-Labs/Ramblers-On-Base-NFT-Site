// resources/js/components/effects/StarrySpaceBackground.tsx
import { useEffect, useRef } from 'react';

interface ShootingStar {
    x: number;
    y: number;
    length: number;
    speed: number;
    opacity: number;
    angle: number;
}

export default function StarrySpaceBackground() {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const shootingStars = useRef<ShootingStar[]>([]);

    useEffect(() => {
        if (typeof window === 'undefined') return;

        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        let stars: any[] = []; 

        const initializeStars = () => {
            // Re-initialize stars to cover the new canvas size
            stars = [];
            const starCount = window.innerWidth < 768 ? 150 : 400;
            for (let i = 0; i < starCount; i++) {
                stars.push({
                    x: Math.random() * canvas.width,
                    y: Math.random() * canvas.height,
                    radius: Math.random() * 2 + 0.5,
                    opacity: Math.random(),
                    speed: 0.005 + Math.random() * 0.02,
                });
            }
        };

        const resize = () => {
            canvas.width = window.innerWidth;
            canvas.height = window.innerHeight;
            initializeStars(); // Re-run star initialization on resize
        };

        resize();
        window.addEventListener('resize', resize);

        // Spawn shooting stars randomly across the full screen
        const spawnShootingStar = () => {
            // Chance of spawning a shooting star
            if (Math.random() < 0.98) return; 

            shootingStars.current.push({
                // FIXED: Now starts across the full width (0% to 100%)
                x: Math.random() * canvas.width, 
                // FIXED: Now starts across the full height
                y: Math.random() * canvas.height,
                length: 80 + Math.random() * 120,
                speed: 8 + Math.random() * 12,
                opacity: 1,
                // Angle changed for more varied shooting directions
                angle: -135 + Math.random() * 90, 
            });
        };

        const animate = () => {
            ctx.clearRect(0, 0, canvas.width, canvas.height);

            // Draw twinkling stars
            stars.forEach(star => {
                star.opacity += star.speed * (Math.random() > 0.5 ? 1 : -1);
                star.opacity = Math.max(0.1, Math.min(1, star.opacity));

                ctx.beginPath();
                ctx.arc(star.x, star.y, star.radius, 0, Math.PI * 2);
                ctx.fillStyle = `rgba(255, 255, 255, ${star.opacity})`;
                ctx.shadowBlur = 20;
                ctx.shadowColor = '#ffffff';
                ctx.fill();
            });

            // Draw & update shooting stars
            shootingStars.current = shootingStars.current.filter(star => {
                star.x += star.speed * Math.cos(star.angle * Math.PI / 180);
                star.y += star.speed * Math.sin(star.angle * Math.PI / 180);
                star.opacity -= 0.02;

                if (star.opacity <= 0 || star.x > canvas.width || star.y > canvas.height) {
                    return false;
                }

                // Draw tail
                const gradient = ctx.createLinearGradient(
                    star.x,
                    star.y,
                    star.x - star.length * Math.cos(star.angle * Math.PI / 180),
                    star.y - star.length * Math.sin(star.angle * Math.PI / 180)
                );
                gradient.addColorStop(0, `rgba(255, 255, 255, ${star.opacity})`);
                gradient.addColorStop(1, `rgba(100, 200, 255, 0)`);

                ctx.strokeStyle = gradient;
                ctx.lineWidth = 3;
                ctx.shadowBlur = 30;
                ctx.shadowColor = '#64c8ff';
                ctx.beginPath();
                ctx.moveTo(star.x, star.y);
                ctx.lineTo(
                    star.x - star.length * Math.cos(star.angle * Math.PI / 180),
                    star.y - star.length * Math.sin(star.angle * Math.PI / 180)
                );
                ctx.stroke();

                return true;
            });

            spawnShootingStar();
            requestAnimationFrame(animate);
        };

        initializeStars(); // Initial call to populate stars
        animate();

        return () => window.removeEventListener('resize', resize);
    }, []);

    return (
        <>
            {/* Deep space gradient */}
            <div className="fixed inset-0 bg-gradient-to-br from-[#0a001f] via-[#1a0033] to-black" />

            {/* Nebula glow */}
            <div className="fixed inset-0 opacity-30 pointer-events-none">
                <div className="absolute top-20 left-20 w-96 h-96 bg-purple-600 rounded-full blur-3xl animate-pulse" />
                <div className="absolute bottom-40 right-32 w-80 h-80 bg-pink-600 rounded-full blur-3xl animate-pulse" />
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-indigo-800 rounded-full blur-3xl animate-pulse" />
            </div>

            {/* Stars + Shooting Stars */}
            <canvas ref={canvasRef} className="fixed inset-0 w-full h-full pointer-events-none" />
        </>
    );
}