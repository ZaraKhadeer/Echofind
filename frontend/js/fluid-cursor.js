// Beautiful Pixie Dust for EchoFind
(function() {
    'use strict';
    
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initPixieDust);
    } else {
        initPixieDust();
    }
    
    function initPixieDust() {
        if (!window.matchMedia('(hover: hover)').matches) return;
        
        const canvas = document.createElement('canvas');
        canvas.id = 'fluidCursorCanvas';
        document.body.appendChild(canvas);
        
        const ctx = canvas.getContext('2d');
        let width = window.innerWidth;
        let height = window.innerHeight;
        
        let particles = [];
        
        let lastX = null;
        let lastY = null;
        
        function resize() {
            width = window.innerWidth;
            height = window.innerHeight;
            canvas.width = width;
            canvas.height = height;
        }
        
        function onMouseMove(e) {
            const x = e.clientX;
            const y = e.clientY;
            
            if (lastX !== null && lastY !== null) {
                const dx = x - lastX;
                const dy = y - lastY;
                const distance = Math.hypot(dx, dy);
                
                if (distance > 0) {
                    const steps = Math.min(8, Math.ceil(distance / 5));
                    
                    for (let step = 0; step <= steps; step++) {
                        const t = step / steps;
                        const px = lastX + dx * t;
                        const py = lastY + dy * t;
                        
                        // 2-3 particles per step
                        const count = Math.floor(Math.random() * 2) + 2;
                        
                        for (let i = 0; i < count; i++) {
                            particles.push({
                                x: px + (Math.random() - 0.5) * 20,
                                y: py + (Math.random() - 0.5) * 15,
                                size: Math.random() * 2.5 + 1.5,
                                life: 1,
                                vx: (Math.random() - 0.5) * 0.6,
                                vy: (Math.random() - 0.5) * 0.6 - 0.4,
                                rotation: Math.random() * Math.PI * 2,
                                speed: Math.random() * 0.1 + 0.05
                            });
                        }
                    }
                }
            }
            
            lastX = x;
            lastY = y;
            
            // Limit particles
            while (particles.length > 150) {
                particles.shift();
            }
        }
        
        function animate() {
            ctx.clearRect(0, 0, width, height);
            
            for (let i = particles.length - 1; i >= 0; i--) {
                const p = particles[i];
                
                p.life -= 0.012;
                if (p.life <= 0) {
                    particles.splice(i, 1);
                    continue;
                }
                
                p.x += p.vx;
                p.y += p.vy;
                p.vy += 0.03;
                p.rotation += p.speed;
                
                const alpha = p.life * 0.6;
                
                ctx.save();
                ctx.translate(p.x, p.y);
                ctx.rotate(p.rotation);
                
                // Soft glow
                ctx.shadowBlur = 6;
                ctx.shadowColor = `rgba(212, 175, 55, ${alpha * 0.6})`;
                
                // Tiny diamond shape
                ctx.beginPath();
                ctx.moveTo(0, -p.size);
                ctx.lineTo(p.size * 0.6, 0);
                ctx.lineTo(0, p.size);
                ctx.lineTo(-p.size * 0.6, 0);
                ctx.closePath();
                
                // Warm golden color
                ctx.fillStyle = `rgba(255, 200, 100, ${alpha})`;
                ctx.fill();
                
                // Tiny bright center
                ctx.beginPath();
                ctx.arc(0, 0, p.size * 0.35, 0, Math.PI * 2);
                ctx.fillStyle = `rgba(255, 235, 160, ${alpha + 0.2})`;
                ctx.fill();
                
                ctx.restore();
            }
            
            requestAnimationFrame(animate);
        }
        
        // Idle sparkles
        let idleInterval;
        function startIdleSparkles() {
            idleInterval = setInterval(() => {
                if (lastX !== null && particles.length < 60) {
                    for (let i = 0; i < 2; i++) {
                        particles.push({
                            x: lastX + (Math.random() - 0.5) * 25,
                            y: lastY + (Math.random() - 0.5) * 20,
                            size: Math.random() * 2 + 1,
                            life: 0.7,
                            vx: (Math.random() - 0.5) * 0.3,
                            vy: (Math.random() - 0.5) * 0.3 - 0.2,
                            rotation: Math.random() * Math.PI * 2,
                            speed: Math.random() * 0.08 + 0.03
                        });
                    }
                }
            }, 400);
        }
        
        window.addEventListener('resize', resize);
        document.addEventListener('mousemove', onMouseMove);
        
        resize();
        animate();
        startIdleSparkles();
        
        window.addEventListener('beforeunload', () => {
            clearInterval(idleInterval);
        });
    }
})();