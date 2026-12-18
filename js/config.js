/* =========================================
   KARTA-APP — CONFIGURATION DU MARIAGE
   ========================================= */

const WEDDING_CONFIG = {
  // Thème par défaut : "luxe-noir" | "classique-champagne" | "floral-romantique"
  defaultTheme: "luxe-noir",

  // Initiales pour le sceau de cire
  monogram: "M & S",

  // Identité du couple
  couple: {
    bride: "Sarah",
    groom: "Marc",
    fullTitle: "Marc & Sarah",
    tagline: "Avec la joie de leurs familles, ils vous invitent à célébrer leur union"
  },

  // Date cible pour le compte à rebours (format ISO : YYYY-MM-DDTHH:MM:SS)
  eventDate: "2027-06-19T15:00:00",
  dateLabel: "Samedi 19 Juin 2027",

  // Photo d'illustration (remplaçable par une photo locale dans assets/images/)
  heroImage: "https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=900&q=80",

  // Musique d'ambiance (optionnelle : place un fichier .mp3 dans assets/audio/musique.mp3)
  audioUrl: "",

  // Étapes du programme (Mairie, Église, Réception)
  schedule: [
    {
      time: "10h30",
      title: "Cérémonie Civile (Mairie)",
      venue: "Commune de la Gombe",
      address: "Kinshasa, RDC"
    },
    {
      time: "14h00",
      title: "Bénédiction Nuptiale",
      venue: "Paroisse Notre-Dame du Congo",
      address: "Lingwala, Kinshasa"
    },
    {
      time: "18h00",
      title: "Soirée & Réception de Gala",
      venue: "Salle Prestige",
      address: "Boulevard du 30 Juin, Kinshasa"
    }
  ],

  // Choix de boissons proposés dans le RSVP
  drinks: [
    "Jus naturel / Cocktail sans alcool",
    "Vin rouge / Blanc",
    "Champagne",
    "Bière / Soda"
  ],

  // Liste d'invités de démonstration (accessible via ?guest=inv1, ?guest=inv2, etc.)
  guests: {
    inv1: {
      name: "M. & Mme Kabamba",
      table: "Table Royale 01",
      seats: 2
    },
    inv2: {
      name: "Dr. Patrick Lukusa",
      table: "Table d'Honneur 03",
      seats: 1
    },
    inv3: {
      name: "Clarisse & Bienvenue",
      table: "Table Or 05",
      seats: 2
    }
  },

  // Invité par défaut si aucun paramètre ?guest= n'est présent dans l'URL
  defaultGuest: {
    name: "Cher(e) Invité(e)",
    table: "Table VIP 02",
    seats: 1
  }
};