// Global Variables
let soundEnabled = true;
let playerRewards = {};
let allComments = [];
let currentPlayerName = '';

// Sound Effects
const soundEffects = {
    reward: new Audio('data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAAB9AAACABAAZGF0YQoGAACBhYqFbF1fdJivrJBhNjVgodDbq2EcBj=='),
    pop: new Audio('data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAAB9AAACABAAZGF0YQoGAACBhYqFbF1fdJivrJBhNjVgodDbq2EcBg=='),
    success: new Audio('data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAAB9AAACABAAZGF0YQoGAACBhYqFbF1fdJivrJBhNjVgodDbq2EcBg=='),
    celebrate: new Audio('data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAAB9AAACABAAZGF0YQoGAACBhYqFbF1fdJivrJBhNjVgodDbq2EcBg==')
};

// Utility Functions
function playSound(soundName) {
    if (soundEnabled && soundEffects[soundName]) {
        soundEffects[soundName].currentTime = 0;
        soundEffects[soundName].play().catch(e => console.log('Sound play error:', e));
    }
}

function generateUniqueId() {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

function formatDate(timestamp) {
    if (!timestamp) return 'Just now';
    const date = new Date(timestamp);
    const now = new Date();
    const diff = now - date;
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);

    if (minutes < 1) return 'Just now';
    if (minutes < 60) return `${minutes}m ago`;
    if (hours < 24) return `${hours}h ago`;
    if (days < 7) return `${days}d ago`;
    
    return date.toLocaleDateString();
}

// Countdown Timer
function initCountdown() {
    // Only run if countdown elements exist on the page
    if (!document.getElementById('days')) return;

    function updateCountdown() {
        const now = new Date().getTime();
        const nextYear = new Date(new Date().getFullYear() + 1, 0, 1).getTime();
        const distance = nextYear - now;

        const days = Math.floor(distance / (1000 * 60 * 60 * 24));
        const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
        const seconds = Math.floor((distance % (1000 * 60)) / 1000);

        const dEl = document.getElementById('days');
        const hEl = document.getElementById('hours');
        const mEl = document.getElementById('minutes');
        const sEl = document.getElementById('seconds');
        if (dEl) dEl.textContent = String(days).padStart(2, '0');
        if (hEl) hEl.textContent = String(hours).padStart(2, '0');
        if (mEl) mEl.textContent = String(minutes).padStart(2, '0');
        if (sEl) sEl.textContent = String(seconds).padStart(2, '0');

        if (distance < 0) {
            clearInterval(countdownInterval);
            if (dEl) dEl.textContent = '00';
            if (hEl) hEl.textContent = '00';
            if (mEl) mEl.textContent = '00';
            if (sEl) sEl.textContent = '00';
        }
    }

    updateCountdown();
    const countdownInterval = setInterval(updateCountdown, 1000);
}

// Confetti Animation
function createConfetti() {
    const container = document.querySelector('.confetti-container');
    const confettiPieces = 50;

    for (let i = 0; i < confettiPieces; i++) {
        setTimeout(() => {
            const confetti = document.createElement('div');
            confetti.className = 'particle';
            confetti.style.left = Math.random() * 100 + '%';
            confetti.style.top = '-10px';
            confetti.style.width = '10px';
            confetti.style.height = '10px';
            
            const colors = [
                'var(--primary-color)',
                'var(--secondary-color)',
                'var(--accent-color)',
                '#00d084',
                '#ff4757'
            ];
            
            confetti.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
            confetti.style.borderRadius = Math.random() > 0.5 ? '50%' : '0%';
            confetti.style.opacity = Math.random() * 0.8 + 0.2;
            
            container.appendChild(confetti);
            
            setTimeout(() => confetti.remove(), 3000);
        }, i * 30);
    }
}

// Gifts Section
function initGifts() {
    const giftCards = document.querySelectorAll('.gift-card');
    if (!giftCards || giftCards.length === 0) return;

    giftCards.forEach(card => {
        card.addEventListener('click', function() {
            const reward = parseInt(this.getAttribute('data-reward'));
            
            playSound('reward');
            
            this.classList.add('revealed');
            
            showRewardDisplay(reward);
            
            createConfetti();
            
            // Get player name or use default
            const playerName = currentPlayerName || 'Guest Player ' + Math.floor(Math.random() * 10000);
            
            // Save to Firebase
            savePlayerReward(playerName, reward);
            
            // Disable this card
            this.style.pointerEvents = 'none';
            this.style.opacity = '0.5';
        });
    });
}

