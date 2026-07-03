# Movida Consultancy — Website

A premium, production-ready company website for **Movida Consultancy**, a visa
consultation company. Built with Flask (backend) and Bootstrap 5 + vanilla JS
(frontend), in a luxury navy-and-gold visual style.

## Tech Stack

**Backend**
- Python 3.12
- Flask
- Flask-Mail
- Jinja2 (templating, included with Flask)
- python-dotenv

**Frontend**
- HTML5 / CSS3
- Vanilla JavaScript (ES6)
- Bootstrap 5
- AOS (Animate On Scroll)
- Font Awesome 6
- Google Fonts — Poppins & Playfair Display

## Project Structure

```
Movida-Consultancy/
│
├── app.py                  # Flask application & routes
├── requirements.txt        # Python dependencies
├── .env                    # Environment variables (edit before running)
├── README.md
│
├── static/
│   ├── css/
│   │   ├── style.css       # Core design system & components
│   │   └── responsive.css  # Breakpoint / mobile adjustments
│   ├── js/
│   │   └── main.js         # Navbar, AOS, counters, contact form logic
│   ├── images/
│   │   ├── logo.png        # Company logo
│   │   └── hero.jpg        # Hero background image
│   └── icons/
│
├── templates/
│   ├── base.html           # Shared layout (navbar, footer, meta tags)
│   └── index.html          # Home page (all sections)
│
└── assets/                 # Extra design assets (optional)
```

## Setup & Run

1. **Create a virtual environment** (recommended)
   ```bash
   python3.12 -m venv venv
   source venv/bin/activate      # macOS / Linux
   venv\Scripts\activate         # Windows
   ```

2. **Install dependencies**
   ```bash
   pip install -r requirements.txt
   ```

3. **Configure environment variables**

   Edit the `.env` file with your real values:
   ```
   SECRET_KEY=replace-with-a-strong-random-key
   MAIL_SERVER=smtp.gmail.com
   MAIL_PORT=587
   MAIL_USE_TLS=True
   MAIL_USERNAME=your-email@gmail.com
   MAIL_PASSWORD=your-app-password
   MAIL_DEFAULT_SENDER=your-email@gmail.com
   CONTACT_RECEIVER_EMAIL=info@movidaconsultancy.com
   ```

   > For Gmail, enable 2‑Factor Authentication and create an **App Password**
   > at https://myaccount.google.com/apppasswords — do not use your normal
   > account password.

   If mail credentials are left blank, the contact form will still work and
   return a success response, but the email itself won't be sent (the
   submission is logged to the console instead) — useful for local testing.

4. **Run the app locally**
   ```bash
   python app.py
   ```

5. Open your browser at **http://localhost:5000**

---

## Deploy on Railway

1. Push the repo to GitHub.
2. Create a new Railway project and connect your GitHub repo.
3. Railway auto-detects the Python app and installs dependencies from `requirements.txt`.
4. Add the following environment variables in Railway:
   - `SECRET_KEY`
   - `MAIL_SERVER`
   - `MAIL_PORT`
   - `MAIL_USE_TLS`
   - `MAIL_USE_SSL`
   - `MAIL_USERNAME`
   - `MAIL_PASSWORD`
   - `MAIL_DEFAULT_SENDER`
   - `CONTACT_RECEIVER_EMAIL`
5. Railway sets `PORT` automatically; the app already reads `PORT` from environment.

## Features

- Fully responsive design (desktop, laptop, tablet, mobile)
- Sticky/glassmorphism navbar with scroll-based styling
- Animated hero section with stats counters
- About, Why Choose Us, Our Process, FAQ, Contact & Map sections
- AJAX contact form with server-side + client-side validation
- Flask-Mail email delivery on form submission
- AOS scroll animations (fade up/left/right, zoom in)
- Floating WhatsApp button & Back-to-Top button
- SEO-ready meta tags (Open Graph, Twitter Cards, favicon)
- Accessible: visible focus states, semantic HTML, reduced-motion support
- Lazy-loaded images for performance

## Customization

- **Colors**: edit the CSS custom properties at the top of `static/css/style.css`
  (`--navy`, `--gold`, `--white`, `--light-gray`).
- **Content**: edit `templates/index.html` directly — text, FAQs, stats, etc.
- **Company info** (address, phone, social links): edit the `COMPANY` dict in
  `app.py` — it's passed to every template as `company`.
- **Google Map**: replace the `src` in the `<iframe>` inside the map section of
  `templates/index.html` with your own embed URL if the address changes.

## Notes

- Logo file: `static/images/logo.png`
- Hero background: `static/images/hero.jpg`
- The contact endpoint (`POST /contact`) accepts and returns JSON — the form
  uses `fetch()` from `main.js` to submit without a page reload.

---

© 2025 Movida Consultancy. All Rights Reserved.
