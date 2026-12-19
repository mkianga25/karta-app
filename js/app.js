/* =========================================
   KARTA-APP — MOTEUR D'INVITATION INTERACTIF
   ========================================= */

document.addEventListener("DOMContentLoaded", () => {
  const params = new URLSearchParams(window.location.search);

  // 1. GESTION DU THÈME (URL ou défaut)
  const initialTheme = params.get("theme") || WEDDING_CONFIG.defaultTheme;
  applyTheme(initialTheme);

  const themeSwitcher = document.getElementById("theme-switcher");
  if (themeSwitcher) {
    themeSwitcher.value = initialTheme;
    themeSwitcher.addEventListener("change", (e) => {
      applyTheme(e.target.value);
    });
  }

  // 2. IDENTIFICATION DE L'INVITÉ
  const guestId = params.get("guest") || "demo";
  const guest = WEDDING_CONFIG.guests[guestId] || WEDDING_CONFIG.defaultGuest;

  document.getElementById("envelope-guest-name").textContent = guest.name;
  document.getElementById("welcome-guest-name").textContent = guest.name;
  document.getElementById("ticket-guest-name").textContent = guest.name;
  document.getElementById("ticket-table").textContent = guest.table;
  document.getElementById("ticket-seats").textContent =
    guest.seats > 1 ? `${guest.seats} places` : "1 place";

  // 3. INJECTION DES DONNÉES DU MARIAGE
  document.getElementById("seal-monogram").textContent = WEDDING_CONFIG.monogram;
  document.getElementById("couple-title").textContent = WEDDING_CONFIG.couple.fullTitle;
  document.getElementById("couple-tagline").textContent = WEDDING_CONFIG.couple.tagline;
  document.getElementById("event-date-label").textContent = WEDDING_CONFIG.dateLabel;
  document.getElementById("hero-photo").src = WEDDING_CONFIG.heroImage;

  // Programme
  const scheduleContainer = document.getElementById("schedule-list");
  scheduleContainer.innerHTML = WEDDING_CONFIG.schedule
    .map(
      (item) => `
      <div class="bg-card rounded-xl p-4 flex items-start gap-4">
        <div class="px-3 py-1 rounded-lg text-xs font-semibold tracking-wider uppercase"
             style="background-color: var(--bg-envelope); color: var(--accent-primary);">
          ${item.time}
        </div>
        <div>
          <h3 class="font-display text-lg font-semibold">${item.title}</h3>
          <p class="text-sm mt-0.5" style="color: var(--text-muted);">${item.venue} — ${item.address}</p>
        </div>
      </div>
    `
    )
    .join("");

  // Options de boissons
  const drinkSelect = document.getElementById("rsvp-drink");
  WEDDING_CONFIG.drinks.forEach((drink) => {
    const opt = document.createElement("option");
    opt.value = drink;
    opt.textContent = drink;
    drinkSelect.appendChild(opt);
  });

  // 4. OUVERTURE DE L'ENVELOPPE + CONFETTIS + AUDIO
  const openBtn = document.getElementById("open-seal-btn");
  const envelopeBox = document.getElementById("envelope-box");
  const envelopeOverlay = document.getElementById("envelope-overlay");
  const invitationContent = document.getElementById("invitation-content");
  const bgMusic = document.getElementById("bg-music");
  const musicToggle = document.getElementById("music-toggle");

  if (WEDDING_CONFIG.audioUrl) {
    bgMusic.src = WEDDING_CONFIG.audioUrl;
  }

  openBtn.addEventListener("click", () => {
    envelopeBox.classList.add("open");

    // Lancer la musique si configurée
    if (WEDDING_CONFIG.audioUrl) {
      bgMusic.play().then(() => {
        musicToggle.classList.remove("hidden");
        musicToggle.classList.add("playing");
      }).catch(() => {});
    }

    // Confettis dorés
    if (typeof confetti === "function") {
      confetti({
        particleCount: 70,
        spread: 65,
        origin: { y: 0.6 },
        colors: ["#d4af37", "#f3e5ab", "#ffffff"]
      });
    }

    setTimeout(() => {
      envelopeOverlay.classList.add("opened");
      invitationContent.classList.add("visible");
    }, 650);
  });

  musicToggle.addEventListener("click", () => {
    if (bgMusic.paused) {
      bgMusic.play();
      musicToggle.classList.add("playing");
    } else {
      bgMusic.pause();
      musicToggle.classList.remove("playing");
    }
  });

  // 5. COMPTE À REBOURS
  startCountdown(WEDDING_CONFIG.eventDate);

  // 6. FORMULAIRE RSVP & GÉNÉRATION DU BILLET QR CODE
  const rsvpForm = document.getElementById("rsvp-form");
  const ticketSection = document.getElementById("ticket-section");
  const declinedMessage = document.getElementById("declined-message");

  rsvpForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const attendance = document.querySelector('input[name="attendance"]:checked').value;
    const chosenDrink = drinkSelect.value;

    if (attendance === "no") {
      ticketSection.classList.add("hidden");
      declinedMessage.classList.remove("hidden");
      declinedMessage.scrollIntoView({ behavior: "smooth" });
      return;
    }

    declinedMessage.classList.add("hidden");
    ticketSection.classList.remove("hidden");
    document.getElementById("ticket-drink").textContent = chosenDrink;

    // Génération du QR Code unique (chaîne ASCII courte pour éviter code length overflow)
    const qrContainer = document.getElementById("qrcode-box");
    qrContainer.innerHTML = "";

    const stripAccents = (str) =>
      String(str || "")
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/[^\x20-\x7E]/g, "");

    const shortCode = stripAccents(
      `KARTA|${guestId}|${guest?.table || "VIP"}|${guest?.seats || 1}|${chosenDrink}`
    ).slice(0, 48);

    let rendered = false;

    if (typeof QRCode === "function") {
      try {
        new QRCode(qrContainer, {
          text: shortCode,
          width: 150,
          height: 150,
          colorDark: "#09090d",
          colorLight: "#ffffff",
          correctLevel: QRCode.CorrectLevel.L
        });
        rendered = true;
      } catch (err) {
        rendered = false;
      }
    }

    if (!rendered) {
      const img = document.createElement("img");
      img.src =
        "https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=" +
        encodeURIComponent(shortCode);
      img.alt = "QR Code d'entrée";
      img.width = 150;
      img.height = 150;
      qrContainer.appendChild(img);
    }

    ticketSection.scrollIntoView({ behavior: "smooth" });
  });
});

