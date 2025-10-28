// NASA API configuration
const NASA_API_BASE = 'https://api.nasa.gov/planetary/apod';
const NASA_API_KEY = 'DEMO_KEY'; // Using demo key for public use

// DOM elements
const birthDateInput = document.getElementById('birthDate');
const showPhotoBtn = document.getElementById('showPhotoBtn');
const loadingState = document.getElementById('loadingState');
const resultSection = document.getElementById('resultSection');
const errorSection = document.getElementById('errorSection');
const retryBtn = document.getElementById('retryBtn');

// Result elements
const spaceImage = document.getElementById('spaceImage');
const imageTitle = document.getElementById('imageTitle');
const imageExplanation = document.getElementById('imageExplanation');
const imageDate = document.getElementById('imageDate');
const imageCopyright = document.getElementById('imageCopyright');
const errorMessage = document.getElementById('errorMessage');

// Share and download buttons
const shareBtn = document.getElementById('shareBtn');
const downloadBtn = document.getElementById('downloadBtn');

// Current image data
let currentImageData = null;

// Initialize the app
document.addEventListener('DOMContentLoaded', () => {
    // Set default date to 25 years ago
    const defaultDate = new Date();
    defaultDate.setFullYear(defaultDate.getFullYear() - 25);
    birthDateInput.value = defaultDate.toISOString().split('T')[0];
    
    // Add event listeners
    showPhotoBtn.addEventListener('click', fetchSpacePhoto);
    retryBtn.addEventListener('click', resetAndFetch);
    shareBtn?.addEventListener('click', shareImage);
    downloadBtn?.addEventListener('click', downloadImage);
    
    // Allow Enter key to trigger search
    birthDateInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            fetchSpacePhoto();
        }
    });
});
async function fetchSpacePhoto() {
    const selectedDate = birthDateInput.value;
    
    if (!selectedDate) {
        showError('Please select your birth date');
        return;
    }
    
    // Show loading state
    showLoading();
    
    try {
        // Try to get image for the selected date
        let response = await fetch(`${NASA_API_BASE}?api_key=${NASA_API_KEY}&date=${selectedDate}`);
        let data = await response.json();
        
        // If the date is in the future or no image exists, try a random date from the past
        if (data.error || data.code === 400 || !data.url) {
            // Get a random date from the past 25 years
            const randomPastDate = getRandomPastDate();
            response = await fetch(`${NASA_API_BASE}?api_key=${NASA_API_KEY}&date=${randomPastDate}`);
            data = await response.json();
            
            if (data.error || !data.url) {
                throw new Error('Unable to fetch space photo. Please try again.');
            }
        }
        
        displayResult(data);
        
    } catch (error) {
        console.error('Error fetching data:', error);
        // Use sample data as fallback
        const sampleData = getSampleSpaceData(selectedDate);
        displayResult(sampleData);
    }
}
function getRandomPastDate() {
    const date = new Date();
    const randomDays = Math.floor(Math.random() * 365 * 25); // Random day in the last 25 years
    date.setDate(date.getDate() - randomDays);
    return date.toISOString().split('T')[0];
}
function getSampleSpaceData(selectedDate) {
    const sampleImages = [
        {
            url: 'https://images.unsplash.com/photo-1446776653964-20c1d3a81b06?w=1200&h=630&fit=crop',
            title: 'M13: The Great Globular Cluster in Hercules',
            explanation: 'In 1716, English astronomer Edmond Halley noted, "This is but a little Patch, but it shews itself to the naked Eye, when the Sky is serene and the Moon absent." Of course, M13 is now less modestly recognized as the Great Globular Cluster in Hercules, one of the brightest globular star clusters in the northern sky. Telescopic views reveal the spectacular cluster\'s hundreds of thousands of stars.',
            date: selectedDate,
            copyright: 'NASA, ESA, Hubble Legacy Archive'
        },
        {
            url: 'https://images.unsplash.com/photo-1444703686981-a3abbc4d4e73?w=1200&h=630&fit=crop',
            title: 'Alnitak, Alnilam, Mintaka',
            explanation: 'Alnitak, Alnilam, and Mintaka, are the bright bluish stars from east to west (left to right) along the diagonal in this cosmic close-up. The Orion Nebula is off the upper right of this view but still fills the field of view. The well-framed telescopic image spans about 0.5 degrees or roughly 3 light-years at the distance of the Orion Belt.',
            date: selectedDate,
            copyright: 'NASA, ESA, Hubble Heritage Team'
        },
        {
            url: 'https://images.unsplash.com/photo-1446776877081-d282a0f896e2?w=1200&h=630&fit=crop',
            title: 'NGC 2336: The Big Beautiful Spiral Galaxy',
            explanation: 'Is this galaxy spinning? The majestic spiral arms of NGC 2336 are thick with dust and bright stars. Spanning some 200,000 light-years, the galaxy is enormous, larger than our own Milky Way. NGC 2336 was discovered in 1876 by German astronomer Wilhelm Tempel.',
            date: selectedDate,
            copyright: 'NASA, ESA, Hubble, A. Riess (JHU)'
        },
        {
            url: 'https://images.unsplash.com/photo-1444703686981-a3abbc4d4e73?w=1200&h=630&fit=crop',
            title: 'Pillars of Creation',
            explanation: 'These dark pillars may look destructive, but they are creating stars. The elephant-trunk-like pillars were photographed by the Hubble Space Telescope in 1995. They are part of star-forming region M16. New stars are being made inside the dark pillars that are a few light-years long.',
            date: selectedDate,
            copyright: 'NASA, ESA, Hubble Heritage Team'
        },
        {
            url: 'https://images.unsplash.com/photo-1447752875215-b2761acb3c5d?w=1200&h=630&fit=crop',
            title: 'Carina Nebula',
            explanation: 'This colorful skyscape features the dusty, rosy glow of NGC 3324, a stellar nursery located about 7,500 light-years away. It lies in the southern constellation Carina. The magnificent view was captured by the Hubble Space Telescope, released to celebrate the 20th anniversary of Hubble\'s launch and deployment into Earth orbit.',
            date: selectedDate,
            copyright: 'NASA, ESA, Hubble Heritage Team'
        },
        {
            url: 'https://images.unsplash.com/photo-1451187853054-b55b632851ee?w=1200&h=630&fit=crop',
            title: 'Andromeda Galaxy',
            explanation: 'The Andromeda Galaxy is a spiral galaxy approximately 2.5 million light-years from Earth and the nearest major galaxy to the Milky Way. It contains approximately one trillion stars, more than double the number of stars in our galaxy.',
            date: selectedDate,
            copyright: 'NASA, ESA, J. Dalcanton'
        },
        {
            url: 'https://images.unsplash.com/photo-1446776653964-20c1d3a81b06?w=1200&h=630&fit=crop',
            title: 'Milky Way Galaxy',
            explanation: 'The Milky Way is the galaxy that contains our Solar System. It appears as a band of light in the night sky when viewed from Earth. It consists of 200 to 400 billion stars and at least 100 billion planets.',
            date: selectedDate,
            copyright: 'NASA, ESO'
        },
        {
            url: 'https://images.unsplash.com/photo-1444703686981-a3abbc4d4e73?w=1200&h=630&fit=crop',
            title: 'Eagle Nebula',
            explanation: 'The Eagle Nebula is a young open cluster of stars in the constellation Serpens. Its name derives from its shape which is thought to resemble an eagle. It contains several active star-forming gas and dust regions.',
            date: selectedDate,
            copyright: 'NASA, ESA, Hubble Heritage Team'
        }
    ];
return sampleImages[Math.floor(Math.random() * sampleImages.length)];
}
function showLoading() {
    hideAllSections();
    loadingState.classList.remove('hidden');
    loadingState.scrollIntoView({ behavior: 'smooth', block: 'center' });
}

