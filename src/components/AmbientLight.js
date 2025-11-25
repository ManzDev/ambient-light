import ColorThief from "colorthief";

const colorThief = new ColorThief();

const styles = new CSSStyleSheet();
styles.replaceSync(/* css */`
  :host {
    display: inline-block;
    /* border: 5px solid white; */
    position: relative;
  }

  ::slotted(img) {
    position: relative;
    isolation: isolate;
    z-index: 5;
    /* opacity: 0.25; */
  }

  .colors {
    width: 100%;
    height: 100%;
    position: absolute;
    top: 0;
    left: 0;
    scale: 1.15;

    background: conic-gradient(from 0deg,
      var(--color-1), var(--color-2), var(--color-3),
      var(--color-3), var(--color-2), var(--color-1)
    );

    filter: blur(50px);
    border-radius: 50%;
    /*background:
      radial-gradient(circle 200px at 30% 30%, var(--color-1), transparent),
      radial-gradient(circle 200px at 70% 30%, var(--color-2), transparent),
      radial-gradient(circle 200px at 70% 70%, var(--color-3), transparent),
      radial-gradient(circle 200px at 30% 70%, var(--color-2), transparent);
      */
  }
`);

class AmbientLight extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this.shadowRoot.adoptedStyleSheets.push(styles);
  }

  loadImage() {
    const img = this.querySelector("img");
    let colors = [];

    if (img.complete) {
      colors = colorThief.getPalette(img);
    } else {
      image.addEventListener('load', () => {
        colors = colorThief.getPalette(img);
      });
    }

    const [c1,c2,c3] = colors;
    const gradient = document.createElement("div");
    gradient.classList.add("colors");
    gradient.setAttribute("part", "gradient");
    gradient.style.setProperty("--color-1", `rgb(${c1[0]} ${c1[1]} ${c1[2]})`);
    gradient.style.setProperty("--color-2", `rgb(${c2[0]} ${c2[1]} ${c2[2]})`);
    gradient.style.setProperty("--color-3", `rgb(${c3[0]} ${c3[1]} ${c3[2]})`);

    this.shadowRoot.querySelector(".container").append(gradient);

    gradient.animate({
      rotate: ["0deg", "360deg" ],
      scale: [1, 1.2]
    }, {
      duration: 16_000,
      iterations: Infinity,
      direction: "alternate"
    });
    // console.log(colors); // TODO: DANGER, Async
  }

  connectedCallback() {
    this.render();
    this.loadImage();
  }

  render() {
    this.shadowRoot.setHTMLUnsafe(/* html */`
      <div class="container">
        <slot></slot>
      </div>
    `);
  }
}

customElements.define("ambient-light", AmbientLight);
