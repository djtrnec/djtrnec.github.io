/*
 * DJ TRNEC – nastavenia stránky.
 * Doplňte skutočné kontakty a URL medzi úvodzovky.
 * Prázdne hodnoty sa na webe nepovažujú za platný kontakt.
 */
window.DJ_CONFIG = {
  email: "djtrnec@gmail.com",
  phone: "+421 940 470 470",
  location: "",
  social: {
    youtube: "https://www.youtube.com/@pavoltrnik9498",
    facebook: "https://www.facebook.com/DJTRNEC/",
    facebookPersonal: "https://www.facebook.com/pavol.t.trnik/"
  },
  // Doplňte skutočné podujatia, napr. {date:"2027-01-31", title:"Oldies party", venue:"Mesto – klub", url:"https://..."}
  events: [],
  // Napr. { title:"Názov novinky", date:"2027-01-01", text:"Text novinky." }
  news: [],
  // Napr. { quote:"Text referencie so súhlasom autora", author:"Meno" }
  references: [],
  // Nahrajte fotografie do assets/photos/ a pridajte napr. {src:"assets/photos/party.jpg", title:"Názov podujatia"}
  photos: [],
  // Napr. { title:"Názov videa", url:"https://www.youtube.com/watch?v=..." }
  videos: []
};
