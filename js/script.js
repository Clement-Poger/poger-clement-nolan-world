const carousel = document.getElementById("carousel");

carousel.addEventListener("wheel", (e) => {
  if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
    e.preventDefault();
    carousel.scrollBy({
      left: e.deltaY,
      behavior: "smooth"
    });
  }
}, { passive: false });
