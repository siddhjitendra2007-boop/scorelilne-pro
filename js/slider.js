// Auto Scroll Sliders

const sliders = document.querySelectorAll(".slider");

sliders.forEach((slider) => {

    let direction = 1;

    setInterval(() => {

        slider.scrollLeft += 320 * direction;

        if (slider.scrollLeft + slider.clientWidth >= slider.scrollWidth) {
            direction = -1;
        }

        if (slider.scrollLeft <= 0) {
            direction = 1;
        }

    }, 3000);

});