/**
 * Neon FlyBird - Game Engine & Logic
 * Built with HTML5 Canvas, Vanilla JS, and Web Audio API
 */

// --- Global Constants & Configurations ---
const DIFFICULTY_SETTINGS = {
    easy: {
        gravity: 0.35,
        jumpForce: -7.0,
        pipeSpeed: 3.2,
        pipeGap: 220,
        pipeInterval: 120, // Frames between pipe spawns
        movingPipes: false
    },
    medium: {
        gravity: 0.45,
        jumpForce: -8.2,
        pipeSpeed: 4.2,
        pipeGap: 180,
        pipeInterval: 95,
        movingPipes: false
    },
    hard: {
        gravity: 0.52,
        jumpForce: -9.0,
        pipeSpeed: 5.2,
        pipeGap: 145,
        pipeInterval: 80,
        movingPipes: true // Pipes move vertically
    }
};

// --- Game State Object ---
const state = {
    current: 'START', // START, PLAYING, GAMEOVER
    score: 0,
    roundStars: 0,
    highScore: 0,
    totalStars: 0,
    difficulty: 'medium',
    avatar: 'cyberjet', // cyberjet, phoenix, ufo
    soundEnabled: true,
    gameOverCount: 0
};

// --- DOM Elements ---
const canvas = document.getElementById('game-canvas');
const ctx = canvas.getContext('2d');

const startScreen = document.getElementById('start-screen');
const hudOverlay = document.getElementById('hud-overlay');
const gameOverScreen = document.getElementById('game-over-screen');
const nameScreen = document.getElementById('name-screen');

const startBtn = document.getElementById('start-btn');
const restartBtn = document.getElementById('restart-btn');
const mainMenuBtn = document.getElementById('main-menu-btn');
const authBtn = document.getElementById('auth-btn');

const currentScoreDisplay = document.getElementById('current-score');
const starCountDisplay = document.getElementById('star-count');
const bestScoreDisplay = document.getElementById('best-score-display');
const totalStarsDisplay = document.getElementById('total-stars-display');

const finalScoreDisplay = document.getElementById('final-score-display');
const scoreLabelDisplay = document.getElementById('score-label-display');
const roundStarsDisplay = document.getElementById('round-stars-display');
const newHighScoreTag = document.getElementById('new-high-score-tag');

const difficultySelect = document.getElementById('difficulty-select');
const avatarSelect = document.getElementById('avatar-select');
const soundToggle = document.getElementById('sound-toggle');

const pilotNameInput = document.getElementById('pilot-name-input');
const pilotNameDisplay = document.getElementById('pilot-name-display');

// --- Web Audio API Synth ---
class AudioEngine {
    constructor() {
        this.ctx = null;
    }

    init() {
        if (!this.ctx) {
            this.ctx = new (window.AudioContext || window.webkitAudioContext)();
        }
    }

    playFlap() {
        if (!state.soundEnabled) return;
        this.init();
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        
        const now = this.ctx.currentTime;
        
        if (state.avatar === 'cyberjet') {
            osc.type = 'triangle';
            osc.frequency.setValueAtTime(140, now);
            // Pitch sweep upwards for jump sensation
            osc.frequency.exponentialRampToValueAtTime(320, now + 0.12);
            gain.gain.setValueAtTime(0.15, now);
            gain.gain.exponentialRampToValueAtTime(0.01, now + 0.12);
            osc.start();
            osc.stop(now + 0.12);
        } else if (state.avatar === 'phoenix') {
            osc.type = 'sawtooth';
            osc.frequency.setValueAtTime(90, now);
            // Warmer wind flap flutter sweep
            osc.frequency.exponentialRampToValueAtTime(240, now + 0.18);
            gain.gain.setValueAtTime(0.12, now);
            gain.gain.exponentialRampToValueAtTime(0.01, now + 0.18);
            osc.start();
            osc.stop(now + 0.18);
        } else if (state.avatar === 'ufo') {
            osc.type = 'sine';
            osc.frequency.setValueAtTime(280, now);
            // High bubbly alien sweep
            osc.frequency.exponentialRampToValueAtTime(850, now + 0.08);
            gain.gain.setValueAtTime(0.18, now);
            gain.gain.exponentialRampToValueAtTime(0.01, now + 0.08);
            osc.start();
            osc.stop(now + 0.08);
        }
    }

