
import React, { useEffect, useRef } from 'react';
import { ArtParameters, Particle } from '../types';

interface ArtCanvasProps {
  params: ArtParameters;
  isUpdating?: boolean;
}

const ArtCanvas: React.FC<ArtCanvasProps> = ({ params, isUpdating = false }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const particlesRef = useRef<Particle[]>([]);
  const requestRef = useRef<number>();
  const lastParamsRef = useRef<ArtParameters>(params);
  const updateStateRef = useRef<boolean>(isUpdating);

  useEffect(() => {
    updateStateRef.current = isUpdating;
  }, [isUpdating]);

  // Perlin-ish Noise generator for turbulence (simplified)
  const getNoise = (x: number, y: number, time: number) => {
    return Math.sin(x * 0.01 + time) * Math.cos(y * 0.01 - time);
  };

  const createParticle = (width: number, height: number, p: ArtParameters): Particle => {
    const colors = [p.primaryColor, p.secondaryColor, p.accentColor];
    return {
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * p.speed,
      vy: (Math.random() - 0.5) * p.speed,
      life: Math.random() * p.lifeSpan,
      maxLife: p.lifeSpan,
      color: colors[Math.floor(Math.random() * colors.length)],
      size: Math.random() * p.particleSize + 1,
    };
  };

  const update = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const { width, height } = canvas;
    const p = lastParamsRef.current;
    const isThinking = updateStateRef.current;
    const time = Date.now() * 0.001;

    // Subtle motion blur effect
    ctx.fillStyle = isThinking ? 'rgba(2, 6, 23, 0.15)' : 'rgba(2, 6, 23, 0.08)';
    ctx.fillRect(0, 0, width, height);

    // Update and draw particles
    particlesRef.current.forEach((particle, index) => {
      particle.life--;

      if (particle.life <= 0) {
        particlesRef.current[index] = createParticle(width, height, p);
        return;
      }

      if (isThinking) {
        // Converge towards center gently
        const dx = width / 2 - particle.x;
        const dy = height / 2 - particle.y;
        particle.vx += dx * 0.001;
        particle.vy += dy * 0.001;
        particle.vx *= 0.95; // Dampen
        particle.vy *= 0.95;
      } else {
        // Physics based on motionType
        const noise = getNoise(particle.x, particle.y, time) * p.turbulence;
        
        switch (p.motionType) {
          case 'vortex':
            const dx = particle.x - width / 2;
            const dy = particle.y - height / 2;
            const dist = Math.sqrt(dx * dx + dy * dy) || 1;
            particle.vx += (-dy / dist) * 0.1 * p.speed + noise * 0.05;
            particle.vy += (dx / dist) * 0.1 * p.speed + noise * 0.05;
            break;
          case 'orbit':
            const angle = Math.atan2(particle.y - height/2, particle.x - width/2);
            particle.vx = Math.cos(angle + 0.02) * p.speed * 2;
            particle.vy = Math.sin(angle + 0.02) * p.speed * 2;
            break;
          case 'flow':
            particle.vx += Math.cos(noise) * 0.2;
            particle.vy += Math.sin(noise) * 0.2;
            break;
          case 'random':
          default:
            particle.vx += (Math.random() - 0.5) * 0.5 * p.speed;
            particle.vy += (Math.random() - 0.5) * 0.5 * p.speed;
            break;
        }

        // Limit velocity
        const maxV = p.speed * 2;
        const speed = Math.sqrt(particle.vx * particle.vx + particle.vy * particle.vy);
        if (speed > maxV) {
          particle.vx = (particle.vx / speed) * maxV;
          particle.vy = (particle.vy / speed) * maxV;
        }
      }

      particle.x += particle.vx;
      particle.y += particle.vy;

      // Wrap around screen
      if (particle.x < 0) particle.x = width;
      if (particle.x > width) particle.x = 0;
      if (particle.y < 0) particle.y = height;
      if (particle.y > height) particle.y = 0;

      // Draw
      ctx.beginPath();
      // Shift to white/translucent when thinking
      ctx.fillStyle = isThinking ? 'rgba(255, 255, 255, 0.3)' : particle.color;
      const opacity = particle.life / particle.maxLife;
      ctx.globalAlpha = isThinking ? opacity * 0.3 : opacity;

      if (p.shape === 'glow') {
        const radius = isThinking ? particle.size * 3 : particle.size * 2;
        const grad = ctx.createRadialGradient(particle.x, particle.y, 0, particle.x, particle.y, radius);
        grad.addColorStop(0, isThinking ? 'white' : particle.color);
        grad.addColorStop(1, 'transparent');
        ctx.fillStyle = grad;
        ctx.arc(particle.x, particle.y, radius, 0, Math.PI * 2);
      } else if (p.shape === 'line') {
        ctx.strokeStyle = isThinking ? 'rgba(255,255,255,0.4)' : particle.color;
        ctx.lineWidth = particle.size;
        ctx.moveTo(particle.x, particle.y);
        ctx.lineTo(particle.x - particle.vx * 2, particle.y - particle.vy * 2);
        ctx.stroke();
      } else if (p.shape === 'star') {
          const s = particle.size;
          ctx.strokeStyle = isThinking ? 'white' : particle.color;
          ctx.moveTo(particle.x - s, particle.y);
          ctx.lineTo(particle.x + s, particle.y);
          ctx.moveTo(particle.x, particle.y - s);
          ctx.lineTo(particle.x, particle.y + s);
          ctx.stroke();
      } else {
        ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
      }
      
      ctx.fill();
      ctx.globalAlpha = 1.0;
    });

    requestRef.current = requestAnimationFrame(update);
  };

  useEffect(() => {
    const handleResize = () => {
      if (canvasRef.current) {
        canvasRef.current.width = window.innerWidth;
        canvasRef.current.height = window.innerHeight;
      }
    };

    window.addEventListener('resize', handleResize);
    handleResize();

    // Initialize particles
    const p = params;
    lastParamsRef.current = p;
    const initialParticles: Particle[] = [];
    for (let i = 0; i < p.particleCount; i++) {
      initialParticles.push(createParticle(window.innerWidth, window.innerHeight, p));
    }
    particlesRef.current = initialParticles;

    requestRef.current = requestAnimationFrame(update);

    return () => {
      window.removeEventListener('resize', handleResize);
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
    };
  }, []);

  // Sync parameters when they change from parent
  useEffect(() => {
    lastParamsRef.current = params;
    
    // Adjust particle count if it changed significantly
    const currentCount = particlesRef.current.length;
    if (Math.abs(currentCount - params.particleCount) > 50) {
      if (currentCount < params.particleCount) {
        for (let i = 0; i < params.particleCount - currentCount; i++) {
          particlesRef.current.push(createParticle(window.innerWidth, window.innerHeight, params));
        }
      } else {
        particlesRef.current = particlesRef.current.slice(0, params.particleCount);
      }
    }
  }, [params]);

  return <canvas ref={canvasRef} className="fixed inset-0 z-0" />;
};

export default ArtCanvas;
