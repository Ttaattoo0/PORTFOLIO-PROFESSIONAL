// ==========================================
// 1. ELEGANT GSAP ENTRANCE ANIMATIONS
// ==========================================
const heroElements = document.querySelectorAll('.hero-element');
if (heroElements.length > 0) {
    gsap.to(heroElements, {
        y: 0,
        opacity: 1,
        duration: 1.2,
        stagger: 0.15,
        ease: "power2.out",
        delay: 0.1
    });
}

// ==========================================
// 2. FULL STACK API INTEGRATION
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
                div.className = 'glass-card p-10 rounded-2xl border border-white/10 hover:border-purple-500/30 transition-all duration-500 mb-8';
                div.innerHTML = `
                    <div class="text-purple-400 text-xs font-bold tracking-widest mb-3 uppercase">${project.role}</div>
                    <h3 class="text-2xl font-semibold text-white mb-4">${project.title}</h3>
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
        submitBtn.innerText = "Processing...";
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
                formResponse.className = "mt-6 text-center text-sm font-medium text-purple-400";
                formResponse.innerText = "Support ticket submitted successfully. I will be in touch.";
                contactForm.reset();
            } else {
                formResponse.className = "mt-6 text-center text-sm font-medium text-red-400";
                formResponse.innerText = "Submission failed. Please verify your connection.";
            }
        } catch (err) {
            formResponse.classList.remove('hidden');
            formResponse.className = "mt-6 text-center text-sm font-medium text-red-400";
            formResponse.innerText = "Network error. Please try again later.";
        } finally {
            submitBtn.innerText = originalText;
            submitBtn.disabled = false;
        }
    });
}