    playPoint() {
        if (!state.soundEnabled) return;
        this.init();
        
        const now = this.ctx.currentTime;
        
        if (state.avatar === 'cyberjet') {
            // Harmonious arpeggio chord chime (2 quick notes)
            const note1 = this.ctx.createOscillator();
            const gain1 = this.ctx.createGain();
            note1.connect(gain1);
            gain1.connect(this.ctx.destination);
            note1.type = 'sine';
            note1.frequency.setValueAtTime(523.25, now); // C5
            gain1.gain.setValueAtTime(0.12, now);
            gain1.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
            note1.start(now);
            note1.stop(now + 0.15);
            
            const note2 = this.ctx.createOscillator();
            const gain2 = this.ctx.createGain();
            note2.connect(gain2);
            gain2.connect(this.ctx.destination);
            note2.type = 'sine';
            note2.frequency.setValueAtTime(783.99, now + 0.08); // G5
            gain2.gain.setValueAtTime(0.12, now + 0.08);
            gain2.gain.exponentialRampToValueAtTime(0.001, now + 0.25);
            note2.start(now + 0.08);
            note2.stop(now + 0.25);
        } else if (state.avatar === 'phoenix') {
            // Warm brassy minor chord chime
            const note1 = this.ctx.createOscillator();
            const gain1 = this.ctx.createGain();
            note1.connect(gain1);
            gain1.connect(this.ctx.destination);
            note1.type = 'triangle';
            note1.frequency.setValueAtTime(329.63, now); // E4
            gain1.gain.setValueAtTime(0.14, now);
            gain1.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
            note1.start(now);
            note1.stop(now + 0.22);
            
            const note2 = this.ctx.createOscillator();
            const gain2 = this.ctx.createGain();
            note2.connect(gain2);
            gain2.connect(this.ctx.destination);
            note2.type = 'triangle';
            note2.frequency.setValueAtTime(392.00, now + 0.05); // G4
            gain2.gain.setValueAtTime(0.14, now + 0.05);
            gain2.gain.exponentialRampToValueAtTime(0.001, now + 0.27);
            note2.start(now + 0.05);
            note2.stop(now + 0.27);
        } else if (state.avatar === 'ufo') {
            // Chiptune rapid arpeggio (C6-E6-G6-C7)
            const notes = [1046.50, 1318.51, 1567.98, 2093.00];
            notes.forEach((freq, index) => {
                const osc = this.ctx.createOscillator();
                const gain = this.ctx.createGain();
                osc.connect(gain);
                gain.connect(this.ctx.destination);
                osc.type = 'square';
                osc.frequency.setValueAtTime(freq, now + index * 0.04);
                gain.gain.setValueAtTime(0.05, now + index * 0.04);
                gain.gain.exponentialRampToValueAtTime(0.001, now + index * 0.04 + 0.06);
                osc.start(now + index * 0.04);
                osc.stop(now + index * 0.04 + 0.06);
            });
        }
    }

    playStar() {
        if (!state.soundEnabled) return;
        this.init();
        
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        
        osc.type = 'sine';
        osc.frequency.setValueAtTime(880, now); // A5
        osc.frequency.exponentialRampToValueAtTime(1760, now + 0.2); // sweep to A6
        
        gain.gain.setValueAtTime(0.15, now);
        gain.gain.linearRampToValueAtTime(0.01, now + 0.2);
        
        osc.start(now);
        osc.stop(now + 0.2);
    }

    playExplosion() {
        if (!state.soundEnabled) return;
        this.init();
        
        const now = this.ctx.currentTime;
        
        if (state.avatar === 'cyberjet') {
            // Deep bass sweep
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            osc.connect(gain);
            gain.connect(this.ctx.destination);
            osc.type = 'sawtooth';
            osc.frequency.setValueAtTime(180, now);
            osc.frequency.exponentialRampToValueAtTime(30, now + 0.45);
            gain.gain.setValueAtTime(0.25, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.45);
            osc.start(now);
            osc.stop(now + 0.45);
        } else if (state.avatar === 'phoenix') {
            // Deep phoenix dive crash sound
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            osc.connect(gain);
            gain.connect(this.ctx.destination);
            osc.type = 'triangle';
            osc.frequency.setValueAtTime(150, now);
            osc.frequency.linearRampToValueAtTime(10, now + 0.60);
            gain.gain.setValueAtTime(0.28, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.60);
            osc.start(now);
            osc.stop(now + 0.60);
        } else if (state.avatar === 'ufo') {
            // Siren alien alert downsweep
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            osc.connect(gain);
            gain.connect(this.ctx.destination);
            osc.type = 'sawtooth';
            osc.frequency.setValueAtTime(1100, now);
            osc.frequency.exponentialRampToValueAtTime(70, now + 0.35);
            gain.gain.setValueAtTime(0.18, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.35);
            osc.start(now);
            osc.stop(now + 0.35);
        }
        
        // Synthesize noise crash
        try {
            const bufferSize = this.ctx.sampleRate * 0.4; // 0.4s buffer
            const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
            const data = buffer.getChannelData(0);
            for (let i = 0; i < bufferSize; i++) {
                data[i] = Math.random() * 2 - 1;
            }
            
            const noise = this.ctx.createBufferSource();
            noise.buffer = buffer;
            
            const filter = this.ctx.createBiquadFilter();
            filter.type = 'bandpass';
            
            if (state.avatar === 'cyberjet') {
                filter.frequency.value = 400;
            } else if (state.avatar === 'phoenix') {
                filter.frequency.value = 240; // lower bass rumble
            } else if (state.avatar === 'ufo') {
                filter.frequency.value = 850; // sharp pitchy hiss
            }
            
            const noiseGain = this.ctx.createGain();
            noiseGain.gain.setValueAtTime(0.2, now);
            noiseGain.gain.exponentialRampToValueAtTime(0.001, now + 0.4);
            
            noise.connect(filter);
            filter.connect(noiseGain);
            noiseGain.connect(this.ctx.destination);
            
            noise.start(now);
            noise.stop(now + 0.4);
        } catch(e) {
            console.warn("Failed to play advanced noise source", e);
        }
    }
}

const sfx = new AudioEngine();

// --- Game Engine Objects ---

