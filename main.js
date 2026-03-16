import './style.css'
import Lenis from 'lenis'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

// Smooth Scrolling with Lenis
const lenis = new Lenis({
  duration: 1.2,
  easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
  direction: 'vertical',
  gestureDirection: 'vertical',
  smooth: true,
  mouseMultiplier: 1,
  smoothTouch: false,
  touchMultiplier: 2,
  infinite: false,
})

function raf(time) {
  lenis.raf(time)
  requestAnimationFrame(raf)
}

requestAnimationFrame(raf)

// Update ScrollTrigger on Lenis scroll
lenis.on('scroll', ScrollTrigger.update)

gsap.ticker.add((time) => {
  lenis.raf(time * 1000)
})

gsap.ticker.lagSmoothing(0, 0)

// Custom Cursor Logic
const cursor = document.querySelector('.cursor')
const cursorFollower = document.querySelector('.cursor-follower')
let mouseX = 0, mouseY = 0, followerX = 0, followerY = 0

document.addEventListener('mousemove', (e) => {
  mouseX = e.clientX
  mouseY = e.clientY
  
  gsap.to(cursor, {
    x: mouseX,
    y: mouseY,
    duration: 0.1,
    ease: "power2.out"
  })
})

gsap.ticker.add(() => {
  followerX += (mouseX - followerX) * 0.15
  followerY += (mouseY - followerY) * 0.15
  gsap.set(cursorFollower, { x: followerX, y: followerY })
})

// Hover effects for cursor
const hoverElements = document.querySelectorAll('a, .work-item, .menu-btn')
hoverElements.forEach(el => {
  el.addEventListener('mouseenter', () => {
    cursor.classList.add('hovered')
    cursorFollower.classList.add('hovered')
  })
  el.addEventListener('mouseleave', () => {
    cursor.classList.remove('hovered')
    cursorFollower.classList.remove('hovered')
  })
})

// === Animations ===

// Hero Animation
const heroTimeline = gsap.timeline()

heroTimeline.from('.line', {
  y: 100,
  opacity: 0,
  duration: 1.2,
  stagger: 0.15,
  ease: "power4.out",
  delay: 0.2
})
.from('.hero-subtitle', {
  y: 30,
  opacity: 0,
  duration: 1,
  ease: "power3.out"
}, "-=0.8")

// Parallax Hero Image
gsap.to('.hero-image', {
  yPercent: 20,
  ease: "none",
  scrollTrigger: {
    trigger: '.hero',
    start: "top top",
    end: "bottom top",
    scrub: true
  }
})

// Intro Text Reveal
const splitText = document.querySelector('.intro-headline')
if (splitText) {
  // Simple word splitting for reveal effect (simulating SplitText)
  const text = splitText.innerText;
  splitText.innerHTML = text.split(' ').map(word => `<span style="display:inline-block; overflow:hidden;"><span class="word" style="display:inline-block">${word}</span></span>`).join(' ')
  
  gsap.from('.intro-headline .word', {
    y: "120%",
    duration: 1,
    stagger: 0.05,
    ease: "power4.out",
    scrollTrigger: {
      trigger: '.intro',
      start: "top 80%",
    }
  })
}

// Work Items Hover Preview
const workItems = document.querySelectorAll('.work-item')
const previewBox = document.querySelector('.work-preview')
const previewImg = previewBox.querySelector('img')

workItems.forEach(item => {
  item.addEventListener('mouseenter', (e) => {
    const imgUrl = item.getAttribute('data-image')
    previewImg.src = imgUrl
    
    gsap.to(previewBox, {
      scale: 1,
      opacity: 1,
      duration: 0.4,
      ease: "power3.out"
    })
  })
  
  item.addEventListener('mousemove', (e) => {
    gsap.to(previewBox, {
      x: e.clientX + 24,
      y: e.clientY + 24,
      duration: 0.25,
      ease: "power2.out"
    })
  })
  
  item.addEventListener('mouseleave', () => {
    gsap.to(previewBox, {
      scale: 0,
      opacity: 0,
      duration: 0.4,
      ease: "power3.in"
    })
  })
})

// === Magnetic Elements ===
const magneticElements = document.querySelectorAll('.magnetic, .magnetic-tight')

