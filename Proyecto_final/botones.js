/*Para desplazar las imagenes del hero*/

let index = 0;
const slider = document.querySelector(".hero-slider");
const totalHeroSlides = 3;

function nextHeroSlide() {
  index = (index + 1) % totalHeroSlides;
  slider.style.transform = `translateX(-${index * 100}%)`;
}

setInterval(nextHeroSlide, 4000);
/*para las flechas*/

let currentSlide = 0;

const productGrid = document.getElementById("productGrid");

const totalSlides = 3; 

function nextSlide(){
  currentSlide = (currentSlide + 1) % totalSlides;
  updateCarousel();
}

function prevSlide(){
  currentSlide = (currentSlide - 1 + totalSlides) % totalSlides;
  updateCarousel();
}

function updateCarousel(){
  productGrid.style.transform =
    `translateX(-${currentSlide * 100}%)`;
}