// 1. Particle System
class Particle {
    constructor(x, y, color, size, vx, vy, lifeDecay) {
        this.x = x;
        this.y = y;
        this.color = color;
        this.size = size;
        this.vx = vx;
        this.vy = vy;
        this.alpha = 1;
        this.lifeDecay = lifeDecay; // value subtracted from alpha per frame
    }

    update() {
        this.x += this.vx;
        this.y += this.vy;
        this.alpha -= this.lifeDecay;
    }

    draw() {
        ctx.save();
        ctx.globalAlpha = Math.max(0, this.alpha);
        ctx.shadowBlur = this.size * 2;
        ctx.shadowColor = this.color;
        ctx.fillStyle = this.color;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
    }
}

class ParticleSystem {
    constructor() {
        this.particles = [];
    }

    spawnTrail(x, y, color) {
        // Subtle exhaust trail particles
        const size = Math.random() * 3 + 1;
        const vx = -Math.random() * 2 - 1;
        const vy = (Math.random() * 2 - 1) * 0.4;
        const decay = Math.random() * 0.03 + 0.02;
        this.particles.push(new Particle(x, y, color, size, vx, vy, decay));
    }

    spawnBurst(x, y, color, count) {
        // Shockwave explosion sparks
        for (let i = 0; i < count; i++) {
            const angle = Math.random() * Math.PI * 2;
            const speed = Math.random() * 5 + 2;
            const vx = Math.cos(angle) * speed;
            const vy = Math.sin(angle) * speed;
            const size = Math.random() * 4 + 2;
            const decay = Math.random() * 0.02 + 0.015;
            this.particles.push(new Particle(x, y, color, size, vx, vy, decay));
        }
    }

    update() {
        for (let i = this.particles.length - 1; i >= 0; i--) {
            this.particles[i].update();
            if (this.particles[i].alpha <= 0) {
                this.particles.splice(i, 1);
            }
        }
    }

    draw() {
        for (let p of this.particles) {
            p.draw();
        }
    }

    clear() {
        this.particles = [];
    }
}

const particles = new ParticleSystem();

// 2. Parallax Background Layers
class ParallaxBg {
    constructor() {
        this.starfield = [];
        this.gridOffset = 0;
        this.buildings = [];
        this.initStars();
        this.initBuildings();
    }

    initStars() {
        this.starfield = [];
        for (let i = 0; i < 40; i++) {
            this.starfield.push({
                x: Math.random() * canvas.width,
                y: Math.random() * canvas.height,
                size: Math.random() * 1.5 + 0.5,
                color: Math.random() > 0.5 ? '#ff007f' : '#00f0ff',
                speed: Math.random() * 0.4 + 0.1
            });
        }
    }

    initBuildings() {
        this.buildings = [];
        const minW = 60;
        const maxW = 120;
        let curX = 0;
        
        while (curX < canvas.width + maxW * 2) {
            const width = Math.random() * (maxW - minW) + minW;
            const height = Math.random() * (canvas.height * 0.3) + canvas.height * 0.08;
            this.buildings.push({
                x: curX,
                width: width,
                height: height,
                speedMultiplier: 0.8
            });
            curX += width + 10;
        }
    }

    resize() {
        this.initStars();
        this.initBuildings();
    }

    update(speed) {
        // Scroll Stars
        for (let star of this.starfield) {
            star.x -= speed * star.speed;
            if (star.x < 0) {
                star.x = canvas.width;
                star.y = Math.random() * canvas.height;
            }
        }

        // Scroll Ground Wireframe Grid
        this.gridOffset = (this.gridOffset - speed * 1.5) % 40;

        // Scroll Distant City Buildings
        for (let build of this.buildings) {
            build.x -= speed * build.speedMultiplier;
        }
        
        // Wrap buildings
        if (this.buildings.length > 0 && this.buildings[0].x + this.buildings[0].width < 0) {
            const oldBuild = this.buildings.shift();
            const lastBuild = this.buildings[this.buildings.length - 1];
            oldBuild.x = lastBuild.x + lastBuild.width + 10;
            oldBuild.height = Math.random() * (canvas.height * 0.3) + canvas.height * 0.08;
            this.buildings.push(oldBuild);
        }
    }

