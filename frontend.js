document.addEventListener('DOMContentLoaded', () => {
    initParticles();
    initForm();
    initClose();
    init3DScene();
});

function initParticles() {
    const canvas = document.getElementById('particles');
    const ctx = canvas.getContext('2d');

    function resize() {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
    }
    resize();
    window.addEventListener('resize', resize);

    const particles = [];
    const count = 50;

    class Particle {
        constructor() {
            this.reset();
        }
        reset() {
            this.x = Math.random() * canvas.width;
            this.y = Math.random() * canvas.height;
            this.size = Math.random() * 2 + 0.5;
            this.speedX = (Math.random() - 0.5) * 0.5;
            this.speedY = (Math.random() - 0.5) * 0.5;
            this.opacity = Math.random() * 0.5 + 0.1;
        }
        update() {
            this.x += this.speedX;
            this.y += this.speedY;
            if (this.x < 0 || this.x > canvas.width) this.speedX *= -1;
            if (this.y < 0 || this.y > canvas.height) this.speedY *= -1;
        }
        draw() {
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(99, 102, 241, ${this.opacity})`;
            ctx.fill();
        }
    }

    for (let i = 0; i < count; i++) {
        particles.push(new Particle());
    }

    function connect() {
        for (let i = 0; i < particles.length; i++) {
            for (let j = i + 1; j < particles.length; j++) {
                const dx = particles[i].x - particles[j].x;
                const dy = particles[i].y - particles[j].y;
                const dist = Math.sqrt(dx * dx + dy * dy);
                if (dist < 150) {
                    ctx.beginPath();
                    ctx.strokeStyle = `rgba(99, 102, 241, ${0.1 * (1 - dist / 150)})`;
                    ctx.lineWidth = 0.5;
                    ctx.moveTo(particles[i].x, particles[i].y);
                    ctx.lineTo(particles[j].x, particles[j].y);
                    ctx.stroke();
                }
            }
        }
    }

    function animate() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        particles.forEach(p => { p.update(); p.draw(); });
        connect();
        requestAnimationFrame(animate);
    }

    animate();
}

function init3DScene() {
    const container = document.getElementById('three-container');
    if (!container || typeof THREE === 'undefined') return;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 1000);
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setClearColor(0x000000, 0);
    container.appendChild(renderer.domElement);

    camera.position.set(0, 0, 35);

    const mouse = { x: 0, y: 0, targetX: 0, targetY: 0 };

    const ambient = new THREE.AmbientLight(0x404060, 0.5);
    scene.add(ambient);

    const mainLight = new THREE.DirectionalLight(0x6366f1, 1);
    mainLight.position.set(10, 10, 10);
    scene.add(mainLight);

    const cyanLight = new THREE.PointLight(0x06b6d4, 0.8, 50);
    cyanLight.position.set(-15, 5, 5);
    scene.add(cyanLight);

    const purpleLight = new THREE.PointLight(0x8b5cf6, 0.6, 50);
    purpleLight.position.set(15, -5, 5);
    scene.add(purpleLight);

    const shield = new THREE.Group();

    const outerRing = new THREE.Mesh(
        new THREE.TorusGeometry(6, 0.08, 16, 100),
        new THREE.MeshBasicMaterial({ color: 0x6366f1, transparent: true, opacity: 0.8 })
    );
    shield.add(outerRing);

    const innerRing = new THREE.Mesh(
        new THREE.TorusGeometry(5.5, 0.05, 16, 100),
        new THREE.MeshBasicMaterial({ color: 0x06b6d4, transparent: true, opacity: 0.5 })
    );
    shield.add(innerRing);

    const core = new THREE.Mesh(
        new THREE.IcosahedronGeometry(2, 1),
        new THREE.MeshPhongMaterial({ color: 0x6366f1, emissive: 0x6366f1, emissiveIntensity: 0.3, transparent: true, opacity: 0.7, wireframe: true })
    );
    shield.add(core);

    const innerCore = new THREE.Mesh(
        new THREE.IcosahedronGeometry(1.5, 0),
        new THREE.MeshPhongMaterial({ color: 0x8b5cf6, emissive: 0x8b5cf6, emissiveIntensity: 0.4, transparent: true, opacity: 0.5 })
    );
    shield.add(innerCore);

    const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(-1.2, 0, 2.5),
        new THREE.Vector3(-0.4, -0.8, 2.5),
        new THREE.Vector3(1.2, 0.8, 2.5)
    ]);
    const check = new THREE.Mesh(
        new THREE.TubeGeometry(curve, 20, 0.12, 8, false),
        new THREE.MeshBasicMaterial({ color: 0x10b981, transparent: true, opacity: 0.9 })
    );
    shield.add(check);

    scene.add(shield);

    const orbitals = [];
    const ringConfigs = [
        { radius: 10, color: 0x6366f1, opacity: 0.2, speed: 0.1, tilt: 0.3 },
        { radius: 13, color: 0x06b6d4, opacity: 0.15, speed: -0.08, tilt: 0.5 },
        { radius: 16, color: 0x8b5cf6, opacity: 0.1, speed: 0.06, tilt: 0.7 }
    ];

    ringConfigs.forEach(cfg => {
        const ring = new THREE.Mesh(
            new THREE.TorusGeometry(cfg.radius, 0.03, 16, 200),
            new THREE.MeshBasicMaterial({ color: cfg.color, transparent: true, opacity: cfg.opacity })
        );
        ring.rotation.x = cfg.tilt;
        ring.rotation.y = cfg.tilt * 0.5;
        scene.add(ring);
        orbitals.push({ mesh: ring, speed: cfg.speed });
    });

    const particleCount = 200;
    const positions = new Float32Array(particleCount * 3);
    const colors = new Float32Array(particleCount * 3);
    const palette = [new THREE.Color(0x6366f1), new THREE.Color(0x06b6d4), new THREE.Color(0x8b5cf6)];

    for (let i = 0; i < particleCount; i++) {
        const theta = Math.random() * Math.PI * 2;
        const phi = Math.acos(2 * Math.random() - 1);
        const r = 15 + Math.random() * 25;
        positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
        positions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
        positions[i * 3 + 2] = r * Math.cos(phi);
        const c = palette[Math.floor(Math.random() * palette.length)];
        colors[i * 3] = c.r;
        colors[i * 3 + 1] = c.g;
        colors[i * 3 + 2] = c.b;
    }

    const particleGeom = new THREE.BufferGeometry();
    particleGeom.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    particleGeom.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    const particleMat = new THREE.PointsMaterial({
        size: 0.15,
        vertexColors: true,
        transparent: true,
        opacity: 0.6,
        blending: THREE.AdditiveBlending,
        sizeAttenuation: true
    });

    const particleSystem = new THREE.Points(particleGeom, particleMat);
    scene.add(particleSystem);

    const ambientGlow = new THREE.Mesh(
        new THREE.SphereGeometry(8, 32, 32),
        new THREE.MeshBasicMaterial({ color: 0x6366f1, transparent: true, opacity: 0.05, side: THREE.BackSide })
    );
    scene.add(ambientGlow);

    window.addEventListener('resize', () => {
        camera.aspect = window.innerWidth / window.innerHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(window.innerWidth, window.innerHeight);
    });

    document.addEventListener('mousemove', (e) => {
        mouse.targetX = (e.clientX / window.innerWidth) * 2 - 1;
        mouse.targetY = -(e.clientY / window.innerHeight) * 2 + 1;
    });

    const clock = new THREE.Clock();

    function animate() {
        requestAnimationFrame(animate);
        const time = clock.getElapsedTime();

        mouse.x += (mouse.targetX - mouse.x) * 0.05;
        mouse.y += (mouse.targetY - mouse.y) * 0.05;

        shield.rotation.y = Math.sin(time * 0.3) * 0.2 + mouse.x * 0.3;
        shield.rotation.x = Math.sin(time * 0.2) * 0.1 + mouse.y * 0.2;
        core.rotation.x += 0.003;
        core.rotation.y += 0.005;
        innerCore.rotation.x -= 0.004;
        innerCore.rotation.z += 0.003;

        orbitals.forEach(r => { r.mesh.rotation.z += r.speed * 0.1; });

        particleSystem.rotation.y += 0.0003;
        particleSystem.rotation.x += 0.0001;

        const scale = 1 + Math.sin(time * 0.5) * 0.1;
        ambientGlow.scale.setScalar(scale);

        camera.position.x += (mouse.x * 5 - camera.position.x) * 0.02;
        camera.position.y += (mouse.y * 3 - camera.position.y) * 0.02;
        camera.lookAt(0, 0, 0);

        renderer.render(scene, camera);
    }

    animate();
}

function initForm() {
    const form = document.getElementById('url-form');
    const input = document.getElementById('url-input');
    const btn = document.getElementById('analyze-btn');
    const loading = document.getElementById('loading');
    const result = document.getElementById('result');
    const error = document.getElementById('error');

    form.addEventListener('submit', async (e) => {
        e.preventDefault();

        const url = input.value.trim();
        if (!url) return;

        btn.disabled = true;
        btn.querySelector('.btn-text').textContent = 'Analyzing...';
        loading.style.display = 'block';
        result.style.display = 'none';
        error.style.display = 'none';

        try {
            const normalized = url.startsWith('http') ? url : `https://${url}`;
            const res = await fetch('/api/analyze', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ url: normalized })
            });

            const data = await res.json();

            if (!res.ok) {
                throw new Error(data.error || 'Analysis failed');
            }

            displayResult(data);
        } catch (err) {
            error.style.display = 'block';
            document.getElementById('error-text').textContent = err.message || 'Failed to analyze URL. Please try again.';
        } finally {
            btn.disabled = false;
            btn.querySelector('.btn-text').textContent = 'Analyze';
            loading.style.display = 'none';
        }
    });
}

