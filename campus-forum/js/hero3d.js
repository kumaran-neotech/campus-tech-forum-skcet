const container = document.getElementById("hero-canvas");

if (container) {
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d");
  container.appendChild(canvas);

  let width, height, dpr;
  let particles = [];
  const mouse = { x: -9999, y: -9999, radius: 190 };

  // Google Labs vibrant palette
  const colors = ["#4285F4", "#34A853", "#FBBC05", "#EA4335", "#8B5CF6", "#06B6D4"];
  const shapes = ["dot", "ring", "plus"];

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = container.clientWidth;
    height = container.clientHeight;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    initParticles();
  }

  function initParticles() {
    particles = [];
    const count = Math.min(Math.floor((width * height) / 9000), 95);
    for (let i = 0; i < count; i++) {
      const x = Math.random() * width;
      const y = Math.random() * height;
      particles.push({
        x,
        y,
        vx: (Math.random() - 0.5) * 0.9,
        vy: -Math.random() * 0.65 - 0.2, // noticeable antigravity lift
        size: Math.random() * 5 + 2.5,
        color: colors[Math.floor(Math.random() * colors.length)],
        shape: shapes[Math.floor(Math.random() * shapes.length)],
        alpha: Math.random() * 0.5 + 0.35,
        rotation: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 0.03,
      });
    }
  }

  window.addEventListener("mousemove", (e) => {
    const rect = canvas.getBoundingClientRect();
    mouse.x = e.clientX - rect.left;
    mouse.y = e.clientY - rect.top;
  });

  window.addEventListener("mouseleave", () => {
    mouse.x = -9999;
    mouse.y = -9999;
  });

  // Click anywhere in hero for an antigravity shockwave burst
  const heroSection = container.closest("section");
  if (heroSection) {
    heroSection.addEventListener("click", (e) => {
      const rect = canvas.getBoundingClientRect();
      const cx = e.clientX - rect.left;
      const cy = e.clientY - rect.top;

      for (const p of particles) {
        const dx = p.x - cx;
        const dy = p.y - cy;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 280 && dist > 0) {
          const force = (280 - dist) / 280;
          const angle = Math.atan2(dy, dx);
          p.vx += Math.cos(angle) * force * 12;
          p.vy += Math.sin(angle) * force * 12;
        }
      }
    });
  }

  function drawShape(p) {
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(p.rotation);
    ctx.globalAlpha = p.alpha;
    ctx.fillStyle = p.color;
    ctx.strokeStyle = p.color;

    if (p.shape === "dot") {
      ctx.beginPath();
      ctx.arc(0, 0, p.size, 0, Math.PI * 2);
      ctx.fill();
    } else if (p.shape === "ring") {
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(0, 0, p.size + 1.5, 0, Math.PI * 2);
      ctx.stroke();
    } else {
      // Tiny Labs-style plus sign
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-p.size, 0);
      ctx.lineTo(p.size, 0);
      ctx.moveTo(0, -p.size);
      ctx.lineTo(0, p.size);
      ctx.stroke();
    }
    ctx.restore();
  }

  function animate() {
    ctx.clearRect(0, 0, width, height);

    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];

      // Cursor repulsion physics
      const dx = p.x - mouse.x;
      const dy = p.y - mouse.y;
      const dist = Math.sqrt(dx * dx + dy * dy);

      if (dist < mouse.radius && dist > 0) {
        const force = (mouse.radius - dist) / mouse.radius;
        const angle = Math.atan2(dy, dx);
        p.vx += Math.cos(angle) * force * 0.9;
        p.vy += Math.sin(angle) * force * 0.9;
      }

      // Apply velocity & smooth damping back to antigravity float
      p.x += p.vx;
      p.y += p.vy;
      p.vx *= 0.96;
      p.vy = p.vy * 0.96 - 0.025; // keeps gentle upward float
      p.rotation += p.rotSpeed;

      // Wrap around edges
      if (p.y < -20) p.y = height + 20;
      if (p.y > height + 20) p.y = -20;
      if (p.x < -20) p.x = width + 20;
      if (p.x > width + 20) p.x = -20;

      drawShape(p);
    }

    requestAnimationFrame(animate);
  }

  window.addEventListener("resize", resize);
  resize();
  animate();
}