    draw() {
        // Deep obsidian background
        ctx.fillStyle = '#050509';
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        // Draw Starfield
        for (let star of this.starfield) {
            ctx.fillStyle = star.color;
            ctx.globalAlpha = 0.55;
            ctx.beginPath();
            ctx.arc(star.x, star.y, star.size, 0, Math.PI * 2);
            ctx.fill();
        }
        ctx.globalAlpha = 1.0;

        // Draw Distant Buildings (Dark silhouettes with neon top-line)
        ctx.fillStyle = '#0a0a14';
        ctx.lineWidth = 1;
        
        for (let build of this.buildings) {
            // Shadow body
            ctx.fillRect(build.x, canvas.height - build.height, build.width, build.height);
            
            // Glowing neon top roof edge
            ctx.save();
            ctx.strokeStyle = '#ff007f';
            ctx.shadowBlur = 8;
            ctx.shadowColor = '#ff007f';
            ctx.beginPath();
            ctx.moveTo(build.x, canvas.height - build.height);
            ctx.lineTo(build.x + build.width, canvas.height - build.height);
            ctx.stroke();
            ctx.restore();
            
            // Draw a few random windows inside buildings
            ctx.fillStyle = '#00f0ff';
            ctx.globalAlpha = 0.2;
            const rows = 4;
            const cols = 2;
            const wWidth = build.width / (cols + 1.5);
            const wHeight = 6;
            
            for (let r = 0; r < rows; r++) {
                for (let c = 0; c < cols; c++) {
                    // Only draw window sometimes
                    if ((build.x + r * 17 + c * 23) % 7 > 2) {
                        const winX = build.x + wWidth * 0.5 + c * (wWidth * 1.2);
                        const winY = canvas.height - build.height + 20 + r * 25;
                        if (winY < canvas.height - 10) {
                            ctx.fillRect(winX, winY, wWidth * 0.7, wHeight);
                        }
                    }
                }
            }
            ctx.globalAlpha = 1.0;
        }

        // Draw wireframe ground grid lines
        ctx.strokeStyle = 'rgba(0, 240, 255, 0.15)';
        ctx.lineWidth = 1.5;
        const gridY = canvas.height * 0.85;

        // Draw horizontal perspective bounds
        ctx.beginPath();
        ctx.moveTo(0, gridY);
        ctx.lineTo(canvas.width, gridY);
        ctx.stroke();

        // Draw grid vertical vanishing lines
        ctx.save();
        ctx.strokeStyle = 'rgba(0, 240, 255, 0.08)';
        const gridSlices = 14;
        for (let i = 0; i <= gridSlices; i++) {
            const startX = (canvas.width / gridSlices) * i;
            const endX = (canvas.width / gridSlices) * i + (i - gridSlices/2) * 50; // fan out
            ctx.beginPath();
            ctx.moveTo(startX, gridY);
            ctx.lineTo(endX, canvas.height);
            ctx.stroke();
        }
        ctx.restore();

        // Moving horizontal lines
        ctx.save();
        ctx.strokeStyle = 'rgba(0, 240, 255, 0.25)';
        ctx.shadowBlur = 4;
        ctx.shadowColor = '#00f0ff';
        let lineY = gridY + this.gridOffset;
        while (lineY < canvas.height + 40) {
            if (lineY >= gridY) {
                // Fade line closer to vanishing point
                const distRatio = (lineY - gridY) / (canvas.height - gridY);
                ctx.globalAlpha = Math.min(1.0, distRatio);
                ctx.beginPath();
                ctx.moveTo(0, lineY);
                ctx.lineTo(canvas.width, lineY);
                ctx.stroke();
            }
            lineY += 35; // line gap spacing
        }
        ctx.restore();
    }
}

const bg = new ParallaxBg();

// 3. Bird Model
class Bird {
    constructor() {
        this.reset();
    }

    reset() {
        this.x = canvas.width * 0.25;
        this.y = canvas.height * 0.45;
        this.radius = 16;
        this.velocity = 0;
        this.angle = 0;
        this.wingTimer = 0;
    }

    update(gravity, jumpForce) {
        this.wingTimer += 0.15;
        
        // Physics update
        this.velocity += gravity;
        this.y += this.velocity;

        // Cap terminal velocity
        if (this.velocity > 12) this.velocity = 12;

        // Tilt angle based on downward or upward speed
        // Targets -20 degrees for flap, up to +70 degrees for crash dive
        const targetAngle = Math.min(Math.PI / 2.5, Math.max(-Math.PI / 8, this.velocity * 0.08));
        this.angle += (targetAngle - this.angle) * 0.15; // Smooth interpolation

        // Bound screen edges
        if (this.y < this.radius) {
            this.y = this.radius;
            this.velocity = 0;
        }

        // Spawn glowing engine trail particles
        if (state.current === 'PLAYING') {
            if (state.avatar === 'cyberjet') {
                particles.spawnTrail(this.x - 12, this.y, '#00f0ff');
                if (this.velocity < 0) {
                    particles.spawnTrail(this.x - 12, this.y + (Math.random() * 6 - 3), '#ff007f');
                }
            } else if (state.avatar === 'phoenix') {
                particles.spawnTrail(this.x - 12, this.y, '#ff4500');
                if (this.velocity < 0) {
                    particles.spawnTrail(this.x - 12, this.y + (Math.random() * 6 - 3), '#ffb700');
                }
            } else if (state.avatar === 'ufo') {
                particles.spawnTrail(this.x - 10, this.y, '#39ff14');
                if (this.velocity < 0) {
                    particles.spawnTrail(this.x - 10, this.y + (Math.random() * 6 - 3), '#ffff00');
                }
            }
        }
    }

    flap(jumpForce) {
        this.velocity = jumpForce;
        sfx.playFlap();
    }