function showRewardDisplay(amount) {
    const rewardDisplay = document.getElementById('rewardDisplay');
    const rewardAmount = document.getElementById('rewardAmount');
    if (!rewardDisplay || !rewardAmount) return;

    rewardAmount.textContent = amount;
    rewardDisplay.style.display = 'block';

    const claimBtn = document.getElementById('claimBtn');
    if (claimBtn) {
        claimBtn.onclick = function() {
            playSound('success');
            rewardDisplay.style.display = 'none';
            updatePlayerStats(currentPlayerName || 'Guest', amount);
        };
    }
}

// Player Management & Firebase
function savePlayerReward(playerName, reward) {
    if (!playerName || playerName.trim() === '') {
        playerName = 'Anonymous ' + generateUniqueId().substr(0, 8);
    }

    const playerId = generateUniqueId();
    try {
        if (typeof playersRef === 'undefined' || !playersRef) throw new Error('playersRef missing');
        playersRef.child(playerId).set({
            name: playerName,
            reward: reward,
            timestamp: new Date().getTime(),
            totalGifts: 1
        }).catch(error => {
            console.error('Error saving player reward:', error);
            let localPlayers = JSON.parse(localStorage.getItem('players') || '{}');
            localPlayers[playerId] = {
                name: playerName,
                reward: reward,
                timestamp: new Date().getTime(),
                totalGifts: 1
            };
            localStorage.setItem('players', JSON.stringify(localPlayers));
        });
    } catch (e) {
        console.warn('Firebase not available, saving player locally', e);
        let localPlayers = JSON.parse(localStorage.getItem('players') || '{}');
        localPlayers[playerId] = {
            name: playerName,
            reward: reward,
            timestamp: new Date().getTime(),
            totalGifts: 1
        };
        localStorage.setItem('players', JSON.stringify(localPlayers));
    }
}

function updatePlayerStats(playerName, reward) {
    if (!playerRewards[playerName]) {
        playerRewards[playerName] = { total: 0, gifts: 0 };
    }
    playerRewards[playerName].total += reward;
    playerRewards[playerName].gifts += 1;
}

// Leaderboard
function initLeaderboard() {
    loadLeaderboard();
    try {
        if (typeof playersRef !== 'undefined' && playersRef) {
            playersRef.limitToLast(100).on('value', (snapshot) => {
                loadLeaderboard();
            }, (error) => {
                console.error('Leaderboard error:', error);
                loadLeaderboardFromLocalStorage();
            });
        }
    } catch (e) {
        console.warn('Leaderboard listener not initialized (no Firebase)', e);
        loadLeaderboardFromLocalStorage();
    }
}

function loadLeaderboard() {
    try {
        if (typeof playersRef === 'undefined' || !playersRef) throw new Error('playersRef missing');
        playersRef.orderByChild('reward').limitToLast(10).once('value', (snapshot) => {
            const data = snapshot.val();
            displayLeaderboard(data);
        }).catch(() => {
            loadLeaderboardFromLocalStorage();
        });
    } catch (e) {
        loadLeaderboardFromLocalStorage();
    }
}

function loadLeaderboardFromLocalStorage() {
    const localPlayers = JSON.parse(localStorage.getItem('players') || '{}');
    displayLeaderboard(localPlayers);
}

function displayLeaderboard(data) {
    const tbody = document.getElementById('leaderboardBody');
    if (!tbody) return; // page doesn't include leaderboard
    
    if (!data || Object.keys(data).length === 0) {
        tbody.innerHTML = '<tr class="loading"><td colspan="4">No players yet. Be the first to play!</td></tr>';
        return;
    }

    const players = Object.values(data)
        .sort((a, b) => b.reward - a.reward)
        .slice(0, 10);

    tbody.innerHTML = players.map((player, index) => `
        <tr>
            <td>
                <span class="rank-badge">
                    ${index === 0 ? '🥇' : index === 1 ? '🥈' : index === 2 ? '🥉' : index + 1}
                </span>
            </td>
            <td>${player.name}</td>
            <td><strong>${player.reward}</strong></td>
            <td>${player.totalGifts || 1}</td>
        </tr>
    `).join('');
}

