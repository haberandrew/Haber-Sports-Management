import { createClient } from 'https://esm.sh/@sanity/client@6.15.20';
import imageUrlBuilder from 'https://esm.sh/@sanity/image-url@1.0.2';


// 1. Client Configuration
const client = createClient({
    projectId: '8wgk1l65',
    dataset: 'production',
    useCdn: true, 
    apiVersion: '2024-06-01',
});

// 2. Image URL Builder
const builder = imageUrlBuilder(client);
function urlFor(source) {
    return builder.image(source);
}

// 3. Data Fetching Functions
async function fetchTeams() {
    return await client.fetch(`*[_type == "team"]{
        name,
        logo
    }`);
}

async function fetchPlayers() {
    return await client.fetch(`*[_type == "player"]{
        name,
        position,
        image,
        "teamName": team->name,
        "teamLogo": team->logo
    }`);
}


// 4. UI Loading Functions
async function loadTeams() {
    const teamsGrid = document.getElementById('teams-grid');
    const errorMsg = document.getElementById('error-msg-teams');
    
    if (!teamsGrid) return;

    try {
        const teams = await fetchTeams();
        teamsGrid.innerHTML = '';
        errorMsg.classList.add('hidden');

        teams.forEach(team => {
            const teamCard = document.createElement('div');
            teamCard.className = 'bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-shadow duration-300 flex flex-col w-80 h-80';
           
            const logoUrl = team.logo ? urlFor(team.logo).width(250).height(250).url() : 'images/placeholder-logo.png';
            
            teamCard.innerHTML = `
            <div class="h-2 bg-brandblue from-brandblue to-transparent rounded-t-lg"></div>
            <div class="flex flex-col items-center justify-center flex-1 p-4 gap-4">
                <img src="${logoUrl}" alt="${team.name} Logo" class="w-48 h-48 object-cover rounded-full">
                <h4 class="text-4xl font-bold text-secondary text-center">${team.name}</h4>
            </div>
            `;
            teamsGrid.appendChild(teamCard);
        });
    } catch (error) {
        console.error('Error fetching teams:', error);
        errorMsg.classList.remove('hidden');
    }
}

async function loadPlayers() {
    const playersCarousel = document.getElementById('players-carousel-inner');
    const playersCarousel2 = document.getElementById('players-carousel-inner-2');
    const errorMsg = document.getElementById('error-msg-players');

    if (!playersCarousel) return;

    try {
        const players = await fetchPlayers();
        playersCarousel.innerHTML = '';
        playersCarousel2.innerHTML = '';

        errorMsg.classList.add('hidden');

        players.forEach(player => {
            const playerCard = document.createElement('div');
            playerCard.className = 'bg-white p-6 rounded-lg shadow-md flex flex-col items-center gap-4 min-w-[250px]';
            
            const playerImgUrl = player.image ? urlFor(player.image).width(400).height(400).url() : 'images/placeholder-player.png';

            playerCard.innerHTML = `
                <img src="${playerImgUrl}" alt="${player.name}" class="w-32 h-32 object-cover rounded-full border-2 border-brandblue">
                <div class="text-center">
                    <h4 class="text-xl font-bold text-secondary">${player.name}</h4>
                    <p class="text-lg text-primary font-medium">${player.position}</p>
                    <p class="text-md text-gray-500">${player.teamName || 'Free Agent'}</p>
                </div>
            `;
            
            playersCarousel.appendChild(playerCard);
            playersCarousel2.appendChild(playerCard.cloneNode(true)); 
        });
    } catch (error) {
        console.error('Error fetching players:', error);
        errorMsg.classList.remove('hidden');
    }
}

// 5. Utility & Event Handlers
function toggleMenu() {
    const mobileMenu = document.getElementById('mobile-menu');
    const mobileMenuBtn = document.getElementById('mobile-menu-btn');
    mobileMenu.classList.toggle('-translate-x-full');
    mobileMenuBtn.classList.toggle('open');
}

function initNavigation() {
    const mobileMenuBtn = document.getElementById('mobile-menu-btn');
    const menuBackdrop = document.getElementById('menu-backdrop');

    mobileMenuBtn?.addEventListener('click', toggleMenu);
    menuBackdrop?.addEventListener('click', toggleMenu);

    document.querySelectorAll('#mobile-menu a').forEach(link => {
        link.addEventListener('click', toggleMenu);
    });

    window.addEventListener('scroll', function() {
        const nav = document.querySelector('.top');
        if (window.scrollY > 500) {
            nav.classList.add('scrolled');
        } else {
            nav.classList.remove('scrolled');
        }
    });
}

function initContactForm() {
    const contactForm = document.getElementById('contact-form');
    const successMsg = document.getElementById('form-success');
    const submitBtn = document.getElementById('submit-btn');

    if (!contactForm) return;

    contactForm.addEventListener('submit', (e) => {
        e.preventDefault();

        const formData = new FormData(contactForm);
        
        submitBtn.disabled = true;
        submitBtn.innerText = 'Sending...';

        fetch("/", {
            method: "POST",
            headers: { "Content-Type": "application/x-www-form-urlencoded" },
            body: new URLSearchParams(formData).toString(),
        })
        .then(() => {
            successMsg.classList.remove('hidden');
            contactForm.reset();
            submitBtn.disabled = false;
            submitBtn.innerText = 'Send Message';
            setTimeout(() => successMsg.classList.add('hidden'), 5000);
        })
        .catch((error) => {
            alert('Form submission failed. Please try again.');
            submitBtn.disabled = false;
            submitBtn.innerText = 'Send Message';
        });
    });
}

// 6. Initialization
async function init() {
    await Promise.all([loadTeams(), loadPlayers()]);
    initContactForm();
}

// Start app
initNavigation();
init();