    draw() {
        ctx.save();
        ctx.translate(this.x, this.y);
        ctx.rotate(this.angle);
        ctx.lineWidth = 2.5;

        if (state.avatar === 'cyberjet') {
            // Neon design setup
            ctx.shadowBlur = 15;
            ctx.shadowColor = '#00f0ff';

            // Wing movement animation
            const wingOffset = Math.sin(this.wingTimer) * 8;

            // Draw Wings
            ctx.strokeStyle = '#ff007f';
            ctx.shadowColor = '#ff007f';
            ctx.fillStyle = 'rgba(255, 0, 127, 0.15)';
            ctx.beginPath();
            ctx.moveTo(-8, 0);
            ctx.lineTo(-18, wingOffset - 12);
            ctx.lineTo(-4, wingOffset - 2);
            ctx.closePath();
            ctx.stroke();
            ctx.fill();

            // Draw Cyber Body (Neon cyan glowing jet shape)
            ctx.strokeStyle = '#00f0ff';
            ctx.shadowColor = '#00f0ff';
            ctx.fillStyle = 'rgba(0, 240, 255, 0.2)';
            ctx.beginPath();
            ctx.moveTo(18, 0);
            ctx.lineTo(-4, -10);
            ctx.lineTo(-16, -6);
            ctx.lineTo(-12, 0);
            ctx.lineTo(-16, 6);
            ctx.lineTo(-4, 10);
            ctx.closePath();
            ctx.stroke();
            ctx.fill();

            // Glowing Engine Core / Eye
            ctx.fillStyle = '#ffffff';
            ctx.shadowColor = '#ffffff';
            ctx.shadowBlur = 10;
            ctx.beginPath();
            ctx.arc(4, -2, 3, 0, Math.PI * 2);
            ctx.fill();
        } 
        else if (state.avatar === 'phoenix') {
            // Neon design setup (Orange/Red phoenix)
            ctx.shadowBlur = 15;
            ctx.shadowColor = '#ff4500';

            // Wing flap angle
            const wingSpread = Math.sin(this.wingTimer) * 12;

            // Draw Glowing Tail Feathers
            ctx.strokeStyle = '#ff3300';
            ctx.shadowColor = '#ff3300';
            ctx.fillStyle = 'rgba(255, 51, 0, 0.15)';
            ctx.beginPath();
            ctx.moveTo(-10, 0);
            ctx.quadraticCurveTo(-22, -10, -25, -5);
            ctx.quadraticCurveTo(-18, 0, -28, 0);
            ctx.quadraticCurveTo(-18, 0, -25, 5);
            ctx.quadraticCurveTo(-22, 10, -10, 0);
            ctx.stroke();
            ctx.fill();

            // Draw Main Body
            ctx.strokeStyle = '#ffb700';
            ctx.shadowColor = '#ffb700';
            ctx.fillStyle = 'rgba(255, 183, 0, 0.2)';
            ctx.beginPath();
            ctx.moveTo(16, 0);
            ctx.quadraticCurveTo(8, -12, -8, -10);
            ctx.quadraticCurveTo(-12, 0, -8, 10);
            ctx.quadraticCurveTo(8, 12, 16, 0);
            ctx.closePath();
            ctx.stroke();
            ctx.fill();

            // Draw Wings
            ctx.strokeStyle = '#ff4500';
            ctx.shadowColor = '#ff4500';
            ctx.fillStyle = 'rgba(255, 69, 0, 0.2)';
            ctx.beginPath();
            ctx.moveTo(-2, -4);
            ctx.quadraticCurveTo(-10, -22 - wingSpread, -8, -25 - wingSpread);
            ctx.quadraticCurveTo(4, -18 - wingSpread * 0.5, 6, -6);
            ctx.closePath();
            ctx.stroke();
            ctx.fill();

            // Eye
            ctx.fillStyle = '#ffffff';
            ctx.shadowColor = '#ffffff';
            ctx.shadowBlur = 10;
            ctx.beginPath();
            ctx.arc(8, -3, 2.5, 0, Math.PI * 2);
            ctx.fill();
        } 
        else if (state.avatar === 'ufo') {
            // Neon design setup (Green/Yellow Alien Saucer)
            ctx.shadowBlur = 15;
            ctx.shadowColor = '#39ff14';

            // Draw Outer Ring (Saucer)
            ctx.strokeStyle = '#39ff14';
            ctx.shadowColor = '#39ff14';
            ctx.fillStyle = 'rgba(57, 255, 20, 0.15)';
            ctx.beginPath();
            ctx.ellipse(0, 2, 18, 7, 0, 0, Math.PI * 2);
            ctx.stroke();
            ctx.fill();

            // Draw Cockpit Dome
            ctx.strokeStyle = '#ffff00';
            ctx.shadowColor = '#ffff00';
            ctx.fillStyle = 'rgba(255, 255, 0, 0.25)';
            ctx.beginPath();
            ctx.arc(0, -2, 9, Math.PI, 0);
            ctx.closePath();
            ctx.stroke();
            ctx.fill();

            // Draw Bottom Thruster Light (Pulsating)
            const thrusterPulse = Math.abs(Math.sin(this.wingTimer * 1.5)) * 4 + 2;
            ctx.fillStyle = '#ff007f';
            ctx.shadowColor = '#ff007f';
            ctx.shadowBlur = 12;
            ctx.beginPath();
            ctx.arc(0, 9, 2 + thrusterPulse * 0.3, 0, Math.PI * 2);
            ctx.fill();
        }

        ctx.restore();
    }
}

const bird = new Bird();

