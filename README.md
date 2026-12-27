# miguelricano.me

Personal site of Miguel Ricaño, senior full-stack engineer and Shopify expert for hire.

Plain HTML, CSS and JavaScript. No build step and no dependencies.

**Live:** https://miguelricano.me

## Run it locally

```bash
git clone https://github.com/mricanho/Portfolio.git
cd Portfolio
python3 -m http.server 8000
```

Then open http://localhost:8000. Use a local server instead of opening `index.html` directly, because the logos load from `assets/logos.svg`.

## Where things are

| Path | What it holds |
| --- | --- |
| `index.html` | All the content |
| `css/style.css` | Styles, grouped by section |
| `js/main.js` | Animations, tabs, before/after line and contact form |
| `assets/` | Fonts, logos, photo and social image |
| `dist/assets/Resume.pdf` | The résumé that the site links to |

Animations respect the visitor's "reduce motion" setting. The contact form sends the brief through Formspree (the endpoint is the form's `action` in `index.html`).

When you change `css/style.css` or `js/main.js`, change the `?v=` value on both links in `index.html`, so returning visitors don't get a cached copy.

## Author

[GitHub](https://github.com/mricanho) · [LinkedIn](https://www.linkedin.com/in/mricanho/)

[MIT](LICENSE) licensed. Company logos belong to their owners.