// Comments Section
function initComments() {
    const submitBtn = document.getElementById('submitCommentBtn');
    const playerNameInput = document.getElementById('playerName');
    const commentTextInput = document.getElementById('commentText');

    if (submitBtn && commentTextInput) {
        submitBtn.addEventListener('click', submitComment);

        // Allow Enter to submit
        commentTextInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter' && e.ctrlKey) {
                submitComment();
            }
        });
    }

    // Load comments if comments list exists
    const commentsListEl = document.getElementById('commentsList');
    if (commentsListEl) {
        loadComments();

        // Listen for new comments if Firebase available
        try {
            if (typeof commentsRef !== 'undefined' && commentsRef) {
                commentsRef.limitToLast(50).on('child_added', (snapshot) => {
                    loadComments();
                }, (error) => {
                    console.error('Comments error:', error);
                    loadCommentsFromLocalStorage();
                });
            }
        } catch (e) {
            console.warn('Comments listener not initialized (no Firebase)', e);
            loadCommentsFromLocalStorage();
        }
    }
}

function submitComment() {
    const playerName = document.getElementById('playerName').value.trim();
    const commentText = document.getElementById('commentText').value.trim();

    if (!playerName || !commentText) {
        alert('Please fill in both name and message!');
        return;
    }

    if (commentText.length < 2) {
        alert('Message must be at least 2 characters!');
        return;
    }

    currentPlayerName = playerName;

    const comment = {
        id: generateUniqueId(),
        name: playerName,
        text: commentText,
        timestamp: new Date().getTime()
    };

    commentsRef.child(comment.id).set(comment).catch((error) => {
        console.error('Error saving comment:', error);
        // Fallback to localStorage
        let localComments = JSON.parse(localStorage.getItem('comments') || '[]');
        localComments.push(comment);
        localStorage.setItem('comments', JSON.stringify(localComments));
        displayComments([comment]);
    });

    // Clear inputs
    document.getElementById('playerName').value = '';
    document.getElementById('commentText').value = '';

    playSound('pop');
}

function loadComments() {
    try {
        if (typeof commentsRef === 'undefined' || !commentsRef) throw new Error('commentsRef missing');
        commentsRef.limitToLast(50).once('value', (snapshot) => {
            const data = snapshot.val();
            if (data) {
                const comments = Object.values(data).reverse();
                displayComments(comments);
            } else {
                displayComments([]);
            }
        }).catch(() => {
            loadCommentsFromLocalStorage();
        });
    } catch (e) {
        loadCommentsFromLocalStorage();
    }
}

function loadCommentsFromLocalStorage() {
    const localComments = JSON.parse(localStorage.getItem('comments') || '[]');
    displayComments(localComments.reverse());
}

function displayComments(comments) {
    const commentsList = document.getElementById('commentsList');
    if (!commentsList) return; // page doesn't include comments

    if (!comments || comments.length === 0) {
        commentsList.innerHTML = '<div class="loading">No messages yet. Be the first to share!</div>';
        return;
    }

    commentsList.innerHTML = comments.slice(0, 50).map(comment => `
        <div class="comment-item">
            <div class="comment-header">
                <span class="comment-name"><i class="fas fa-user-circle"></i> ${escapeHtml(comment.name)}</span>
                <span class="comment-time">${formatDate(comment.timestamp)}</span>
            </div>
            <div class="comment-text">${escapeHtml(comment.text)}</div>
        </div>
    `).join('');
}