function displayResult(data) {
    const result = document.getElementById('result');
    const badge = document.getElementById('risk-badge');
    const level = document.getElementById('risk-level');
    const icon = document.getElementById('risk-icon');
    const score = document.getElementById('score-value');
    const barFill = document.getElementById('risk-bar-fill');
    const analysisText = document.getElementById('analysis-text');
    const indicatorsList = document.getElementById('indicators-list');
    const recommendationsList = document.getElementById('recommendations-list');

    const riskScore = data.confidence !== undefined ? data.confidence : (data.risk_score || 0);

    badge.className = 'risk-badge';
    if (riskScore < 30) {
        badge.classList.add('safe');
        level.textContent = 'Safe';
        icon.innerHTML = '<svg width="24" height="24" viewBox="0 0 24 24" fill="none"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><path d="M22 4L12 14.01l-3-3" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
        barFill.style.background = 'var(--success)';
    } else if (riskScore < 70) {
        badge.classList.add('warning');
        level.textContent = 'Suspicious';
        icon.innerHTML = '<svg width="24" height="24" viewBox="0 0 24 24" fill="none"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" stroke="currentColor" stroke-width="2"/><line x1="12" y1="9" x2="12" y2="13" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><line x1="12" y1="17" x2="12.01" y2="17" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
        barFill.style.background = 'var(--warning)';
    } else {
        badge.classList.add('danger');
        level.textContent = 'Dangerous';
        icon.innerHTML = '<svg width="24" height="24" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="10" stroke="currentColor" stroke-width="2"/><path d="M15 9l-6 6M9 9l6 6" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
        barFill.style.background = 'var(--danger)';
    }

    animateValue(score, riskScore);
    barFill.style.width = riskScore + '%';

    analysisText.textContent = data.analysis || 'No detailed analysis available.';

    indicatorsList.innerHTML = '';
    if (data.indicators && data.indicators.length > 0) {
        data.indicators.forEach(ind => {
            const li = document.createElement('li');
            li.textContent = ind;
            indicatorsList.appendChild(li);
        });
    } else {
        indicatorsList.innerHTML = '<li>No specific indicators detected.</li>';
    }

    recommendationsList.innerHTML = '';
    if (data.recommendations && data.recommendations.length > 0) {
        data.recommendations.forEach(rec => {
            const li = document.createElement('li');
            li.textContent = rec;
            recommendationsList.appendChild(li);
        });
    } else {
        recommendationsList.innerHTML = '<li>No specific recommendations.</li>';
    }

    result.style.display = 'block';
    result.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function animateValue(el, target) {
    let current = 0;
    const duration = 1200;
    const step = target / (duration / 16);

    function update() {
        current += step;
        if (current < target) {
            el.textContent = Math.round(current) + '%';
            requestAnimationFrame(update);
        } else {
            el.textContent = target + '%';
        }
    }

    update();
}

function initClose() {
    const closeBtn = document.getElementById('close-result');
    const result = document.getElementById('result');

    if (closeBtn) {
        closeBtn.addEventListener('click', () => {
            result.style.display = 'none';
            window.scrollTo({ top: 0, behavior: 'smooth' });
        });
    }
}
