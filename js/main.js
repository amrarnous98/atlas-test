// ===== PREMIUM GSAP ANIMATIONS FOR HR MANAGEMENT SYSTEM =====

class HRAnimationSystem {
    constructor() {
        this.tl = gsap.timeline();
        this.isAnimating = false;
        this.animatedElements = new Set();
        
        this.init();
    }
    
    init() {
        // Wait for DOM and external resources to load
        window.addEventListener('load', () => {
            this.startLoadingSequence();
        });
        
        // Add loading screen to DOM
        this.createLoadingScreen();
        
        // Initialize GSAP defaults
        this.setupGSAPDefaults();
        
        // Prepare elements for animation
        this.prepareElements();
    }
    
    createLoadingScreen() {
        const loadingHTML = `
            <div class="loading-screen" id="loadingScreen">
                <div class="loading-logo">
                    <img src="./assets/icons/knowledge.png" alt="HR Management" class="loading-img">
                </div>
                <div class="loading-progress">
                    <div class="progress-bar"></div>
                </div>
            </div>
        `;
        
        document.body.insertAdjacentHTML('afterbegin', loadingHTML);
    }
    
    setupGSAPDefaults() {
        // Register GSAP plugins if available
        if (window.GSDevTools) GSDevTools.create();
        
        // Set default ease
        gsap.defaults({
            ease: "power2.out",
            duration: 1
        });
        
        // Set CSS custom properties for original fills
        this.storeSVGOriginalStyles();
    }
    
    storeSVGOriginalStyles() {
        const svgPaths = document.querySelectorAll('.svg-background svg path');
        svgPaths.forEach(path => {
            const fill = path.getAttribute('fill') || path.style.fill;
            if (fill && fill !== 'none') {
                path.style.setProperty('--original-fill', fill);
                path.style.fill = 'transparent';
            }
        });
    }
    
    prepareElements() {
        // Add animation classes to content elements
        const animatableSelectors = [
            '.top-admin-functions-text',
            '.external-environment',
            '.top-functions',
            '.central-hub',
            '.hr-info-box',
            '.internal-environment',
            '.bottom-external-functions',
            '.bottom-results',
            '.bottom-curved-section',
            '.bottom-components-text',
            '.circle-btn',
            '.function-item',
            '.external-function-item-simple',
            '.result-item-simple',
            '.curved-function-item'
        ];
        
        animatableSelectors.forEach(selector => {
            const elements = document.querySelectorAll(selector);
            elements.forEach((el, index) => {
                el.classList.add('animate-element', `stagger-${Math.min(index + 1, 8)}`);
            });
        });
    }
    
    startLoadingSequence() {
        const loadingScreen = document.getElementById('loadingScreen');
        const loadingImg = loadingScreen.querySelector('.loading-img');
        const progressBar = loadingScreen.querySelector('.progress-bar');
        
        const loadingTL = gsap.timeline();
        
        // Animate loading screen
        loadingTL
            .to(loadingImg, {
                opacity: 1,
                scale: 1,
                rotation: 360,
                duration: 1,
                ease: "back.out(1.7)"
            })
            .to(progressBar, {
                x: '100%',
                duration: 2,
                ease: "power2.inOut"
            }, "-=0.5")
            .to(loadingScreen, {
                opacity: 0,
                scale: 0.8,
                duration: 0.8,
                ease: "power2.inOut",
                onComplete: () => {
                    loadingScreen.remove();
                    this.startMainAnimation();
                }
            });
    }
    
    startMainAnimation() {
        const pageWrapper = document.querySelector('.page-wrapper');
        pageWrapper.classList.add('loaded');
        
        const mainTL = gsap.timeline();
        
        // 1. Animate SVG first
        mainTL.add(this.animateSVG(), 0);
        
        // 2. Animate central hub (most important element)
        mainTL.add(this.animateCentralHub(), 1);
        
        // 3. Animate content sections in sequence
        mainTL.add(this.animateContentSections(), 1.5);
        
        // 4. Add interactive enhancements
        mainTL.call(() => this.addInteractiveEnhancements(), null, 3);
        
        // 5. Start continuous animations
        mainTL.call(() => this.startContinuousAnimations(), null, 4);
    }
    
    animateSVG() {
        const svgTL = gsap.timeline();
        const svgPaths = document.querySelectorAll('.svg-background svg path');
        const svgGroups = document.querySelectorAll('.svg-background svg g');
        
        // Animate SVG container first
        svgTL.fromTo('.svg-background svg', 
            { opacity: 0, scale: 0.8, rotation: -5 },
            { opacity: 1, scale: 1, rotation: 0, duration: 1.5, ease: "power2.out" }
        );
        
        // Animate paths with drawing effect
        svgPaths.forEach((path, index) => {
            const pathLength = path.getTotalLength?.() || 1000;
            
            svgTL.fromTo(path,
                {
                    strokeDasharray: pathLength,
                    strokeDashoffset: pathLength,
                    fill: 'transparent'
                },
                {
                    strokeDashoffset: 0,
                    duration: 1.2,
                    ease: "power2.inOut",
                    onComplete: () => {
                        // Fill the path after drawing
                        gsap.to(path, {
                            fill: path.style.getPropertyValue('--original-fill') || '#4A90C2',
                            duration: 0.5,
                            ease: "power2.out"
                        });
                    }
                }, `-=${Math.min(index * 0.08, 1.2)}`
            );
        });
        
        // Animate groups
        svgGroups.forEach((group, index) => {
            svgTL.to(group,
                {
                    opacity: 1,
                    scale: 1,
                    duration: 1,
                    ease: "back.out(1.7)"
                }, `-=${Math.min(index * 0.2, 1)}`
            );
        });
        
        return svgTL;
    }
    