// 4. Energy Gates (Pipes)
class Pipe {
    constructor(x, settings) {
        this.x = x;
        this.width = 65;
        this.gap = settings.pipeGap;
        this.speed = settings.pipeSpeed;
        this.moving = settings.movingPipes;
        
        // Safe padding at top and bottom
        const margin = 100;
        const range = canvas.height - this.gap - margin * 2;
        this.y = margin + Math.random() * range; // Center point of gap
        
        // Moving settings
        this.moveDir = Math.random() > 0.5 ? 1 : -1;
        this.moveSpeed = 1.0 + Math.random() * 0.8;
        this.moveRange = 60; // Max distance to move from initial position
        this.initialY = this.y;

        this.passed = false;
        
        // Spawns star inside gap sometimes
        this.hasStar = Math.random() > 0.45;
        this.starCollected = false;
        this.starY = this.y; // Centered in the gap
        this.starRot = 0;
    }

    update() {
        this.x -= this.speed;

        // Handle moving obstacle vertical oscillation
        if (this.moving) {
            this.y += this.moveSpeed * this.moveDir;
            this.starY = this.y;
            
            if (Math.abs(this.y - this.initialY) > this.moveRange) {
                this.moveDir *= -1; // Reverse direction
            }
            
            // Boundary checks
            const margin = 80;
            if (this.y < margin) {
                this.y = margin;
                this.moveDir = 1;
            } else if (this.y > canvas.height - this.gap - margin) {
                this.y = canvas.height - this.gap - margin;
                this.moveDir = -1;
            }
        }

        // Spin star
        if (this.hasStar && !this.starCollected) {
            this.starRot += 0.06;
        }
    }

    draw() {
        ctx.save();
        ctx.lineWidth = 3;
        
        // Draw neon glows
        ctx.shadowBlur = 12;

        // Cyberpunk styling color
        const gateColor = '#39ff14'; // matrix green barrier
        ctx.strokeStyle = gateColor;
        ctx.shadowColor = gateColor;
        
        // Translucent fill
        ctx.fillStyle = 'rgba(57, 255, 20, 0.05)';

        // Top Pipe
        ctx.beginPath();
        ctx.rect(this.x, -10, this.width, this.y + 10);
        ctx.stroke();
        ctx.fill();

        // Top Pipe Rim (Cap)
        ctx.fillStyle = '#050509';
        ctx.beginPath();
        ctx.rect(this.x - 4, this.y - 20, this.width + 8, 20);
        ctx.stroke();
        ctx.fill();

        // Bottom Pipe
        ctx.fillStyle = 'rgba(57, 255, 20, 0.05)';
        ctx.beginPath();
        ctx.rect(this.x, this.y + this.gap, this.width, canvas.height - (this.y + this.gap) + 10);
        ctx.stroke();
        ctx.fill();

        // Bottom Pipe Rim (Cap)
        ctx.fillStyle = '#050509';
        ctx.beginPath();
        ctx.rect(this.x - 4, this.y + this.gap, this.width + 8, 20);
        ctx.stroke();
        ctx.fill();

        // Connecting electric laser lines inside columns
        ctx.strokeStyle = 'rgba(57, 255, 20, 0.2)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(this.x + this.width/2, 0);
        ctx.lineTo(this.x + this.width/2, this.y - 20);
        ctx.moveTo(this.x + this.width/2, this.y + this.gap + 20);
        ctx.lineTo(this.x + this.width/2, canvas.height);
        ctx.stroke();

        ctx.restore();

        // Draw Collectible Star in standard Gap
        if (this.hasStar && !this.starCollected) {
            ctx.save();
            ctx.translate(this.x + this.width / 2, this.starY);
            ctx.rotate(this.starRot);
            
            ctx.strokeStyle = '#ffb700'; // neon orange star
            ctx.fillStyle = 'rgba(255, 183, 0, 0.3)';
            ctx.shadowBlur = 10;
            ctx.shadowColor = '#ffb700';
            ctx.lineWidth = 2;
            
            ctx.beginPath();
            // Draw 5 pointed star shape
            const spikes = 5;
            const outerRadius = 14;
            const innerRadius = 6;
            let rot = Math.PI / 2 * 3;
            let cx = 0;
            let cy = 0;
            const step = Math.PI / spikes;

            ctx.moveTo(0, -outerRadius);
            for (let i = 0; i < spikes; i++) {
                cx = Math.cos(rot) * outerRadius;
                cy = Math.sin(rot) * outerRadius;
                ctx.lineTo(cx, cy);
                rot += step;

                cx = Math.cos(rot) * innerRadius;
                cy = Math.sin(rot) * innerRadius;
                ctx.lineTo(cx, cy);
                rot += step;
            }
            ctx.lineTo(0, -outerRadius);
            ctx.closePath();
            ctx.stroke();
            ctx.fill();
            
            ctx.restore();
        }
    }

    checkCollision(birdObj) {
        // 1. Collision with Top Pipe
        const crashTop = (
            birdObj.x + birdObj.radius - 3 > this.x &&
            birdObj.x - birdObj.radius + 3 < this.x + this.width &&
            birdObj.y - birdObj.radius + 3 < this.y
        );

        // 2. Collision with Bottom Pipe
        const crashBottom = (
            birdObj.x + birdObj.radius - 3 > this.x &&
            birdObj.x - birdObj.radius + 3 < this.x + this.width &&
            birdObj.y + birdObj.radius - 3 > this.y + this.gap
        );

        return crashTop || crashBottom;
    }

