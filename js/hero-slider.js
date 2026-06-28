(function () {
  const slider = document.querySelector(".hero-slider");
  if (!slider) return;

  const track = slider.querySelector(".hero-slider__track");
  const slides = slider.querySelectorAll(".hero-slide");
  const prevBtn = slider.querySelector(".hero-slider__nav--prev");
  const nextBtn = slider.querySelector(".hero-slider__nav--next");
  const dotsContainer = slider.querySelector(".hero-slider__dots");
  const progressBar = slider.querySelector(".hero-slider__progress");
  const counterCurrent = slider.querySelector(".hero-slider__counter-current");
  const counterTotal = slider.querySelector(".hero-slider__counter-total");

  const AUTO_INTERVAL = 7000;
  const SLIDE_DURATION = 900;
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  let currentIndex = 0;
  let autoTimer = null;

  if (counterTotal) {
    counterTotal.textContent = String(slides.length).padStart(2, "0");
  }

  slides.forEach(function (_, index) {
    const dot = document.createElement("button");
    dot.type = "button";
    dot.className = "hero-slider__dot" + (index === 0 ? " hero-slider__dot--active" : "");
    dot.setAttribute("role", "tab");
    dot.setAttribute("aria-label", "Slide " + (index + 1));
    dot.setAttribute("aria-selected", index === 0 ? "true" : "false");
    dot.dataset.index = String(index);
    dotsContainer.appendChild(dot);
  });

  const dots = dotsContainer.querySelectorAll(".hero-slider__dot");

  function isWrapTransition(from, to, total) {
    return (
      (from === total - 1 && to === 0) ||
      (from === 0 && to === total - 1)
    );
  }

  function resetProgress() {
    if (!progressBar || reducedMotion) return;

    progressBar.style.transition = "none";
    progressBar.style.width = "0%";
    progressBar.offsetHeight;
    progressBar.style.transition = "width " + AUTO_INTERVAL + "ms linear";
    progressBar.style.width = "100%";
  }

  function stopProgress() {
    if (!progressBar) return;
    progressBar.style.transition = "none";
  }

  function goTo(index, animate) {
    const total = slides.length;
    const nextIndex = ((index % total) + total) % total;
    const shouldAnimate =
      animate &&
      !reducedMotion &&
      !isWrapTransition(currentIndex, nextIndex, total);

    if (shouldAnimate) {
      track.style.transition =
        "transform " + SLIDE_DURATION + "ms cubic-bezier(0.4, 0, 0.2, 1)";
    } else {
      track.style.transition = "none";
    }

    currentIndex = nextIndex;
    track.style.transform = "translate3d(-" + currentIndex * 100 + "%, 0, 0)";

    if (!shouldAnimate) {
      track.offsetHeight;
    }

    updateSlides();
    resetProgress();
  }

  function updateSlides() {
    slides.forEach(function (slide, i) {
      const active = i === currentIndex;
      slide.classList.toggle("hero-slide--active", active);
      slide.setAttribute("aria-hidden", active ? "false" : "true");
    });

    dots.forEach(function (dot, i) {
      const active = i === currentIndex;
      dot.classList.toggle("hero-slider__dot--active", active);
      dot.setAttribute("aria-selected", active ? "true" : "false");
    });

    if (counterCurrent) {
      counterCurrent.textContent = String(currentIndex + 1).padStart(2, "0");
    }
  }

  function nextSlide() {
    goTo(currentIndex + 1, true);
  }

  function prevSlide() {
    goTo(currentIndex - 1, true);
  }

  function startAutoPlay() {
    stopAutoPlay();
    resetProgress();
    autoTimer = setInterval(nextSlide, AUTO_INTERVAL);
  }

  function stopAutoPlay() {
    if (autoTimer) {
      clearInterval(autoTimer);
      autoTimer = null;
    }
    stopProgress();
  }

  prevBtn.addEventListener("click", function () {
    prevSlide();
    startAutoPlay();
  });

  nextBtn.addEventListener("click", function () {
    nextSlide();
    startAutoPlay();
  });

  dotsContainer.addEventListener("click", function (e) {
    const dot = e.target.closest(".hero-slider__dot");
    if (!dot) return;
    goTo(Number(dot.dataset.index), true);
    startAutoPlay();
  });

  slider.addEventListener("mouseenter", stopAutoPlay);
  slider.addEventListener("mouseleave", startAutoPlay);

  slider.addEventListener("keydown", function (e) {
    if (e.key === "ArrowLeft") {
      prevSlide();
      startAutoPlay();
    }
    if (e.key === "ArrowRight") {
      nextSlide();
      startAutoPlay();
    }
  });

  goTo(0, false);
  startAutoPlay();
})();