function applyTheme(themeName) {
  document.documentElement.setAttribute("data-theme", themeName);
}

function startCountdown(targetDateStr) {
  const target = new Date(targetDateStr).getTime();

  function update() {
    const now = Date.now();
    const diff = Math.max(0, target - now);

    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
    const minutes = Math.floor((diff / (1000 * 60)) % 60);
    const seconds = Math.floor((diff / 1000) % 60);

    document.getElementById("cd-days").textContent = String(days).padStart(2, "0");
    document.getElementById("cd-hours").textContent = String(hours).padStart(2, "0");
    document.getElementById("cd-mins").textContent = String(minutes).padStart(2, "0");
    document.getElementById("cd-secs").textContent = String(seconds).padStart(2, "0");
  }

  update();
  setInterval(update, 1000);
}

import { supabase } from "./supabase-client.js";

export function getEventSlugFromUrl() {
  const params = new URLSearchParams(window.location.search);
  return (params.get("event") || "mavungu-2026").trim() || "mavungu-2026";
}

export async function initSupabaseRsvp(formSelector = "#rsvp-form") {
  const form = document.querySelector(formSelector);
  if (!form) return;

  const params = new URLSearchParams(window.location.search);
  const eventSlug = getEventSlugFromUrl();
  const guestParam = (params.get("guest") || "").trim();

  const nameEl = form.querySelector(
    '[name="guest_name"], [name="name"], #rsvp-name, input[type="text"]'
  );
  const phoneEl = form.querySelector(
    '[name="phone"], [name="tel"], #rsvp-phone, input[type="tel"]'
  );
  const drinkEl = form.querySelector('#rsvp-drink, [name="drink"], select');
  const noteEl = form.querySelector('#rsvp-note, #rsvp-message, [name="message"], textarea');

  if (nameEl && guestParam && !nameEl.value) {
    nameEl.value = guestParam;
  }

  form.addEventListener("submit", async (e) => {
    e.preventDefault();

    const checkedAttendance = form.querySelector('input[name="attendance"]:checked');
    const rawAttendance = (checkedAttendance?.value || "yes").toLowerCase();
    const attendance = rawAttendance === "no" || rawAttendance === "absent" ? "no" : "yes";

    const guestName = (nameEl?.value || guestParam || "Invité").trim();
    const phone = (phoneEl?.value || "").trim() || null;
    const drink = (drinkEl?.value || "").trim() || null;
    const message = (noteEl?.value || "").trim() || null;

    const submitBtn = form.querySelector('[type="submit"]');
    if (submitBtn) submitBtn.disabled = true;

    const { error } = await supabase.from("guestbook").insert([
      {
        event_slug: eventSlug,
        guest_name: guestName,
        phone,
        attendance,
        drink,
        message,
      },
    ]);

    if (submitBtn) submitBtn.disabled = false;

    if (error) {
      alert(`Erreur lors de l'envoi : ${error.message}`);
      return;
    }

    form.reset();
    if (nameEl && guestParam) nameEl.value = guestParam;
    alert("Merci ! Votre confirmation a bien été enregistrée.");
  });
}