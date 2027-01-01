// The sprout loader. It appears only when work takes a noticeable time, so quick taps never flash.
const DELAY = 250;
let waiting = 0;

export async function busy(work, text = "Watering the garden…") {
  const loader = document.getElementById("loader");
  const timer = setTimeout(() => {
    loader.querySelector("p").textContent = text;
    loader.hidden = false;
  }, DELAY);
  waiting += 1;
  try {
    return await work;
  } finally {
    clearTimeout(timer);
    if (--waiting === 0) loader.hidden = true;
  }
}