    checkStarCollection(birdObj) {
        if (!this.hasStar || this.starCollected) return false;
        
        // Circle-to-point collision distance
        const starX = this.x + this.width / 2;
        const dx = birdObj.x - starX;
        const dy = birdObj.y - this.starY;
        const distance = Math.sqrt(dx*dx + dy*dy);
        
        // Star size radius = 14
        if (distance < birdObj.radius + 14) {
            this.starCollected = true;
            return true;
        }
        return false;
    }
}

let pipes = [];
let pipeSpawnTimer = 0;

// --- Game Logic Controllers ---

function handleResize() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    
    // Reset stars layout
    bg.resize();
    
    // Adjust bird position dynamically
    if (state.current === 'START') {
        bird.x = canvas.width * 0.25;
        bird.y = canvas.height * 0.45;
    }
}

function loadSavedStats() {
    state.highScore = parseInt(localStorage.getItem('flybird_highscore')) || 0;
    state.totalStars = parseInt(localStorage.getItem('flybird_totalstars')) || 0;
    state.pilotName = localStorage.getItem('flybird_pilotname') || '';
    
    bestScoreDisplay.textContent = state.highScore;
    totalStarsDisplay.textContent = state.totalStars;
    
    if (state.pilotName) {
        pilotNameDisplay.textContent = state.pilotName;
        nameScreen.classList.remove('active');
        nameScreen.classList.add('hidden');
        startScreen.classList.remove('hidden');
        startScreen.classList.add('active');
    } else {
        nameScreen.classList.remove('hidden');
        nameScreen.classList.add('active');
        startScreen.classList.remove('active');
        startScreen.classList.add('hidden');
    }
}

function saveStats(newHighScore, collectedStars) {
    if (newHighScore) {
        localStorage.setItem('flybird_highscore', state.highScore);
        bestScoreDisplay.textContent = state.highScore;
    }
    
    state.totalStars += collectedStars;
    localStorage.setItem('flybird_totalstars', state.totalStars);
    totalStarsDisplay.textContent = state.totalStars;
}

function resetGame() {
    pipes = [];
    pipeSpawnTimer = 0;
    state.score = 0;
    state.roundStars = 0;
    
    currentScoreDisplay.textContent = '0';
    starCountDisplay.textContent = '0';
    
    bird.reset();
    particles.clear();
    
    newHighScoreTag.classList.add('hidden');
}

function startGame() {
    sfx.init();
    
    state.current = 'PLAYING';
    
    // UI swaps
    startScreen.classList.remove('active');
    startScreen.classList.add('hidden');
    
    gameOverScreen.classList.remove('active');
    gameOverScreen.classList.add('hidden');
    
    hudOverlay.classList.remove('hidden');
    hudOverlay.classList.add('active');
    
    resetGame();
}

function triggerGameOver() {
    state.current = 'GAMEOVER';
    state.gameOverCount++;
    
    sfx.playExplosion();
    
    let color1 = '#00f0ff';
    let color2 = '#ff007f';
    if (state.avatar === 'phoenix') {
        color1 = '#ff4500';
        color2 = '#ffb700';
    } else if (state.avatar === 'ufo') {
        color1 = '#39ff14';
        color2 = '#ffff00';
    }
    
    particles.spawnBurst(bird.x, bird.y, color1, 25);
    particles.spawnBurst(bird.x, bird.y, color2, 25);
    
    // UI Swaps
    hudOverlay.classList.remove('active');
    hudOverlay.classList.add('hidden');
    
    scoreLabelDisplay.textContent = `${state.pilotName}'S SCORE:`;
    finalScoreDisplay.textContent = state.score;
    roundStarsDisplay.textContent = state.roundStars;
    
    // High Score check
    let reachedNewHigh = false;
    if (state.score > state.highScore) {
        state.highScore = state.score;
        reachedNewHigh = true;
        newHighScoreTag.classList.remove('hidden');
    }
    
    saveStats(reachedNewHigh, state.roundStars);
    
    // Slow delay transition to game over display panel
    setTimeout(() => {
        if (state.current === 'GAMEOVER') {
            gameOverScreen.classList.remove('hidden');
            gameOverScreen.classList.add('active');
            
            // Trigger Ad Break hooks
            triggerAdBreak();
        }
    }, 850);
}

function toMainMenu() {
    state.current = 'START';
    
    gameOverScreen.classList.remove('active');
    gameOverScreen.classList.add('hidden');
    
    startScreen.classList.remove('hidden');
    startScreen.classList.add('active');
    
    resetGame();
}

// --- Dynamic Monetization Ad Hooks ---
function triggerAdBreak() {
    console.log(`[Ad Engine] triggerAdBreak() called. Death counter: ${state.gameOverCount}`);
    
    // Check if user has AdSense H5 or other SDKs integrated.
    // Recommended insertion pattern for developers:
    /*
    if (typeof adBreak === 'function') {
        adBreak({
            type: 'next',
            name: 'restart-game',
            beforeAd: () => { console.log('Pausing game loop/audio for ad'); },
            afterAd: () => { console.log('Ad finished, ready to restart'); },
            adDismissed: () => { console.log('Ad dismissed'); },
            adViewed: () => { console.log('Ad viewed successfully'); }
        });
    }
    */
    
    // Show console alert for monetization integrations
    if (state.gameOverCount % 3 === 0) {
        console.warn("[Monetization] Time to show a interstitial banner ad break (every 3 matches).");
    }
}