    animateCentralHub() {
        const centralTL = gsap.timeline();
        const centralHub = document.querySelector('.central-hub');
        const centralImage = centralHub.querySelector('img');
        const centralTitle = centralHub.querySelector('h2');
        
        centralTL
            .fromTo(centralHub,
                { opacity: 0, scale: 0.5, rotation: 180 },
                { opacity: 1, scale: 1, rotation: 0, duration: 1.2, ease: "back.out(1.7)" }
            )
            .fromTo(centralImage,
                { scale: 0, rotation: -180 },
                { scale: 1, rotation: 0, duration: 1, ease: "elastic.out(1, 0.3)" }, "-=0.8"
            )
            .fromTo(centralTitle,
                { opacity: 0, y: 30 },
                { opacity: 1, y: 0, duration: 0.8, ease: "power2.out" }, "-=0.5"
            );
            
        return centralTL;
    }
    
    animateContentSections() {
        const contentTL = gsap.timeline();
        
        // Define animation sequences for different sections
        const sections = [
            { selector: '.top-admin-functions-text', delay: 0 },
            { selector: '.top-functions', delay: 0.2 },
            { selector: '.external-environment', delay: 0.4 },
            { selector: '.internal-environment', delay: 0.6 },
            { selector: '.hr-info-box', delay: 0.8 },
            { selector: '.bottom-external-functions', delay: 1 },
            { selector: '.bottom-results', delay: 1.2 },
            { selector: '.bottom-curved-section', delay: 1.4 },
            { selector: '.bottom-components-text', delay: 1.6 }
        ];
        
        sections.forEach(({ selector, delay }) => {
            const element = document.querySelector(selector);
            if (element) {
                contentTL.fromTo(element,
                    { 
                        opacity: 0, 
                        y: 50, 
                        scale: 0.9,
                        rotationX: 15
                    },
                    {
                        opacity: 1,
                        y: 0,
                        scale: 1,
                        rotationX: 0,
                        duration: 1,
                        ease: "power3.out"
                    }, delay
                );
                
                // Animate child elements
                const childElements = element.querySelectorAll('.circle-btn, .function-item, .external-function-item-simple, .result-item-simple, .curved-function-item');
                if (childElements.length > 0) {
                    contentTL.fromTo(childElements,
                        { 
                            opacity: 0, 
                            y: 30, 
                            scale: 0.8,
                            rotation: 10
                        },
                        {
                            opacity: 1,
                            y: 0,
                            scale: 1,
                            rotation: 0,
                            duration: 0.8,
                            stagger: 0.1,
                            ease: "back.out(1.7)"
                        }, delay + 0.3
                    );
                }
            }
        });
        
        return contentTL;
    }
    
    addInteractiveEnhancements() {
        // Enhanced hover effects for all interactive elements
        const interactiveElements = document.querySelectorAll('.circle-btn, .function-item, .curved-function-item');
        
        interactiveElements.forEach(element => {
            // Mouse enter
            element.addEventListener('mouseenter', () => {
                gsap.to(element, {
                    scale: 1.05,
                    y: -8,
                    duration: 0.3,
                    ease: "power2.out"
                });
                
                const img = element.querySelector('img');
                if (img) {
                    gsap.to(img, {
                        scale: 1.1,
                        rotation: 5,
                        duration: 0.3,
                        ease: "power2.out"
                    });
                }
            });
            
            // Mouse leave
            element.addEventListener('mouseleave', () => {
                gsap.to(element, {
                    scale: 1,
                    y: 0,
                    duration: 0.3,
                    ease: "power2.out"
                });
                
                const img = element.querySelector('img');
                if (img) {
                    gsap.to(img, {
                        scale: 1,
                        rotation: 0,
                        duration: 0.3,
                        ease: "power2.out"
                    });
                }
            });
            
            // Click effect
            element.addEventListener('click', (e) => {
                const ripple = document.createElement('div');
                ripple.style.cssText = `
                    position: absolute;
                    border-radius: 50%;
                    background: rgba(74, 144, 194, 0.3);
                    pointer-events: none;
                    transform: scale(0);
                `;
                
                element.style.position = 'relative';
                element.appendChild(ripple);
                
                const rect = element.getBoundingClientRect();
                const size = Math.max(rect.width, rect.height);
                ripple.style.width = ripple.style.height = size + 'px';
                ripple.style.left = (e.clientX - rect.left - size / 2) + 'px';
                ripple.style.top = (e.clientY - rect.top - size / 2) + 'px';
                
                gsap.to(ripple, {
                    scale: 2,
                    opacity: 0,
                    duration: 0.6,
                    ease: "power2.out",
                    onComplete: () => ripple.remove()
                });
            });
        });
        
        // Add special effects for central hub
        const centralHub = document.querySelector('.central-hub');
        if (centralHub) {
            centralHub.addEventListener('mouseenter', () => {
                gsap.to(centralHub, {
                    scale: 1.05,
                    duration: 0.3,
                    ease: "power2.out"
                });
            });
            
            centralHub.addEventListener('mouseleave', () => {
                gsap.to(centralHub, {
                    scale: 1,
                    duration: 0.3,
                    ease: "power2.out"
                });
            });
        }
    }
    
