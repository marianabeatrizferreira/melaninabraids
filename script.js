
window.addEventListener("load", () => {
  const preloader = document.getElementById("preloader");

  setTimeout(() => {
    preloader.style.opacity = "0";
    preloader.style.pointerEvents = "none";

    setTimeout(() => {
      preloader.style.display = "none";
    }, 400);
  }, 500);
});

const navbar = document.querySelector(".navbar");

window.addEventListener("scroll", () => {
  if (window.scrollY > 50) {
    navbar.classList.add("scrolled");
  } else {
    navbar.classList.remove("scrolled");
  }
});


const revealElements = document.querySelectorAll(".reveal");

const revealObserver = new IntersectionObserver(
  (entries, observer) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("active");
        observer.unobserve(entry.target);
      }
    });
  },
  {
    threshold: 0.15,
  }
);

revealElements.forEach((element) => {
  revealObserver.observe(element);
});


const sections = document.querySelectorAll("section");

const sectionObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
      }
    });
  },
  {
    threshold: 0.12,
  }
);

sections.forEach((section) => {
  sectionObserver.observe(section);
});


const heroTitle = document.querySelector(".hero h2");

if (heroTitle) {
  const originalText = heroTitle.textContent;
  heroTitle.textContent = "";

  let index = 0;

  function typeWriter() {
    if (index < originalText.length) {
      heroTitle.textContent += originalText.charAt(index);
      index++;
      setTimeout(typeWriter, 45);
    }
  }

  typeWriter();
}


const track = document.querySelector(".carousel-track");
const slides = Array.from(document.querySelectorAll(".carousel-slide"));
const nextButton = document.querySelector(".carousel-btn.next");
const prevButton = document.querySelector(".carousel-btn.prev");

if (track && slides.length) {
  let currentIndex = 0;
  let autoPlay;
  let isDragging = false;
  let startPos = 0;
  let currentTranslate = 0;
  let prevTranslate = 0;

  const slidesPerView = () => {
    if (window.innerWidth <= 768) return 1;
    if (window.innerWidth <= 1100) return 2;
    return 3;
  };

  const cloneSlides = () => {
    const cloneCount = slidesPerView();

    const existingClones = track.querySelectorAll(".clone");
    existingClones.forEach((clone) => clone.remove());

    const allOriginalSlides = Array.from(track.querySelectorAll(".carousel-slide:not(.clone)"));

    const firstClones = allOriginalSlides.slice(0, cloneCount).map((slide) => {
      const clone = slide.cloneNode(true);
      clone.classList.add("clone");
      return clone;
    });

    const lastClones = allOriginalSlides.slice(-cloneCount).map((slide) => {
      const clone = slide.cloneNode(true);
      clone.classList.add("clone");
      return clone;
    });

    lastClones.reverse().forEach((clone) => {
      track.insertBefore(clone, track.firstChild);
    });

    firstClones.forEach((clone) => {
      track.appendChild(clone);
    });

    currentIndex = cloneCount;
    updateCarousel(false);
  };

  const getSlideWidth = () => {
    const slide = track.querySelector(".carousel-slide");
    const gap = parseInt(window.getComputedStyle(track).gap) || 0;
    return slide.offsetWidth + gap;
  };

  const updateActiveSlide = () => {
    const allSlides = Array.from(track.querySelectorAll(".carousel-slide"));
    allSlides.forEach((slide) => slide.classList.remove("active"));

    const middleOffset = Math.floor(slidesPerView() / 2);
    const activeIndex = currentIndex + middleOffset;

    if (allSlides[activeIndex]) {
      allSlides[activeIndex].classList.add("active");
    }
  };

  const updateCarousel = (animate = true) => {
    const slideWidth = getSlideWidth();
    currentTranslate = -currentIndex * slideWidth;
    prevTranslate = currentTranslate;

    track.style.transition = animate ? "transform 0.6s ease" : "none";
    track.style.transform = `translateX(${currentTranslate}px)`;

    updateActiveSlide();
  };

  const handleInfiniteLoop = () => {
    const allSlides = Array.from(track.querySelectorAll(".carousel-slide"));
    const originalCount = slides.length;
    const clonesEachSide = slidesPerView();

    if (currentIndex >= originalCount + clonesEachSide) {
      currentIndex = clonesEachSide;
      updateCarousel(false);
    }

    if (currentIndex < clonesEachSide) {
      currentIndex = originalCount + clonesEachSide - 1;
      updateCarousel(false);
    }
  };

  const nextSlide = () => {
    currentIndex++;
    updateCarousel(true);
  };

  const prevSlide = () => {
    currentIndex--;
    updateCarousel(true);
  };

  const startAutoPlay = () => {
    stopAutoPlay();
    autoPlay = setInterval(() => {
      nextSlide();
    }, 2800);
  };

  const stopAutoPlay = () => {
    clearInterval(autoPlay);
  };

  nextButton.addEventListener("click", () => {
    nextSlide();
    startAutoPlay();
  });

  prevButton.addEventListener("click", () => {
    prevSlide();
    startAutoPlay();
  });

  track.addEventListener("transitionend", handleInfiniteLoop);

  const touchStart = (event) => {
    isDragging = true;
    startPos = getPositionX(event);
    stopAutoPlay();
    track.style.transition = "none";
  };

  const touchMove = (event) => {
    if (!isDragging) return;

    const currentPosition = getPositionX(event);
    const diff = currentPosition - startPos;
    currentTranslate = prevTranslate + diff;
    track.style.transform = `translateX(${currentTranslate}px)`;
  };

  const touchEnd = () => {
    if (!isDragging) return;
    isDragging = false;

    const movedBy = currentTranslate - prevTranslate;
    const threshold = 80;

    if (movedBy < -threshold) {
      currentIndex++;
    } else if (movedBy > threshold) {
      currentIndex--;
    }

    updateCarousel(true);
    startAutoPlay();
  };

  const getPositionX = (event) => {
    return event.type.includes("mouse") ? event.pageX : event.touches[0].clientX;
  };

  track.addEventListener("mousedown", touchStart);
  track.addEventListener("mousemove", touchMove);
  track.addEventListener("mouseup", touchEnd);
  track.addEventListener("mouseleave", () => {
    if (isDragging) touchEnd();
  });

  track.addEventListener("touchstart", touchStart, { passive: true });
  track.addEventListener("touchmove", touchMove, { passive: true });
  track.addEventListener("touchend", touchEnd);

  const carousel = document.querySelector(".carousel");

  carousel.addEventListener("mouseenter", stopAutoPlay);
  carousel.addEventListener("mouseleave", startAutoPlay);

  window.addEventListener("resize", () => {
    cloneSlides();
  });

  cloneSlides();
  startAutoPlay();
}