// --- Interactive Game Actions (Fly Trigger) ---
function handleActionInput(e) {
    if (e.type === 'keydown' && e.code !== 'Space') return;
    
    // Prevent default scrolling behaviour on spacebar
    if (e.code === 'Space') {
        e.preventDefault();
    }
    
    if (state.current === 'PLAYING') {
        const settings = DIFFICULTY_SETTINGS[state.difficulty];
        bird.flap(settings.jumpForce);
    } else if (state.current === 'START') {
        // Clicked off menu overlays, but we let them start explicitly using buttons
    }
}

// --- Main Loop ---
function loop() {
    // 1. UPDATE STATE
    const settings = DIFFICULTY_SETTINGS[state.difficulty];
    
    if (state.current === 'START') {
        // Parallax background keeps scrolling
        bg.update(1.2);
        
        // Hover hovering motion
        bird.y = (canvas.height * 0.45) + Math.sin(Date.now() * 0.004) * 20;
        bird.wingTimer += 0.08;
        bird.angle = Math.sin(Date.now() * 0.004) * 0.1;
    } 
    else if (state.current === 'PLAYING') {
        bg.update(settings.pipeSpeed * 0.45);
        bird.update(settings.gravity, settings.jumpForce);
        particles.update();

        // Spawn obstacles
        pipeSpawnTimer++;
        if (pipeSpawnTimer >= settings.pipeInterval) {
            pipes.push(new Pipe(canvas.width, settings));
            pipeSpawnTimer = 0;
        }

        // Update obstacles
        for (let i = pipes.length - 1; i >= 0; i--) {
            const pipe = pipes[i];
            pipe.update();

            // Collision check
            if (pipe.checkCollision(bird)) {
                triggerGameOver();
                break;
            }

            // Star collection check
            if (pipe.checkStarCollection(bird)) {
                state.roundStars++;
                state.score += 5; // Stars give +5 points
                starCountDisplay.textContent = state.roundStars;
                currentScoreDisplay.textContent = state.score;
                sfx.playStar();
                particles.spawnBurst(bird.x + 20, bird.y, '#ffb700', 12);
            }

            // Check if cleared pipe successfully
            if (!pipe.passed && pipe.x + pipe.width < bird.x) {
                pipe.passed = true;
                state.score++;
                currentScoreDisplay.textContent = state.score;
                sfx.playPoint();
            }

            // Remove offscreen pipes
            if (pipe.x + pipe.width < 0) {
                pipes.splice(i, 1);
            }
        }

        // Canvas Floor/Ceiling collision boundaries
        const floorY = canvas.height * 0.85; // match grid line
        if (bird.y + bird.radius >= floorY) {
            triggerGameOver();
        }
    } 
    else if (state.current === 'GAMEOVER') {
        // Background stops scrolling, particles explode, bird falls
        if (bird.y + bird.radius < canvas.height * 0.85) {
            bird.update(settings.gravity, settings.jumpForce);
        }
        particles.update();
    }

    // 2. RENDERING CANVAS
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    bg.draw();
    
    // Draw columns
    for (let pipe of pipes) {
        pipe.draw();
    }
    
    particles.draw();
    bird.draw();

    requestAnimationFrame(loop);
}

// --- Event Listeners & Initialize ---
window.addEventListener('resize', handleResize);

// Game action triggers (clicks, touches, keyboard)
window.addEventListener('keydown', handleActionInput);
canvas.addEventListener('mousedown', handleActionInput);
canvas.addEventListener('touchstart', handleActionInput, { passive: true });

// UI Action elements
startBtn.addEventListener('click', startGame);
restartBtn.addEventListener('click', startGame);
mainMenuBtn.addEventListener('click', toMainMenu);

difficultySelect.addEventListener('change', (e) => {
    state.difficulty = e.target.value;
});

avatarSelect.addEventListener('change', (e) => {
    state.avatar = e.target.value;
    // Play a preview jump flap of the selected avatar core
    sfx.playFlap();
});

function authenticatePilot() {
    const name = pilotNameInput.value.trim().toUpperCase();
    if (name.length > 0) {
        state.pilotName = name;
        localStorage.setItem('flybird_pilotname', name);
        pilotNameDisplay.textContent = name;
        
        nameScreen.classList.remove('active');
        nameScreen.classList.add('hidden');
        startScreen.classList.remove('hidden');
        startScreen.classList.add('active');
        
        sfx.init();
        sfx.playPoint();
    } else {
        // Flash pink border if empty
        pilotNameInput.style.borderColor = '#ff007f';
        setTimeout(() => {
            pilotNameInput.style.borderColor = '';
        }, 500);
    }
}

authBtn.addEventListener('click', authenticatePilot);
pilotNameInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
        authenticatePilot();
    }
});

soundToggle.addEventListener('click', () => {
    state.soundEnabled = !state.soundEnabled;
    if (state.soundEnabled) {
        soundToggle.textContent = 'SYNTHS: ON';
        soundToggle.classList.add('active');
        sfx.init();
        sfx.playPoint(); // Audio preview
    } else {
        soundToggle.textContent = 'SYNTHS: OFF';
        soundToggle.classList.remove('active');
    }
});

// Run Initializer
loadSavedStats();
handleResize();
loop();