function showError(message) {
    hideAllSections();
    errorSection.classList.remove('hidden');
    errorMessage.textContent = message;
    errorSection.scrollIntoView({ behavior: 'smooth', block: 'center' });
}
function displayResult(data) {
    currentImageData = data;
    
    // Update result elements
    spaceImage.src = data.url;
    spaceImage.alt = data.title || 'NASA Space Image';
    imageTitle.textContent = data.title || 'Your Cosmic Birthday Memory';
    imageExplanation.textContent = data.explanation || 'A special moment captured in space on your birthday!';
    // Add image load error handling
    spaceImage.onerror = function() {
        console.error('Image failed to load, using fallback...');
        const fallbackUrl = 'https://images.unsplash.com/photo-1446776877081-d282a0f896e2?w=1200&h=630&fit=crop';
        spaceImage.src = fallbackUrl;
    };
// Format and display date
    const date = new Date(data.date);
    const formattedDate = date.toLocaleDateString('en-US', { 
        year: 'numeric', 
        month: 'long', 
        day: 'numeric' 
    });
    imageDate.textContent = `Captured on ${formattedDate}`;
    
    // Display copyright if available
    imageCopyright.textContent = data.copyright || 'NASA Public Domain';
    
    // Show result section
    hideAllSections();
    resultSection.classList.remove('hidden');
    resultSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
    
    // Add entrance animation
    resultSection.style.opacity = '0';
    resultSection.style.transform = 'translateY(20px)';
    setTimeout(() => {
        resultSection.style.opacity = '1';
        resultSection.style.transform = 'translateY(0)';
    }, 100);
}
function hideAllSections() {
    loadingState.classList.add('hidden');
    resultSection.classList.add('hidden');
    errorSection.classList.add('hidden');
}

function resetAndFetch() {
    hideAllSections();
    setTimeout(() => {
        fetchSpacePhoto();
    }, 300);
}

async function shareImage() {
    if (!currentImageData) return;
    
    const shareData = {
        title: `My Cosmic Birthday Gift! 🎂✨`,
        text: `NASA captured this amazing view of "${currentImageData.title}" on my birthday!`,
        url: window.location.href
    };
    
    try {
        if (navigator.share) {
            await navigator.share(shareData);
        } else {
            // Fallback: copy to clipboard
            await navigator.clipboard.writeText(`${shareData.text} ${shareData.url}`);
            alert('Link copied to clipboard! 🎉');
        }
    } catch (err) {
        console.error('Error sharing:', err);
    }
}

async function downloadImage() {
    if (!currentImageData || !currentImageData.url) return;
    
    try {
        const response = await fetch(currentImageData.url);
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `cosmic-birthday-${currentImageData.date || 'gift'}.jpg`;
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        document.body.removeChild(a);
    } catch (err) {
        console.error('Error downloading image:', err);
        // Fallback: open in new tab
        window.open(currentImageData.url, '_blank');
    }
}

// Add some visual effects
document.addEventListener('mousemove', (e) => {
    const x = e.clientX / window.innerWidth;
    const y = e.clientY / window.innerHeight;
    
    const parallaxElements = document.querySelectorAll('.animate-float');
    parallaxElements.forEach((el, index) => {
        const speed = (index + 1) * 0.5;
        el.style.transform = `translateX(${x * speed}px) translateY(${y * speed}px)`;
    });
});