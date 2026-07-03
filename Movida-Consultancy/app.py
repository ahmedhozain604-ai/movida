"""
Movida Consultancy — Visa Consultancy Company Website
Production-ready Flask application.
"""

import os
import re
from datetime import datetime

from dotenv import load_dotenv
from flask import Flask, render_template, request, jsonify
from flask_mail import Mail, Message

# ----------------------------------------------------------------------
# App & Config
# ----------------------------------------------------------------------
load_dotenv()

app = Flask(__name__)

app.config["SECRET_KEY"] = os.getenv("SECRET_KEY", "dev-secret-key")

# Flask-Mail configuration
app.config["MAIL_SERVER"] = os.getenv("MAIL_SERVER", "smtp.gmail.com")
app.config["MAIL_PORT"] = int(os.getenv("MAIL_PORT", 587))
app.config["MAIL_USE_TLS"] = os.getenv("MAIL_USE_TLS", "True") == "True"
app.config["MAIL_USE_SSL"] = os.getenv("MAIL_USE_SSL", "False") == "True"
app.config["MAIL_USERNAME"] = os.getenv("MAIL_USERNAME")
app.config["MAIL_PASSWORD"] = os.getenv("MAIL_PASSWORD")
app.config["MAIL_DEFAULT_SENDER"] = os.getenv("MAIL_DEFAULT_SENDER")

CONTACT_RECEIVER_EMAIL = os.getenv(
    "CONTACT_RECEIVER_EMAIL",
    app.config.get("MAIL_USERNAME") or "info@movidaconsultancy.com",
)

mail = Mail(app)

# ----------------------------------------------------------------------
# Company info — shared context passed to every template
# ----------------------------------------------------------------------
COMPANY = {
    "name": "Movida Consultancy",
    "tagline": "Visa Services",
    "phone_display": "+20 11 54723037",
    "whatsapp": "201154723037",  # digits only, for wa.me links
    # Force the public contact email to the official address so the site always shows it
    "email": "info@movidaconsultancy.com",
    "address_lines": [
        "4 Mabrouk Street",
        "Sanan S, Al-Zaitoun",
        "Cairo, Egypt, 11725",
    ],
    "facebook": "https://www.facebook.com/profile.php?id=61575721230474",
    "instagram": "https://www.instagram.com/movidaconsultancy",
    "tiktok": "https://www.tiktok.com/@movidaconsultancy",
    "year": datetime.now().year,
}

EMAIL_REGEX = re.compile(r"^[^@\s]+@[^@\s]+\.[^@\s]+$")


def is_valid_email(email: str) -> bool:
    return bool(EMAIL_REGEX.match(email or ""))


# ----------------------------------------------------------------------
# Routes
# ----------------------------------------------------------------------
@app.route("/")
def index():
    return render_template("index.html", company=COMPANY)


@app.route("/contact", methods=["POST"])
def contact():
    """Handle the contact form submission (AJAX/JSON)."""
    data = request.get_json(silent=True) or request.form

    name = (data.get("name") or "").strip()
    email = (data.get("email") or "").strip()
    phone = (data.get("phone") or "").strip()
    message = (data.get("message") or "").strip()

    errors = {}
    if len(name) < 2:
        errors["name"] = "Please enter your full name."
    if not is_valid_email(email):
        errors["email"] = "Please enter a valid email address."
    if len(phone) < 6:
        errors["phone"] = "Please enter a valid phone number."
    if len(message) < 10:
        errors["message"] = "Message should be at least 10 characters."

    if errors:
        return jsonify({"success": False, "errors": errors}), 400

    # Attempt to send the email notification. If mail isn't configured
    # (e.g. local dev without SMTP creds), we still return success to the
    # user but log the issue server-side.
    try:
        if app.config["MAIL_USERNAME"] and app.config["MAIL_PASSWORD"]:
            msg = Message(
                subject=f"New Consultation Request from {name}",
                recipients=[CONTACT_RECEIVER_EMAIL],
                body=(
                    f"New contact form submission — Movida Consultancy\n\n"
                    f"Name: {name}\n"
                    f"Email: {email}\n"
                    f"Phone: {phone}\n\n"
                    f"Message:\n{message}\n"
                ),
                reply_to=email,
            )
            mail.send(msg)
        else:
            app.logger.warning(
                "MAIL_USERNAME/MAIL_PASSWORD not configured — skipping email send. "
                "Submission: %s <%s> %s — %s",
                name, email, phone, message,
            )
    except Exception as exc:  # noqa: BLE001
        app.logger.error("Failed to send contact email: %s", exc)
        return jsonify({
            "success": False,
            "errors": {"general": "We could not send your message right now. Please try again later or contact us via WhatsApp."},
        }), 500

    return jsonify({
        "success": True,
        "message": "Thank you! Your message has been sent. Our team will contact you shortly.",
    })


@app.errorhandler(404)
def not_found(_e):
    return render_template("index.html", company=COMPANY), 404


# ----------------------------------------------------------------------
if __name__ == "__main__":
    debug_mode = os.getenv("FLASK_DEBUG", "True") == "True"
    port = int(os.getenv("PORT", 5000))
    app.run(debug=debug_mode, host="0.0.0.0", port=port)
