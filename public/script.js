// ==========================================
// 1. ELEGANT GSAP ENTRANCE ANIMATIONS
// ==========================================
const heroElements = document.querySelectorAll('.hero-element');
if (heroElements.length > 0) {
    gsap.to(heroElements, {
        y: 0,
        opacity: 1,
        duration: 1.5,
        stagger: 0.2,
        ease: "power3.out",
        delay: 0.2
    });
}

// ==========================================
// 2. REALISTIC 3D MIDNIGHT OCEAN
// ==========================================
const canvas = document.getElementById('realistic-canvas');
const scene = new THREE.Scene();

// Soft atmospheric fog to blend the horizon into the dark background
scene.fog = new THREE.FogExp2(0x020617, 0.015);

const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 1000);
camera.position.set(0, 15, 40);

const renderer = new THREE.WebGLRenderer({ canvas: canvas, alpha: true, antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

// --- The Ocean Geometry ---
// High segment count allows for smooth, realistic wave deformation
const oceanGeometry = new THREE.PlaneGeometry(300, 300, 150, 150);

// Rotate to lay flat
oceanGeometry.rotateX(-Math.PI / 2);

// Save original vertices for wave math
const positionAttribute = oceanGeometry.attributes.position;
const vertexData = [];
for (let i = 0; i < positionAttribute.count; i++) {
    vertexData.push({
        x: positionAttribute.getX(i),
        y: positionAttribute.getY(i),
        z: positionAttribute.getZ(i),
        ang: Math.random() * Math.PI * 2, // Random starting angle
        amp: Math.random() * 1.5 + 0.5,   // Wave height
        speed: Math.random() * 0.02 + 0.01// Wave speed
    });
}

// --- The Ocean Material ---
// MeshStandardMaterial reacts realistically to light
const oceanMaterial = new THREE.MeshStandardMaterial({
    color: 0x051330,       // Deep ocean blue
    metalness: 0.9,        // Highly reflective like water
    roughness: 0.15,       // Slight scatter for realism
    flatShading: false
});

const ocean = new THREE.Mesh(oceanGeometry, oceanMaterial);
scene.add(ocean);

// --- Realistic Lighting ---
// Ambient light for base visibility
const ambientLight = new THREE.AmbientLight(0xffffff, 0.1);
scene.add(ambientLight);

// Strong directional "Moonlight" to catch the water reflections
const moonLight = new THREE.DirectionalLight(0xa5b4fc, 2.5); // Indigo tinted light
moonLight.position.set(50, 100, -50);
moonLight.target = ocean;
scene.add(moonLight);

// A subtle blue point light moving through the water for depth
const depthLight = new THREE.PointLight(0x3b82f6, 3, 200);
depthLight.position.set(0, -10, 0);
scene.add(depthLight);

// --- Smooth Mouse Tracking ---
let targetX = 0;
let targetY = 0;
let currentX = 0;
let currentY = 0;

document.addEventListener('mousemove', (event) => {
    targetX = (event.clientX / window.innerWidth) * 2 - 1;
    targetY = -(event.clientY / window.innerHeight) * 2 + 1;
});

const clock = new THREE.Clock();

function animate() {
    const elapsedTime = clock.getElapsedTime();
    
    // Animate the ocean waves using math (Sine waves)
    for (let i = 0; i < positionAttribute.count; i++) {
        const v = vertexData[i];
        // Combine multiple sine waves for a chaotic, realistic water surface
        const wave1 = Math.sin(v.x * 0.05 + elapsedTime * v.speed + v.ang) * v.amp;
        const wave2 = Math.cos(v.z * 0.05 + elapsedTime * (v.speed*0.8)) * (v.amp*0.5);
        
        positionAttribute.setY(i, wave1 + wave2);
    }
    // Tell Three.js the geometry has updated so light reflects correctly
    positionAttribute.needsUpdate = true;
    oceanGeometry.computeVertexNormals();

    // Smooth camera drift (LERP)
    currentX += (targetX - currentX) * 0.02;
    currentY += (targetY - currentY) * 0.02;
    
    camera.position.x = currentX * 10;
    camera.position.y = 15 + (currentY * 5);
    camera.lookAt(0, 0, 0);

    renderer.render(scene, camera);
    window.requestAnimationFrame(animate);
}
animate();

window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
});

// ==========================================
// 3. FULL STACK API INTEGRATION
// ==========================================

const projectsContainer = document.getElementById('dynamic-projects-container');
if (projectsContainer) {
    fetch('/api/projects')
        .then(response => response.json())
        .then(projects => {
            const loadingText = document.getElementById('loading-text');
            if(loadingText) loadingText.remove();
            
            if(projects.length === 0) return;

            projects.forEach(project => {
                const div = document.createElement('div');
                div.className = 'glass-card p-10 rounded-3xl border border-white/10 hover:border-white/30 transition-all duration-500 mb-8';
                div.innerHTML = `
                    <div class="text-blue-400 text-xs font-bold tracking-widest mb-3 uppercase">${project.role}</div>
                    <h3 class="text-3xl font-bold text-white mb-4">${project.title}</h3>
                    <p class="text-slate-400 font-light leading-relaxed">${project.description}</p>
                `;
                projectsContainer.appendChild(div);
            });
        })
        .catch(err => console.log('DB Connection waiting...'));
}

const contactForm = document.getElementById('contact-form');
const formResponse = document.getElementById('form-response');

if (contactForm) {
    contactForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const data = {
            name: document.getElementById('name').value,
            email: document.getElementById('email').value,
            message: document.getElementById('message').value
        };

        const submitBtn = contactForm.querySelector('button');
        const originalText = submitBtn.innerText;
        submitBtn.innerText = "Sending...";
        submitBtn.disabled = true;

        try {
            const response = await fetch('/api/contact', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data)
            });

            const result = await response.json();
            
            formResponse.classList.remove('hidden');
            if (result.success) {
                formResponse.className = "mt-6 text-center text-sm font-medium text-blue-400";
                formResponse.innerText = "Message sent successfully. I will be in touch.";
                contactForm.reset();
            } else {
                formResponse.className = "mt-6 text-center text-sm font-medium text-red-400";
                formResponse.innerText = "Failed to send message. Please try again.";
            }
        } catch (err) {
            formResponse.classList.remove('hidden');
            formResponse.className = "mt-6 text-center text-sm font-medium text-red-400";
            formResponse.innerText = "Network error. Please try again.";
        } finally {
            submitBtn.innerText = originalText;
            submitBtn.disabled = false;
        }
    });
}