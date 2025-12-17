
class HRAnimationSystem {
    constructor() {
        this.tl = gsap.timeline();
        this.isAnimating = false;
        this.animatedElements = new Set();
        this.currentTheme = 'light';
        
        this.init();
    }
    
    init() {
        // Wait for DOM and external resources to load
        window.addEventListener('load', () => {
            this.startMainAnimation();
        });
        
        // Initialize GSAP defaults
        this.setupGSAPDefaults();
        
        // Prepare elements for animation
        this.prepareElements();
        
        // Initialize theme system
        this.initThemeSystem();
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
        const svgElements = document.querySelectorAll('.svg-background svg path, .svg-background svg circle, .svg-background svg rect, .svg-background svg ellipse, .svg-background svg polygon, .svg-background svg polyline');
        
        svgElements.forEach(element => {
            // Store original fill and stroke
            const fill = element.getAttribute('fill') || element.style.fill;
            const stroke = element.getAttribute('stroke') || element.style.stroke;
            const strokeWidth = element.getAttribute('stroke-width') || element.style.strokeWidth || '2';
            const clipPath = element.getAttribute('clip-path') || element.style.clipPath;
            
            // Skip elements with clipping paths to avoid visual issues
            if (clipPath) {
                element.classList.add('skip-animation');
                return;
            }
            
            // Store original values
            element.style.setProperty('--original-fill', fill || 'none');
            element.style.setProperty('--original-stroke', stroke || 'none');
            element.style.setProperty('--original-stroke-width', strokeWidth);
            
            // Only animate elements that have fills or strokes
            if (fill && fill !== 'none' && fill !== 'transparent') {
                element.style.fill = 'transparent';
                // Use original stroke for drawing, or the fill color if no stroke
                element.style.stroke = stroke && stroke !== 'none' ? stroke : fill;
                element.style.strokeWidth = strokeWidth;
            } else if (stroke && stroke !== 'none') {
                // For stroke-only elements, keep them as stroke-only
                element.style.stroke = stroke;
                element.style.strokeWidth = strokeWidth;
            } else {
                // Skip elements with neither fill nor stroke
                element.classList.add('skip-animation');
            }
        });
        
        // Handle groups and other elements (excluding foreignObject)
        const svgGroups = document.querySelectorAll('.svg-background svg g');
        svgGroups.forEach(group => {
            const clipPath = group.getAttribute('clip-path') || group.style.clipPath;
            const hasForeignObject = group.querySelector('foreignObject');
            
            // Skip groups with clipping paths or foreignObject elements
            if (clipPath || hasForeignObject) {
                group.classList.add('skip-animation');
                return;
            }
            
            const childElements = group.querySelectorAll('path, circle, rect, ellipse, polygon, polyline');
            childElements.forEach(child => {
                const fill = child.getAttribute('fill') || child.style.fill;
                const stroke = child.getAttribute('stroke') || child.style.stroke;
                const strokeWidth = child.getAttribute('stroke-width') || child.style.strokeWidth || '2';
                const childClipPath = child.getAttribute('clip-path') || child.style.clipPath;
                
                // Skip child elements with clipping paths
                if (childClipPath) {
                    child.classList.add('skip-animation');
                    return;
                }
                
                // Store original values
                child.style.setProperty('--original-fill', fill || 'none');
                child.style.setProperty('--original-stroke', stroke || 'none');
                child.style.setProperty('--original-stroke-width', strokeWidth);
                
                if (fill && fill !== 'none' && fill !== 'transparent') {
                    child.style.fill = 'transparent';
                    child.style.stroke = stroke && stroke !== 'none' ? stroke : fill;
                    child.style.strokeWidth = strokeWidth;
                } else if (stroke && stroke !== 'none') {
                    child.style.stroke = stroke;
                    child.style.strokeWidth = strokeWidth;
                } else {
                    child.classList.add('skip-animation');
                }
            });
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
    

    
    startMainAnimation() {
        const pageWrapper = document.querySelector('.page-wrapper');
        pageWrapper.classList.add('loaded');
        
        const mainTL = gsap.timeline();
        
        // 1. Animate SVG first
        mainTL.add(this.animateSVG(), 0);
        
        // 2. Animate central hub after SVG completes
        mainTL.add(this.animateCentralHub(), ">");
        
        // 3. Animate content sections after central hub starts
        mainTL.add(this.animateContentSections(), ">-0.3");
        
        // 4. Add interactive enhancements
        mainTL.call(() => this.addInteractiveEnhancements(), null, ">-1");
        
    }
    
    animateSVG() {
        const svgTL = gsap.timeline();
        // Only select elements without clipping paths and exclude foreignObject
        const svgElements = document.querySelectorAll('.svg-background svg path:not(.skip-animation), .svg-background svg circle:not(.skip-animation), .svg-background svg rect:not(.skip-animation), .svg-background svg ellipse:not(.skip-animation), .svg-background svg polygon:not(.skip-animation), .svg-background svg polyline:not(.skip-animation)');
        const svgGroups = document.querySelectorAll('.svg-background svg g:not(.skip-animation):not([clip-path])');
        
        // Animate SVG container first
        svgTL.fromTo('.svg-background svg', 
            { opacity: 0, scale: 0.8, rotation: -5 },
            { opacity: 1, scale: 1, rotation: 0, duration: 0.8, ease: "power2.out" }
        );
        
        // Animate all drawable elements with drawing effect (excluding clipped ones)
        svgElements.forEach((element, index) => {
            let pathLength;
            
            // Calculate perimeter/length for different element types
            if (element.tagName === 'path') {
                pathLength = element.getTotalLength?.() || 1000;
            } else if (element.tagName === 'circle') {
                const r = parseFloat(element.getAttribute('r') || 50);
                pathLength = 2 * Math.PI * r;
            } else if (element.tagName === 'rect') {
                const width = parseFloat(element.getAttribute('width') || 100);
                const height = parseFloat(element.getAttribute('height') || 100);
                pathLength = 2 * (width + height);
            } else if (element.tagName === 'ellipse') {
                const rx = parseFloat(element.getAttribute('rx') || 50);
                const ry = parseFloat(element.getAttribute('ry') || 30);
                pathLength = Math.PI * (3 * (rx + ry) - Math.sqrt((3 * rx + ry) * (rx + 3 * ry)));
            } else {
                pathLength = 800; // Default for polygons and other shapes
            }
            
            svgTL.fromTo(element,
                {
                    strokeDasharray: pathLength,
                    strokeDashoffset: pathLength,
                    fill: 'transparent'
                },
                {
                    strokeDashoffset: 0,
                    duration: 0.6,
                    ease: "power2.inOut",
                    onComplete: () => {
                        // Restore element to original state
                        const originalFill = element.style.getPropertyValue('--original-fill');
                        const originalStroke = element.style.getPropertyValue('--original-stroke');
                        const originalStrokeWidth = element.style.getPropertyValue('--original-stroke-width');
                        
                        gsap.to(element, {
                            fill: originalFill === 'none' ? 'none' : originalFill,
                            duration: 0.3,
                            ease: "power2.out",
                            onComplete: () => {
                                // Restore original stroke properties
                                element.style.stroke = originalStroke === 'none' ? 'none' : originalStroke;
                                element.style.strokeWidth = originalStrokeWidth;
                                element.style.strokeDasharray = 'none';
                                element.style.strokeDashoffset = '0';
                            }
                        });
                    }
                }, `-=${Math.min(index * 0.08, 1.2)}`
            );
        });
        
        // For groups with complex content, animate them with drawing effect too
        svgGroups.forEach((group, index) => {
            const childElements = group.querySelectorAll('path:not(.skip-animation), circle:not(.skip-animation), rect:not(.skip-animation), ellipse:not(.skip-animation), polygon:not(.skip-animation), polyline:not(.skip-animation)');
            
            if (childElements.length > 0) {
                childElements.forEach((child, childIndex) => {
                    const pathLength = child.getTotalLength?.() || 600;
                    
                    svgTL.fromTo(child,
                        {
                            strokeDasharray: pathLength,
                            strokeDashoffset: pathLength,
                            fill: 'transparent',
                            opacity: 1
                        },
                        {
                            strokeDashoffset: 0,
                            duration: 0.5,
                            ease: "power2.inOut",
                            onComplete: () => {
                                const originalFill = child.style.getPropertyValue('--original-fill');
                                const originalStroke = child.style.getPropertyValue('--original-stroke');
                                const originalStrokeWidth = child.style.getPropertyValue('--original-stroke-width');
                                
                                gsap.to(child, {
                                    fill: originalFill === 'none' ? 'none' : originalFill,
                                    duration: 0.2,
                                    ease: "power2.out",
                                    onComplete: () => {
                                        child.style.stroke = originalStroke === 'none' ? 'none' : originalStroke;
                                        child.style.strokeWidth = originalStrokeWidth;
                                        child.style.strokeDasharray = 'none';
                                        child.style.strokeDashoffset = '0';
                                    }
                                });
                            }
                        }, `-=${Math.min((index + childIndex) * 0.05, 1)}`
                    );
                });
            } else {
                // For groups without drawable children, use scale animation
                svgTL.fromTo(group,
                    { opacity: 0, scale: 0.8 },
                    { 
                        opacity: 1, 
                        scale: 1, 
                        duration: 0.4, 
                        ease: "back.out(1.7)"
                    }, 
                    `-=${Math.min(index * 0.1, 0.4)}`
                );
            }
        });
        
        // Handle clipped elements separately (excluding foreignObject completely)
        const clippedElements = document.querySelectorAll('.svg-background svg .skip-animation:not([clip-path]) path, .svg-background svg .skip-animation:not([clip-path]) circle, .svg-background svg .skip-animation:not([clip-path]) rect');
        if (clippedElements.length > 0) {
            svgTL.fromTo(clippedElements,
                { opacity: 0 },
                { 
                    opacity: 1, 
                    duration: 0.5, 
                    ease: "power2.out",
                    stagger: 0.05
                }, 0.3
            );
        }
        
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

    // ===== THEME SYSTEM =====
    initThemeSystem() {
        // Check for saved theme preference or default to light
        const savedTheme = localStorage.getItem('hr-theme');
        const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
        const initialTheme = savedTheme || (prefersDark ? 'dark' : 'light');
        
        // Apply initial theme
        this.setTheme(initialTheme, false);
        
        // Set up theme toggle button
        const themeToggle = document.getElementById('themeToggle');
        if (themeToggle) {
            themeToggle.addEventListener('click', () => this.toggleTheme());
        }
        
        // Listen for system theme changes
        window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (e) => {
            if (!localStorage.getItem('hr-theme')) {
                this.setTheme(e.matches ? 'dark' : 'light', true);
            }
        });
    }
    
    toggleTheme() {
        const newTheme = this.currentTheme === 'light' ? 'dark' : 'light';
        this.setTheme(newTheme, true);
    }
    
    setTheme(theme, animate = true) {
        this.currentTheme = theme;
        
        // Store theme preference
        localStorage.setItem('hr-theme', theme);
        
        if (animate) {
            // Smooth transition animation
            const tl = gsap.timeline();
            
            // Fade out
            tl.to('.page-wrapper', { 
                opacity: 0.7, 
                duration: 0.3, 
                ease: "power2.out" 
            });
            
            // Apply theme
            tl.call(() => {
                document.documentElement.setAttribute('data-theme', theme);
                this.updateSVGTheme();
            });
            
            // Fade in with new theme
            tl.to('.page-wrapper', { 
                opacity: 1, 
                duration: 0.4, 
                ease: "power2.out" 
            });
            
            // Animate toggle button
            this.animateToggleButton();
        } else {
            // Immediate theme application
            document.documentElement.setAttribute('data-theme', theme);
            this.updateSVGTheme();
        }
    }
    
    updateSVGTheme() {
        const svgElements = document.querySelectorAll('.svg-background svg path, .svg-background svg circle, .svg-background svg rect, .svg-background svg ellipse, .svg-background svg polygon, .svg-background svg polyline');
        
        svgElements.forEach(element => {
            if (element.classList.contains('skip-animation')) return;
            
            const originalFill = element.style.getPropertyValue('--original-fill');
            const originalStroke = element.style.getPropertyValue('--original-stroke');
            
            if (originalFill && originalFill !== 'none') {
                if (this.currentTheme === 'dark') {
                    // Convert colors for dark theme
                    const darkFill = this.convertToDarkTheme(originalFill);
                    element.setAttribute('fill', darkFill);
                } else {
                    // Restore original colors
                    element.setAttribute('fill', originalFill);
                }
            }
            
            if (originalStroke && originalStroke !== 'none') {
                if (this.currentTheme === 'dark') {
                    const darkStroke = this.convertToDarkTheme(originalStroke);
                    element.setAttribute('stroke', darkStroke);
                } else {
                    element.setAttribute('stroke', originalStroke);
                }
            }
        });
    }
    
    convertToDarkTheme(color) {
        // Enhanced color conversion for dark theme
        const colorMap = {
            '#99CACC': '#7db8e8',    // Light blue to dark blue
            '#2473AB': '#5ba3d4',    // Dark blue to lighter blue
            '#F9AA41': '#f5c564',    // Orange to lighter orange
            '#68B9C4': '#7db8e8',    // Teal to dark blue
            '#FCAD47': '#f5c564',    // Yellow-orange to lighter orange
            '#62B9C5': '#7db8e8',    // Blue-green to dark blue
            '#488BB7': '#5ba3d4',    // Medium blue to lighter blue
            '#1B6FAD': '#5ba3d4',    // Dark blue to lighter blue
            '#F9E5B9': '#4a3a2a',    // Light orange to dark orange
            '#CBEFF3': '#2a4a5a',    // Light blue to dark blue
        };
        
        // Check for exact matches first
        if (colorMap[color]) {
            return colorMap[color];
        }
        
        // Handle RGB and RGBA colors
        if (color.startsWith('rgb')) {
            return this.adjustRGBForDarkTheme(color);
        }
        
        // Handle hex colors
        if (color.startsWith('#')) {
            return this.adjustHexForDarkTheme(color);
        }
        
        // Handle gradients
        if (color.includes('gradient')) {
            return this.convertGradientToDarkTheme(color);
        }
        
        return color; // Return original if no conversion found
    }
    
    adjustRGBForDarkTheme(rgb) {
        // Parse RGB values and adjust for dark theme
        const matches = rgb.match(/rgb\\(([^)]+)\\)/);
        if (!matches) return rgb;
        
        const values = matches[1].split(',').map(v => parseInt(v.trim()));
        
        // Increase brightness for dark backgrounds
        const adjusted = values.map(v => Math.min(255, v + 60));
        
        return `rgb(${adjusted.join(', ')})`;
    }
    
    adjustHexForDarkTheme(hex) {
        // Convert hex to RGB, adjust, and convert back
        const r = parseInt(hex.slice(1, 3), 16);
        const g = parseInt(hex.slice(3, 5), 16);
        const b = parseInt(hex.slice(5, 7), 16);
        
        // Increase brightness
        const adjustedR = Math.min(255, r + 60);
        const adjustedG = Math.min(255, g + 60);
        const adjustedB = Math.min(255, b + 60);
        
        return `#${adjustedR.toString(16).padStart(2, '0')}${adjustedG.toString(16).padStart(2, '0')}${adjustedB.toString(16).padStart(2, '0')}`;
    }
    
    convertGradientToDarkTheme(gradient) {
        // For complex gradients, simplify to solid colors in dark mode
        if (gradient.includes('angular')) {
            return '#5ba3d4'; // Default to primary blue
        }
        if (gradient.includes('radial')) {
            return '#f5c564'; // Default to primary orange
        }
        return gradient;
    }
    
    animateToggleButton() {
        const toggleBtn = document.getElementById('themeToggle');
        if (!toggleBtn) return;
        
        // Button bounce animation
        gsap.fromTo(toggleBtn, 
            { scale: 1, rotation: 0 },
            { 
                scale: 1.2, 
                rotation: 360, 
                duration: 0.6, 
                ease: "back.out(1.7)",
                yoyo: true,
                repeat: 1
            }
        );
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

// ===== MODAL FUNCTIONALITY FOR CIRCLE BUTTONS =====

class ModalManager {
    constructor() {
        this.modal = null;
        this.modalTitle = null;
        this.modalBody = null;
        this.init();
    }
    
    init() {
        document.addEventListener('DOMContentLoaded', () => {
            this.setupModal();
            this.bindEvents();
        });
    }
    
    setupModal() {
        this.modal = new bootstrap.Modal(document.getElementById('detailModal'));
        this.modalTitle = document.getElementById('detailModalLabel');
        this.modalBody = document.getElementById('modalBody');
    }
    
    bindEvents() {
        // Add click event listeners to all circle buttons
        const circleButtons = document.querySelectorAll('.circle-btn');
        circleButtons.forEach(button => {
            button.addEventListener('click', (e) => {
                e.preventDefault();
                this.handleButtonClick(button);
            });
            
            // Add hover effects for better UX
            button.addEventListener('mouseenter', () => {
                button.style.transform = 'scale(1.05)';
                button.style.transition = 'transform 0.3s ease';
            });
            
            button.addEventListener('mouseleave', () => {
                button.style.transform = 'scale(1)';
            });
            
            // Add keyboard navigation
            button.addEventListener('keydown', (e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    this.handleButtonClick(button);
                }
            });
            
            // Make buttons focusable and accessible
            button.setAttribute('tabindex', '0');
            button.setAttribute('role', 'button');
            button.setAttribute('aria-label', button.querySelector('span').textContent);
        });
    }
    
    handleButtonClick(button) {
        const title = button.getAttribute('data-title');
        const content = button.getAttribute('data-content');
        const category = button.getAttribute('data-category');
        
        if (title && content) {
            this.showModal(title, content, category);
        } else {
            console.warn('Button missing required data attributes:', button);
            this.showModal(
                'معلومات غير متوفرة',
                'عذراً، المعلومات حول هذا العنصر غير متوفرة في الوقت الحالي.',
                'info'
            );
        }
    }
    
    showModal(title, content, category = '') {
        // Update modal title
        this.modalTitle.textContent = title;
        
        // Create styled content
        const contentHTML = this.createModalContent(content, category);
        this.modalBody.innerHTML = contentHTML;
        
        // Show the modal
        this.modal.show();
        
        // Add animation to modal content
        gsap.fromTo('.modal-content-inner', 
            { opacity: 0, y: 20 },
            { opacity: 1, y: 0, duration: 0.5, ease: "power2.out" }
        );
    }
    
    createModalContent(content, category) {
        const categoryClass = category === 'external' ? 'text-info' : 'text-warning';
        const categoryIcon = category === 'external' ? 'fas fa-globe' : 'fas fa-building';
        
        return `
            <div class="modal-content-inner">
                <div class="text-center mb-4">
                    <i class="${categoryIcon} ${categoryClass}" style="font-size: 3rem;"></i>
                </div>
                <div class="content-text" style="line-height: 2; font-size: 1.1rem; text-align: justify;">
                    ${content}
                </div>
            </div>
        `;
    }
}

// Initialize modal manager
const modalManager = new ModalManager();

// Initialize accessibility enhancements
document.addEventListener('DOMContentLoaded', () => {
    a11yEnhancements.init();
});