'use client';

import { useEffect, useRef, useState } from 'react';

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
}

const Canvas = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [particles, setParticles] = useState<Particle[]>([]);
  const [mouse, setMouse] = useState({ x: 0, y: 0, isMoving: false });

  const particleCount = 100;
  const colors = [
    ['#FF6B6B', '#FFD93D', '#6BCB77', '#4D96FF'], // Palette 1
    ['#FF7F50', '#FFD700', '#40E0D0', '#8A2BE2'], // Palette 2
    ['#FF69B4', '#BA55D3', '#00CED1', '#FF4500'], // Palette 3
  ];
  const colorPalette = colors[Math.floor(Math.random() * colors.length)];

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Resize canvas
    const resizeCanvas = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    // Initialize particles
    const initialParticles: Particle[] = [];
    for (let i = 0; i < particleCount; i++) {
      initialParticles.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        vx: (Math.random() - 0.5) * 1.5,
        vy: (Math.random() - 0.5) * 1.5,
        size: Math.random() * 3 + 2,
        color: colorPalette[Math.floor(Math.random() * colorPalette.length)],
      });
    }
    setParticles(initialParticles);

    // Animation loop
    const animate = () => {
      ctx.fillStyle = 'rgba(0,0,0,0.1)'; // trail effect
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      particles.forEach((p) => {
        // Mouse interaction: repel
        const dx = mouse.x - p.x;
        const dy = mouse.y - p.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (mouse.isMoving && dist < 100) {
          const angle = Math.atan2(dy, dx);
          p.vx -= Math.cos(angle) * 0.5;
          p.vy -= Math.sin(angle) * 0.5;
        }

        p.x += p.vx;
        p.y += p.vy;

        // Bounce off edges
        if (p.x < 0 || p.x > canvas.width) p.vx *= -1;
        if (p.y < 0 || p.y > canvas.height) p.vy *= -1;

        // Slow down over time
        p.vx *= 0.98;
        p.vy *= 0.98;

        // Draw particle
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fillStyle = p.color;
        ctx.fill();
      });

      requestAnimationFrame(animate);
    };

    animate();

    return () => window.removeEventListener('resize', resizeCanvas);
  }, [mouse]);

  const handleMouseMove = (e: React.MouseEvent) => {
    setMouse({ x: e.clientX, y: e.clientY, isMoving: true });
  };

  const handleMouseLeave = () => {
    setMouse({ x: 0, y: 0, isMoving: false });
  };

  const exportImage = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const link = document.createElement('a');
    link.download = 'generative_art.png';
    link.href = canvas.toDataURL('image/png');
    link.click();
  };

  return (
    <div className="relative w-full h-screen">
      <canvas
        ref={canvasRef}
        className="w-full h-full"
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
      />
      <button
        onClick={exportImage}
        className="absolute top-4 right-4 bg-white text-black px-4 py-2 rounded shadow hover:bg-gray-200 transition"
      >
        Export PNG
      </button>
    </div>
  );
};

export default Canvas;