    startContinuousAnimations() {
        // Float animation for certain elements
        const floatingElements = document.querySelectorAll('.hr-info-box, .central-hub img');
        floatingElements.forEach((element, index) => {
            gsap.to(element, {
                y: '-10px',
                duration: 2 + (index * 0.2),
                ease: "power2.inOut",
                yoyo: true,
                repeat: -1
            });
        });
        
        // Pulse animation for central hub
        const centralBrain = document.querySelector('.central-brain');
        if (centralBrain) {
            gsap.to(centralBrain, {
                scale: 1.05,
                duration: 2,
                ease: "power2.inOut",
                yoyo: true,
                repeat: -1
            });
        }
        
        // Shimmer effect on buttons periodically
        setInterval(() => {
            const randomButtons = document.querySelectorAll('.circle-btn');
            const randomButton = randomButtons[Math.floor(Math.random() * randomButtons.length)];
            if (randomButton) {
                const shimmer = document.createElement('div');
                shimmer.classList.add('shimmer');
                shimmer.style.cssText = `
                    position: absolute;
                    top: 0;
                    left: 0;
                    right: 0;
                    bottom: 0;
                    border-radius: inherit;
                    pointer-events: none;
                `;
                randomButton.style.position = 'relative';
                randomButton.appendChild(shimmer);
                
                setTimeout(() => shimmer.remove(), 2000);
            }
        }, 5000);
    }
    
    // Public methods for external control
    playAnimation(target, animation = 'bounce') {
        switch (animation) {
            case 'bounce':
                gsap.fromTo(target, 
                    { y: 0 },
                    { y: -20, duration: 0.3, yoyo: true, repeat: 1, ease: "power2.out" }
                );
                break;
            case 'pulse':
                gsap.fromTo(target,
                    { scale: 1 },
                    { scale: 1.1, duration: 0.3, yoyo: true, repeat: 1, ease: "power2.out" }
                );
                break;
            case 'glow':
                gsap.to(target, {
                    boxShadow: '0 0 20px rgba(74, 144, 194, 0.6)',
                    duration: 0.3,
                    yoyo: true,
                    repeat: 1,
                    ease: "power2.out"
                });
                break;
        }
    }
    
    reset() {
        gsap.killTweensOf("*");
        this.animatedElements.clear();
        this.isAnimating = false;
    }
}

// Initialize the animation system
document.addEventListener('DOMContentLoaded', () => {
    window.hrAnimationSystem = new HRAnimationSystem();
});

// ===== ADDITIONAL UTILITY FUNCTIONS =====

// Performance monitoring
const performanceMonitor = {
    start: performance.now(),
    
    log(label) {
        console.log(`${label}: ${(performance.now() - this.start).toFixed(2)}ms`);
    },
    
    reset() {
        this.start = performance.now();
    }
};

// Animation debugging (only in development)
if (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') {
    window.debugAnimations = () => {
        const style = document.createElement('style');
        style.textContent = `
            * {
                outline: 1px solid rgba(255, 0, 0, 0.3) !important;
                animation-duration: 5s !important;
            }
        `;
        document.head.appendChild(style);
    };
}

// Accessibility enhancements
const a11yEnhancements = {
    init() {
        // Respect reduced motion preference
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
            gsap.globalTimeline.timeScale(0.1);
        }
        
        // Add focus indicators
        const focusableElements = document.querySelectorAll('.circle-btn, .function-item, .curved-function-item');
        focusableElements.forEach(element => {
            element.setAttribute('tabindex', '0');
            
            element.addEventListener('focus', () => {
                gsap.to(element, {
                    boxShadow: '0 0 0 3px rgba(74, 144, 194, 0.5)',
                    duration: 0.2
                });
            });
            
            element.addEventListener('blur', () => {
                gsap.to(element, {
                    boxShadow: 'none',
                    duration: 0.2
                });
            });
        });
    }
};

// Initialize accessibility enhancements
document.addEventListener('DOMContentLoaded', () => {
    a11yEnhancements.init();
});