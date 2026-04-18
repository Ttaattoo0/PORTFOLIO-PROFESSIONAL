// ==========================================
// 1. GSAP "HEAVENLY" ENTRANCE ANIMATION (Home Page Only)
// ==========================================
const heroName = document.getElementById('heavenly-name');
const heroSubtitle = document.getElementById('hero-subtitle');

if (heroName) {
    // Drop the name from above
    gsap.fromTo(heroName, 
        { y: -800, opacity: 0, scale: 0.8 }, 
        { y: 0, opacity: 1, scale: 1, duration: 2.5, ease: "power4.out", delay: 0.2 }
    );

    // Fade the subtitle softly afterward
    gsap.fromTo(heroSubtitle,
        { y: 50, opacity: 0 },
        { y: 0, opacity: 1, duration: 1.5, ease: "power2.out", delay: 1.5 }
    );
}

// ==========================================
// 2. THE PREMIUM 3D EXPERIENCE (Pinterest-Style Abstract)
// ==========================================
const canvas = document.getElementById('ethereal-canvas');
const scene = new THREE.Scene();

// Deep cinematic fog to blend the horizon
scene.fog = new THREE.FogExp2(0x050505, 0.02);

const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
camera.position.set(0, 3, 15);

const renderer = new THREE.WebGLRenderer({ canvas: canvas, alpha: true, antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

// --- A. Endless Moving Cyber Grid Floor ---
const gridGeometry = new THREE.PlaneGeometry(100, 100, 40, 40);
const gridMaterial = new THREE.MeshBasicMaterial({
    color: 0x1e3a8a, // Tailwind Blue-900
    wireframe: true,
    transparent: true,
    opacity: 0.15
});
const gridFloor = new THREE.Mesh(gridGeometry, gridMaterial);
gridFloor.rotation.x = -Math.PI / 2;
gridFloor.position.y = -5;
scene.add(gridFloor);

// --- B. Massive Abstract Centerpiece (Torus Knot) ---
const shapeGeometry = new THREE.TorusKnotGeometry(4, 1.2, 150, 20);
const shapeMaterial = new THREE.MeshStandardMaterial({
    color: 0x0f172a,
    emissive: 0x3b82f6,
    emissiveIntensity: 0.3,
    wireframe: true,
    roughness: 0.1,
    metalness: 0.8
});
const abstractShape = new THREE.Mesh(shapeGeometry, shapeMaterial);
abstractShape.position.set(0, 4, -10);
scene.add(abstractShape);

// --- C. Floating "Glass" Orbs ---
const orbs = [];
const orbGeometry = new THREE.SphereGeometry(0.4, 32, 32);
const orbMaterial = new THREE.MeshPhysicalMaterial({
    color: 0x60a5fa,
    transmission: 0.9, // Gives it that modern glass look
    opacity: 1,
    metalness: 0.2,
    roughness: 0.1,
    ior: 1.5
});

for(let i = 0; i < 40; i++) {
    const orb = new THREE.Mesh(orbGeometry, orbMaterial);
    // Scatter them randomly around the scene
    orb.position.set(
        (Math.random() - 0.5) * 50,
        (Math.random() - 0.5) * 20 + 5,
        (Math.random() - 0.5) * 30 - 5
    );
    // Give them random floating speeds
    orb.userData = {
        speed: Math.random() * 0.02 + 0.005,
        offset: Math.random() * Math.PI * 2
    };
    scene.add(orb);
    orbs.push(orb);
}

// --- D. Studio Lighting ---
const ambientLight = new THREE.AmbientLight(0xffffff, 0.4);
scene.add(ambientLight);

const pointLight = new THREE.PointLight(0x3b82f6, 5, 50);
pointLight.position.set(0, 10, 5);
scene.add(pointLight);

// --- E. Mouse Tracking for Cinematic Camera Drift ---
let mouseX = 0, mouseY = 0;
document.addEventListener('mousemove', (event) => {
    mouseX = (event.clientX / window.innerWidth) * 2 - 1;
    mouseY = -(event.clientY / window.innerHeight) * 2 + 1;
});

// --- F. Animation Engine ---
const clock = new THREE.Clock();

function animate() {
    const elapsedTime = clock.getElapsedTime();
    
    // 1. Move the floor to simulate flying forward
    gridFloor.position.z = (elapsedTime * 2) % 2.5;
    
    // 2. Rotate the central abstract centerpiece
    abstractShape.rotation.y = elapsedTime * 0.2;
    abstractShape.rotation.x = elapsedTime * 0.1;
    
    // 3. Make the glass orbs float like gravity-less liquid
    orbs.forEach((orb) => {
        orb.position.y += Math.sin(elapsedTime * 2 + orb.userData.offset) * orb.userData.speed;
        orb.rotation.x += 0.01;
        orb.rotation.y += 0.01;
    });
    
    // 4. Smooth camera drift based on mouse
    camera.position.x += (mouseX * 3 - camera.position.x) * 0.05;
    camera.position.y += (mouseY * 2 + 3 - camera.position.y) * 0.05;
    camera.lookAt(0, 3, -10);

    renderer.render(scene, camera);
    window.requestAnimationFrame(animate);
}
animate();

// Handle browser resizing smoothly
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
                div.className = 'glass-panel p-10 rounded-2xl border border-white/10 hover:border-white/40 transition-all duration-500 mb-8';
                div.innerHTML = `
                    <div class="text-blue-400 text-sm font-bold tracking-widest mb-2 uppercase">${project.role}</div>
                    <h3 class="text-3xl font-bold mb-4">${project.title}</h3>
                    <p class="text-gray-300 text-lg leading-relaxed">${project.description}</p>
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
        submitBtn.innerText = "Transmitting...";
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
                formResponse.className = "mt-4 text-center text-green-400 font-bold";
                formResponse.innerText = "Transmission successful. Database updated.";
                contactForm.reset();
            } else {
                formResponse.className = "mt-4 text-center text-red-400 font-bold";
                formResponse.innerText = "Transmission failed.";
            }
        } catch (err) {
            formResponse.classList.remove('hidden');
            formResponse.className = "mt-4 text-center text-red-400 font-bold";
            formResponse.innerText = "Critical network error.";
        } finally {
            submitBtn.innerText = "Send Transmission";
            submitBtn.disabled = false;
        }
    });
}