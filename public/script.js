// ==========================================
// 1. 3D SYNTHWAVE MOUNTAIN LANDSCAPE
// ==========================================
const canvas = document.getElementById('scifi-canvas');
const scene = new THREE.Scene();

// Neon pink fog for horizon blending
scene.fog = new THREE.FogExp2(0x050114, 0.025);

const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
camera.position.set(0, 5, 20);

const renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

// -- Generate Terrain --
const planeGeometry = new THREE.PlaneGeometry(200, 100, 60, 30);
// Displace vertices to make mountains
const vertices = planeGeometry.attributes.position.array;
for (let i = 0; i < vertices.length; i += 3) {
    // Only raise the edges, keep the center flat for the "road"
    const x = vertices[i];
    if(Math.abs(x) > 10) {
        vertices[i + 2] = Math.random() * 8 + (Math.abs(x) * 0.2); // Height (z in plane geometry)
    } else {
        vertices[i + 2] = Math.random() * 0.5; // Flat road
    }
}
planeGeometry.computeVertexNormals();

const planeMaterial = new THREE.MeshBasicMaterial({
    color: 0x06b6d4, // Cyan wireframe
    wireframe: true,
    transparent: true,
    opacity: 0.3
});

const terrain = new THREE.Mesh(planeGeometry, planeMaterial);
terrain.rotation.x = -Math.PI / 2;
terrain.position.y = -5;
scene.add(terrain);

// -- Glowing Synthwave Sun --
const sunGeometry = new THREE.CircleGeometry(40, 64);
const sunMaterial = new THREE.MeshBasicMaterial({ 
    color: 0xf472b6, // Pink sun
    transparent: true,
    opacity: 0.9,
    fog: false
});
const sun = new THREE.Mesh(sunGeometry, sunMaterial);
sun.position.set(0, 15, -80);
scene.add(sun);

// Mouse interaction tracking
let mouseX = 0, mouseY = 0;
document.addEventListener('mousemove', (event) => {
    mouseX = (event.clientX / window.innerWidth) * 2 - 1;
    mouseY = -(event.clientY / window.innerHeight) * 2 + 1;
});

const clock = new THREE.Clock();

function animate() {
    const elapsedTime = clock.getElapsedTime();
    
    // Simulate flying forward by moving terrain towards camera
    // Resetting when it moves too far
    terrain.position.z = (elapsedTime * 15) % 10;
    
    // Cinematic camera sway based on mouse
    camera.position.x += (mouseX * 5 - camera.position.x) * 0.05;
    camera.position.y += (mouseY * 2 + 5 - camera.position.y) * 0.05;
    camera.lookAt(0, 5, -80);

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
// 2. BACKEND API INTEGRATION (Projects & Contact)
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
                div.className = 'cyber-card-project bg-black/70 backdrop-blur-md p-8 border-t-2 border-pink-500 relative group';
                div.innerHTML = `
                    <div class="absolute top-0 right-0 bg-pink-500 text-black font-bold px-3 py-1 text-sm font-orbitron">IMPORTED</div>
                    <h3 class="text-3xl font-orbitron font-bold mb-2 text-white mt-4">${project.title}</h3>
                    <p class="text-pink-400 text-sm tracking-widest mb-4 uppercase">${project.role}</p>
                    <p class="text-gray-300 text-lg leading-relaxed font-share-tech">${project.description}</p>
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
        submitBtn.innerText = "TRANSMITTING...";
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
                formResponse.className = "mt-4 text-center text-cyan-400 font-orbitron font-bold uppercase tracking-widest";
                formResponse.innerText = "[ SUCCESS: PAYLOAD DELIVERED ]";
                contactForm.reset();
            } else {
                formResponse.className = "mt-4 text-center text-red-500 font-orbitron font-bold uppercase tracking-widest";
                formResponse.innerText = "[ ERROR: TRANSMISSION FAILED ]";
            }
        } catch (err) {
            formResponse.classList.remove('hidden');
            formResponse.className = "mt-4 text-center text-red-500 font-orbitron font-bold uppercase tracking-widest";
            formResponse.innerText = "[ CRITICAL NETWORK FAILURE ]";
        } finally {
            submitBtn.innerText = "TRANSMIT DATA";
            submitBtn.disabled = false;
        }
    });
}