magneticElements.forEach(item => {
  item.addEventListener('mousemove', (e) => {
    const bound = item.getBoundingClientRect()
    const x = e.clientX - bound.left - bound.width / 2
    const y = e.clientY - bound.top - bound.height / 2
    
    // Different pull strength depending on the class
    const pull = item.classList.contains('magnetic-tight') ? 0.3 : 0.6
    
    gsap.to(item, {
      x: x * pull,
      y: y * pull,
      duration: 1,
      ease: "power3.out"
    })
  })
  
  item.addEventListener('mouseleave', () => {
    gsap.to(item, {
      x: 0,
      y: 0,
      duration: 1,
      ease: "elastic.out(1, 0.3)"
    })
  })
})

// === Playground Grid Setup ===
const gridArea = document.getElementById('interactive-grid')
if (gridArea) {
  // Create 100 cells (20 cols x 5 rows)
  for (let i = 0; i < 100; i++) {
    const cell = document.createElement('div')
    cell.classList.add('grid-cell')
    gridArea.appendChild(cell)
  }
}

// === Service-item cursor-following glow ===
const serviceItemsGlow = document.querySelectorAll('.service-item')
serviceItemsGlow.forEach(item => {
  item.addEventListener('mousemove', (e) => {
    const rect = item.getBoundingClientRect()
    const x = ((e.clientX - rect.left) / rect.width) * 100
    const y = ((e.clientY - rect.top) / rect.height) * 100
    item.style.setProperty('--x', `${x}%`)
    item.style.setProperty('--y', `${y}%`)
    item.classList.add('hover-glow')
  })

  item.addEventListener('mouseleave', () => {
    item.classList.remove('hover-glow')
  })
})

// === Testimonials: auto-rotate carousel + tilt-on-hover ===
const carousel = document.querySelector('.test-carousel')
const testimonials = gsap.utils.toArray('.testimonial')
if (testimonials.length) {
  let tIndex = 0
  function showTestimonial(i) {
    testimonials.forEach((t, idx) => {
      t.classList.toggle('active', idx === i)
    })
  }

  showTestimonial(0)
  let tTimer = setInterval(() => {
    tIndex = (tIndex + 1) % testimonials.length
    showTestimonial(tIndex)
  }, 4500)

  if (carousel) {
    carousel.addEventListener('mouseenter', () => clearInterval(tTimer))
    carousel.addEventListener('mouseleave', () => {
      clearInterval(tTimer)
      tTimer = setInterval(() => {
        tIndex = (tIndex + 1) % testimonials.length
        showTestimonial(tIndex)
      }, 4500)
    })
  }

  testimonials.forEach(t => {
    t.addEventListener('mousemove', (e) => {
      const r = t.getBoundingClientRect()
      const px = (e.clientX - r.left) / r.width
      const py = (e.clientY - r.top) / r.height
      const ry = (px - 0.5) * 12
      const rx = (py - 0.5) * -8
      gsap.to(t, { rotationY: ry, rotationX: rx, duration: 0.28, transformPerspective: 800 })
    })

    t.addEventListener('mouseleave', () => {
      gsap.to(t, { rotationX: 0, rotationY: 0, duration: 0.6, ease: 'elastic.out(1,0.7)' })
    })
  })
}

// === Varied Section Overlap Animations (Noomo Style) ===
const sections = gsap.utils.toArray('.section')

sections.forEach((section, index) => {
  if (index === sections.length - 1) return // Skip the last footer/contact section
  
  const tl = gsap.timeline({
    scrollTrigger: {
      trigger: section,
      start: "bottom bottom",
      end: "bottom top",
      scrub: 1,
      pin: true,
      pinSpacing: false
    }
  })

  // Vary the animation based on the panel class added in HTML
  if (section.classList.contains('panel-horizontal')) {
    // Moves off to the left while scaling down
    tl.to(section, { xPercent: -50, scale: 0.8, opacity: 0, ease: "power1.inOut" })
  } else if (section.classList.contains('panel-clip')) {
    // Clips out from the center
    tl.to(section, { clipPath: "circle(0% at 50% 50%)", ease: "none" })
  } else if (section.classList.contains('panel-scale')) {
    // Extreme scale down into oblivion
    tl.to(section, { scale: 0.1, rotation: 15, opacity: 0, ease: "power2.in" })
  } else {
    // Default push down standard effect
    tl.to(section, { yPercent: -15, scale: 0.95, opacity: 0.1, ease: "none" })
  }
})
