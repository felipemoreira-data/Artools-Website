document.addEventListener('DOMContentLoaded', () => {
    
    // 1. Initialize Smooth Scrolling (Lenis)
    const lenis = new Lenis({
        duration: 1.2,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        direction: 'vertical',
        gestureDirection: 'vertical',
        smooth: true,
        mouseMultiplier: 1.2,
        smoothTouch: false,
        touchMultiplier: 2,
    });

    function raf(time) {
        lenis.raf(time);
        requestAnimationFrame(raf);
    }
    requestAnimationFrame(raf);

    gsap.registerPlugin(ScrollTrigger);

    const video = document.getElementById('hero-video');
    const videoUrl = video.getAttribute('src');

    // 2. Preload Video Blob for High-Performance Scrubbing
    if (videoUrl) {
        fetch(videoUrl)
            .then(res => res.blob())
            .then(blob => {
                video.src = URL.createObjectURL(blob);
                video.load();
                video.addEventListener('loadedmetadata', () => initAnimations(video.duration));
                if (video.readyState >= 1) initAnimations(video.duration);
            })
            .catch(err => {
                console.warn("Blob failed, falling back", err);
                video.addEventListener('loadedmetadata', () => initAnimations(video.duration));
                if (video.readyState >= 1) initAnimations(video.duration);
            });
    }

    // Failsafe: If animations haven't started in 3 seconds, force start
    setTimeout(() => {
        if (!animationsInitialized) {
            console.log("Failsafe: forcing animation start");
            initAnimations(video ? video.duration || 5 : 5);
        }
    }, 3000);

    let animationsInitialized = false;

    function initAnimations(duration) {
        if (animationsInitialized) return;
        animationsInitialized = true;

        // 3. ENTRANCE ANIMATION (Fade In + Blur In)
        const tlEnter = gsap.timeline();
        
        tlEnter.fromTo('.title-line', {
            y: 80,
            opacity: 0,
            filter: "blur(15px)"
        }, {
            y: 0,
            opacity: 1,
            filter: "blur(0px)",
            duration: 1.2,
            stagger: 0.15,
            ease: "power4.out"
        }, 0.2);

        tlEnter.fromTo('.paragraph', {
            y: 40,
            opacity: 0,
            filter: "blur(10px)"
        }, {
            y: 0,
            opacity: 1,
            filter: "blur(0px)",
            duration: 1,
            ease: "power3.out"
        }, 0.6);

        tlEnter.fromTo('.buttons', {
            y: 40,
            opacity: 0,
            filter: "blur(10px)"
        }, {
            y: 0,
            opacity: 1,
            filter: "blur(0px)",
            duration: 1,
            ease: "power3.out"
        }, 0.8);

        gsap.fromTo('#video-container', {
            opacity: 0,
        }, {
            opacity: 1,
            duration: 1.8,
            ease: "power3.out",
            delay: 0.3
        });


        // 4. SCROLL-DRIVEN HERO ANIMATION (Pinned Section)
        let scrollTl = gsap.timeline({
            scrollTrigger: {
                trigger: "#hero-pin",
                start: "top top",
                end: "+=3000", 
                scrub: 0.1, 
                pin: true,  
            }
        });

        // Video Scrubbing Timeline Proxy
        let proxy = { time: 0 };
        let isUpdating = false;

        scrollTl.to(proxy, {
            time: duration - 0.1,
            ease: "none",
            duration: 1, 
            onUpdate: () => {
                if (!isUpdating && video.readyState >= 2) {
                    isUpdating = true;
                    requestAnimationFrame(() => {
                        video.currentTime = proxy.time;
                        isUpdating = false;
                    });
                }
            }
        }, 0);
        
        scrollTl.to('#text-block', {
            y: -120,
            opacity: 0,
            filter: "blur(15px)",
            ease: "power2.inOut",
            duration: 0.5 
        }, 0);

        scrollTl.to('#floating-ring', {
            y: 200,
            scale: 1.2,
            opacity: 0,
            ease: "power1.inOut",
            duration: 0.8
        }, 0);

        // 5. SECOND FOLD (Features Section) ANIMATIONS
        const featuresTl = gsap.timeline({
            scrollTrigger: {
                trigger: "#features-section",
                start: "top 75%", 
                end: "top 20%",
                toggleActions: "play none none reverse" 
            }
        });

        featuresTl.fromTo('.feature-bg-word', {
            x: -100,
            opacity: 0,
            filter: "blur(20px)"
        }, {
            x: 0,
            opacity: 1,
            filter: "blur(0px)",
            duration: 1.5,
            ease: "power2.out"
        }, 0);

        featuresTl.fromTo('.feature-title', {
            y: 50,
            opacity: 0,
            filter: "blur(10px)"
        }, {
            y: 0,
            opacity: 1,
            filter: "blur(0px)",
            duration: 1,
            stagger: 0.1,
            ease: "power3.out"
        }, 0.2);

        featuresTl.fromTo('.feature-card', {
            x: -40,
            opacity: 0,
            filter: "blur(15px)"
        }, {
            x: 0,
            opacity: 1,
            filter: "blur(0px)",
            duration: 1.2,
            ease: "power3.out"
        }, 0.3);

        featuresTl.fromTo('.feature-item', {
            x: 40,
            opacity: 0,
            filter: "blur(10px)"
        }, {
            x: 0,
            opacity: 1,
            filter: "blur(0px)",
            duration: 1,
            stagger: 0.15,
            ease: "power3.out"
        }, 0.5);

        // 5.5. FEATURE TOPICS ACTIVE STATE TRACKING
        const featureItems = document.querySelectorAll('.feature-item');
        const progressLine = document.getElementById('feature-progress-line');
        
        featureItems.forEach((item, index) => {
            ScrollTrigger.create({
                trigger: item,
                start: "top 65%",
                end: "bottom 35%",
                onEnter: () => {
                    featureItems.forEach(i => i.classList.remove('active'));
                    item.classList.add('active');
                    const targetHeight = item.offsetTop + (item.offsetHeight / 2);
                    gsap.to(progressLine, { height: targetHeight, duration: 0.8, ease: "expo.out" });
                },
                onEnterBack: () => {
                    featureItems.forEach(i => i.classList.remove('active'));
                    item.classList.add('active');
                    const targetHeight = item.offsetTop + (item.offsetHeight / 2);
                    gsap.to(progressLine, { height: targetHeight, duration: 0.8, ease: "expo.out" });
                }
            });
        });


        // 6. THIRD FOLD (Testimonials Section) ANIMATIONS
        const testimonialsTl = gsap.timeline({
            scrollTrigger: {
                trigger: "#testimonials-section",
                start: "top 75%",
                end: "top 20%",
                toggleActions: "play none none reverse"
            }
        });

        testimonialsTl.fromTo('.testimonials-bg-word', {
            x: 100,
            opacity: 0,
            filter: "blur(20px)"
        }, {
            x: 0,
            opacity: 1,
            filter: "blur(0px)",
            duration: 1.5,
            ease: "power2.out"
        }, 0);

        testimonialsTl.fromTo('.testimonial-title', {
            y: 50,
            opacity: 0,
            filter: "blur(10px)"
        }, {
            y: 0,
            opacity: 1,
            filter: "blur(0px)",
            duration: 1,
            ease: "power3.out"
        }, 0.2);

        testimonialsTl.fromTo('.testimonial-subtitle', {
            y: 30,
            opacity: 0,
            filter: "blur(10px)"
        }, {
            y: 0,
            opacity: 1,
            filter: "blur(0px)",
            duration: 1,
            ease: "power3.out"
        }, 0.4);

        testimonialsTl.fromTo('.testimonial-card', {
            y: 60,
            opacity: 0,
            filter: "blur(15px)"
        }, {
            y: 0,
            opacity: 1,
            filter: "blur(0px)",
            duration: 1,
            stagger: 0.1,
            ease: "power3.out"
        }, 0.6);


        // 7. CYCLIC SLIDER LOGIC
        const track = document.querySelector('.testimonial-track');
        const cards = gsap.utils.toArray('.testimonial-card');
        const nextBtn = document.getElementById('next-testimonial');
        const prevBtn = document.getElementById('prev-testimonial');

        let isAnimating = false;

        function getMoveAmount() {
            if (!cards.length) return 0;
            const cardWidth = cards[0].offsetWidth;
            const gap = parseInt(window.getComputedStyle(track).gap) || 0;
            return cardWidth + gap;
        }

        function moveSlider(direction) {
            if (isAnimating || !track) return;
            isAnimating = true;

            const moveAmount = getMoveAmount();

            if (direction === 1) {
                gsap.to(track, {
                    x: `-=${moveAmount}`,
                    duration: 0.8,
                    ease: "expo.inOut",
                    onComplete: () => {
                        track.appendChild(track.firstElementChild);
                        gsap.set(track, { x: 0 });
                        isAnimating = false;
                    }
                });
            } else {
                track.prepend(track.lastElementChild);
                gsap.set(track, { x: `-=${moveAmount}` });
                gsap.to(track, {
                    x: 0,
                    duration: 0.8,
                    ease: "expo.inOut",
                    onComplete: () => {
                        isAnimating = false;
                    }
                });
            }
        }

        if (nextBtn) nextBtn.addEventListener('click', () => moveSlider(1));
        if (prevBtn) prevBtn.addEventListener('click', () => moveSlider(-1));

        // 8. FINAL CTA ANIMATIONS
        gsap.fromTo('#cta-card', {
            scale: 0.8,
            opacity: 0,
            filter: "blur(20px)"
        }, {
            scale: 1,
            opacity: 1,
            filter: "blur(0px)",
            duration: 1.5,
            ease: "power4.out",
            scrollTrigger: {
                trigger: "#final-cta-section",
                start: "top 60%",
                toggleActions: "play none none reverse"
            }
        });

        // 9. HEADER & SCROLL INDICATOR LOGIC
        
        window.addEventListener('scroll', () => {
            const header = document.getElementById('main-header');
            if (header) {
                if (window.scrollY > 80) {
                    header.classList.add('scrolled');
                } else {
                    header.classList.remove('scrolled');
                }
            }
        });

        gsap.to('#scroll-dot', {
            y: 128 - 32, 
            ease: "none",
            scrollTrigger: {
                trigger: "body",
                start: "top top",
                end: "bottom bottom",
                scrub: 0.1,
                onUpdate: (self) => {
                    const totalSections = 4;
                    const progress = self.progress;
                    const sectionNum = Math.min(totalSections, Math.ceil(progress * totalSections) || 1);
                    const scrollNumEl = document.getElementById('scroll-num');
                    if (scrollNumEl) scrollNumEl.innerText = `0${sectionNum}`;
                }
            }
        });

        // 10. PREMIUM REFINEMENTS (Cursor, Parallax, Tilt)

        // Custom Cursor Logic with Mobile Detection
        const isTouchDevice = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
        const cursor = document.getElementById('custom-cursor');
        const follower = document.getElementById('cursor-follower');
        
        if (!isTouchDevice && cursor && follower) {
            document.addEventListener('mousemove', (e) => {
                gsap.to(cursor, { x: e.clientX, y: e.clientY, duration: 0, ease: "none" });
                gsap.to(follower, { x: e.clientX, y: e.clientY, duration: 0.5, ease: "power2.out" });
            });

            document.querySelectorAll('button, a, .cursor-pointer, .feature-card, .testimonial-card').forEach(el => {
                el.addEventListener('mouseenter', () => document.body.classList.add('cursor-hover'));
                el.addEventListener('mouseleave', () => document.body.classList.remove('cursor-hover'));
            });
        } else if (cursor && follower) {
            cursor.style.display = 'none';
            follower.style.display = 'none';
            document.body.style.cursor = 'auto';
        }

        // Background Parallax
        gsap.to('.feature-bg-word', {
            y: 150,
            ease: "none",
            scrollTrigger: {
                trigger: "#features-section",
                start: "top bottom",
                end: "bottom top",
                scrub: true
            }
        });

        gsap.to('.testimonials-bg-word', {
            y: 100,
            x: -50,
            ease: "none",
            scrollTrigger: {
                trigger: "#testimonials-section",
                start: "top bottom",
                end: "bottom top",
                scrub: true
            }
        });

        // 3D Tilt Effect
        const tiltCard = document.querySelector('.feature-card');
        if (tiltCard && !isTouchDevice) {
            tiltCard.addEventListener('mousemove', (e) => {
                const rect = tiltCard.getBoundingClientRect();
                const x = e.clientX - rect.left;
                const y = e.clientY - rect.top;
                const centerX = rect.width / 2;
                const centerY = rect.height / 2;
                const rotateX = (y - centerY) / 20;
                const rotateY = (centerX - x) / 20;
                
                gsap.to(tiltCard.querySelector('.relative'), {
                    rotateX: rotateX,
                    rotateY: rotateY,
                    scale: 1.02,
                    duration: 0.5,
                    ease: "power2.out"
                });
            });

            tiltCard.addEventListener('mouseleave', () => {
                gsap.to(tiltCard.querySelector('.relative'), {
                    rotateX: 0,
                    rotateY: 0,
                    scale: 1,
                    duration: 0.8,
                    ease: "elastic.out(1, 0.5)"
                });
            });
        }
    }
});