function escapeHtml(text) {
    const map = {
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#039;'
    };
    return text.replace(/[&<>"']/g, m => map[m]);
}

// Sound Toggle
function initSoundControl() {
    const soundBtn = document.getElementById('soundToggle');
    if (!soundBtn) return;
    
    soundBtn.addEventListener('click', () => {
        soundEnabled = !soundEnabled;
        
        if (soundEnabled) {
            soundBtn.classList.remove('muted');
            soundBtn.innerHTML = '<i class="fas fa-volume-up"></i>';
            playSound('pop');
        } else {
            soundBtn.classList.add('muted');
            soundBtn.innerHTML = '<i class="fas fa-volume-mute"></i>';
        }
    });
}

// Celebration Modal
function initCelebrationModal() {
    const celebrateBtn = document.getElementById('celebrateBtn');
    const modal = document.getElementById('celebrationModal');
    const closeModalBtn = document.getElementById('closeModalBtn');
    const modalCloseBtn = document.querySelector('.modal-close');
    if (!celebrateBtn || !modal) return;

    celebrateBtn.addEventListener('click', () => {
        modal.classList.add('active');
        createConfetti();
        playSound('celebrate');
    });

    if (closeModalBtn) {
        closeModalBtn.addEventListener('click', () => {
            modal.classList.remove('active');
        });
    }

    if (modalCloseBtn) {
        modalCloseBtn.addEventListener('click', () => {
            modal.classList.remove('active');
        });
    }

    modal.addEventListener('click', (e) => {
        if (e.target === modal) {
            modal.classList.remove('active');
        }
    });
}

// Navigation
function initNavigation() {
    const navLinks = document.querySelectorAll('[data-nav]');
    const hamburger = document.querySelector('.hamburger');
    const navMenu = document.querySelector('.nav-menu');
    if (hamburger && navMenu) {
        hamburger.addEventListener('click', () => {
            navMenu.classList.toggle('active');
        });
    }

    if (navLinks && navLinks.length) {
        navLinks.forEach(link => {
            link.addEventListener('click', (e) => {
                // Remove active class from all links
                navLinks.forEach(l => l.classList.remove('active'));
                
                // Add active class to clicked link
                link.classList.add('active');
                
                // Close mobile menu if present
                if (navMenu) navMenu.classList.remove('active');
            });
        });

        // Update active nav on scroll
        window.addEventListener('scroll', () => {
            const sections = document.querySelectorAll('section');
            const scrollPosition = window.scrollY + 100;

            sections.forEach(section => {
                const sectionTop = section.offsetTop;
                const sectionHeight = section.clientHeight;

                if (scrollPosition >= sectionTop && scrollPosition < sectionTop + sectionHeight) {
                    const sectionId = section.getAttribute('id');
                    navLinks.forEach(link => {
                        link.classList.remove('active');
                        if (link.getAttribute('data-nav') === sectionId) {
                            link.classList.add('active');
                        }
                    });
                }
            });
        });
    }
}

// Particles
function createParticleEffect(x, y) {
    const particlesContainer = document.getElementById('particlesContainer');
    
    for (let i = 0; i < 10; i++) {
        const particle = document.createElement('div');
        particle.className = 'particle';
        particle.style.left = x + 'px';
        particle.style.top = y + 'px';
        particle.style.width = Math.random() * 10 + 5 + 'px';
        particle.style.height = particle.style.width;
        particle.style.backgroundColor = 
            ['var(--primary-color)', 'var(--secondary-color)', 'var(--accent-color)']
            [Math.floor(Math.random() * 3)];
        particle.style.borderRadius = '50%';
        particle.style.position = 'fixed';
        particle.style.pointerEvents = 'none';
        
        particlesContainer.appendChild(particle);
        
        const vx = (Math.random() - 0.5) * 4;
        const vy = (Math.random() - 0.5) * 4;
        let px = x, py = y;
        
        const animate = () => {
            px += vx;
            py += vy;
            particle.style.left = px + 'px';
            particle.style.top = py + 'px';
            particle.style.opacity = Math.max(0, parseFloat(particle.style.opacity) - 0.02);
            
            if (parseFloat(particle.style.opacity) > 0) {
                requestAnimationFrame(animate);
            } else {
                particle.remove();
            }
        };
        
        animate();
    }
}

// Page Load Handler
document.addEventListener('DOMContentLoaded', () => {
    // Initialize features safely (each init has internal guards)
    try { initCountdown(); } catch (e) { console.warn('initCountdown failed', e); }
    try { initNavigation(); } catch (e) { console.warn('initNavigation failed', e); }
    try { initGifts(); } catch (e) { console.warn('initGifts failed', e); }
    try { initLeaderboard(); } catch (e) { console.warn('initLeaderboard failed', e); }
    try { initComments(); } catch (e) { console.warn('initComments failed', e); }
    try { initSoundControl(); } catch (e) { console.warn('initSoundControl failed', e); }
    try { initCelebrationModal(); } catch (e) { console.warn('initCelebrationModal failed', e); }

    // Show celebration modal on first visit (if present)
    try {
        const visitedBefore = localStorage.getItem('visited');
        if (!visitedBefore) {
            const modalEl = document.getElementById('celebrationModal');
            if (modalEl) {
                setTimeout(() => {
                    modalEl.classList.add('active');
                    localStorage.setItem('visited', 'true');
                }, 1000);
            }
        }
    } catch (e) { console.warn('celebration modal init failed', e); }

    // Add particle effect on click (only if particle container exists)
    try {
        const particlesContainer = document.getElementById('particlesContainer');
        if (particlesContainer) {
            document.addEventListener('click', (e) => {
                if (e.target.classList.contains('btn') || e.target.closest('.btn')) {
                    createParticleEffect(e.clientX, e.clientY);
                }
            });
        }
    } catch (e) { console.warn('particle init failed', e); }

    console.log('Happy New Year 2025 website initialized!');
});

// Handle online/offline
window.addEventListener('online', () => {
    console.log('Back online - syncing data');
    loadLeaderboard();
    loadComments();
});

window.addEventListener('offline', () => {
    console.log('Offline mode - using local storage');
});
