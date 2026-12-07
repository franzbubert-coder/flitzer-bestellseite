window.KARTE = {
 "betrieb": {
  "name": "Flitzer Döner & Pizza",
  "inhaber": "Cömert Colak",
  "strasse": "Anemonenweg 6",
  "plz": "38446",
  "ort": "Wolfsburg",
  "telefon": "05361 221 6038",
  "telefon_link": "+4953612216038",
  "whatsapp": "491739319506",
  "oeffnungszeiten": "So – Do 11:00 – 21:00 Uhr · Fr + Sa 11:00 – 22:00 Uhr",
  "lieferzeiten": "Täglich 12:00 – 21:00 Uhr",
  "versprechen": "Frisch gebackenes Fladenbrot zu jedem Döner",
  "oeffnungszeiten_kurz": "So–Do 11–21 · Fr+Sa 11–22 Uhr",
  "oeffnungszeiten_tage": [
   {
    "tage": [
     0,
     1,
     2,
     3,
     4
    ],
    "von": 11,
    "bis": 21
   },
   {
    "tage": [
     5,
     6
    ],
    "von": 11,
    "bis": 22
   }
  ]
 },
 "kennzeichnung": {
  "allergene": {
   "1": "Glutenhaltiges Getreide",
   "2": "Eier",
   "3": "Fisch",
   "4": "Milch / Laktose",
   "5": "Sellerie",
   "6": "Sesamsamen"
  },
  "zusatzstoffe": {
   "7": "Konservierungsstoff",
   "8": "Geschmacksverstärker",
   "9": "Farbstoff",
   "10": "Phosphat",
   "11": "Antioxidationsmittel"
  }
 },
 "lieferzonen": [
  {
   "von_km": 0,
   "bis_km": 2,
   "mindestbestellwert": 10.0,
   "liefergebuehr": 0.0
  },
  {
   "von_km": 2,
   "bis_km": 5,
   "mindestbestellwert": 14.0,
   "liefergebuehr": 1.5
  },
  {
   "von_km": 5,
   "bis_km": 8,
   "mindestbestellwert": 20.0,
   "liefergebuehr": 1.99
  },
  {
   "von_km": 8,
   "bis_km": 10,
   "mindestbestellwert": 40.0,
   "liefergebuehr": 2.99
  },
  {
   "von_km": 10,
   "bis_km": 12,
   "mindestbestellwert": 65.0,
   "liefergebuehr": 4.99
  }
 ],
 "firmenangebot": {
  "titel": "Für Firmen, Krankenhäuser und das VW-Werk",
  "text": "Keine Liefergebühr und 10 % Rabatt auf die gesamte Bestellung ab 25 €.",
  "rabatt_prozent": 10,
  "ab_betrag": 25.0
 },
 "saucen_zur_auswahl": [
  "Currysauce",
  "Ezme (scharf)",
  "Cocktailsauce",
  "Tzatziki"
 ],
 "fleisch_zur_auswahl": [
  "Kalbfleisch",
  "Hähnchen"
 ],
 "kategorien": [
  {
   "schluessel": "doener",
   "name": "Döner",
   "hinweis": "Jede Döner Tasche wird mit frisch gebackenem Fladenbrot zubereitet.",
   "artikel": [
    {
     "nr": "25",
     "name": "Döner Tasche",
     "beschreibung": "Mit Hähnchen oder Kalbfleisch, Salat und Sauce",
     "preis": 7.0,
     "kz": [
      1,
      4,
      8,
      10
     ],
     "fleischwahl": true,
     "saucenwahl": true,
     "bild": "doener-tasche"
    },
    {
     "nr": "26",
     "name": "Chili-Cheese Döner",
     "beschreibung": "Tasche mit Fleisch, Salat, Chili-Cheese-Sauce und Jalapeños",
     "preis": 8.0,
     "kz": [
      1,
      4,
      8,
      9
     ],
     "fleischwahl": true,
     "saucenwahl": true,
     "bild": "doener-tasche"
    },
    {
     "nr": "27",
     "name": "Gemüse Döner Tasche",
     "beschreibung": "Verschiedene Gemüse, Fleisch, Salat und Sauce",
     "preis": 8.0,
     "kz": [
      1,
      4,
      8,
      10
     ],
     "fleischwahl": true,
     "saucenwahl": true,
     "bild": "doener-tasche"
    },
    {
     "nr": "28",
     "name": "Döner Teller",
     "beschreibung": "Mit Hähnchen oder Kalbfleisch, Salat, Pommes oder Reis, Sauce und Brot dazu",
     "preis": 11.5,
     "kz": [
      1,
      4,
      8,
      10
     ],
     "fleischwahl": true,
     "saucenwahl": true,
     "beilagenwahl": [
      "Pommes",
      "Reis"
     ],
     "bild": "doenerteller"
    },
    {
     "nr": "29",
     "name": "Mega Dönerteller",
     "beschreibung": "Mit Hähnchen oder Kalbfleisch, Salat, Pommes oder Reis, Sauce und Brot dazu",
     "preis": 13.5,
     "kz": [
      1,
      4,
      8,
      10
     ],
     "fleischwahl": true,
     "saucenwahl": true,
     "beilagenwahl": [
      "Pommes",
      "Reis"
     ],
     "bild": "doenerteller"
    }
   ],
   "bild": "doener-spiess"
  },
  {
   "schluessel": "lahmacun",
   "name": "Lahmacun und Dürüm",
   "artikel": [
    {
     "nr": "22",
     "name": "Lahmacun",
     "beschreibung": "Mit Salat und Sauce",
     "preis": 6.0,
     "kz": [
      1,
      4,
      8,
      10
     ],
     "saucenwahl": true,
     "bild": "lahmacun"
    },
    {
     "nr": "23",
     "name": "Lahmacun mit Fleisch",
     "beschreibung": "Mit Kalbfleisch oder Hähnchen, Salat und Sauce",
     "preis": 7.5,
     "kz": [
      1,
      4,
      8,
      10
     ],
     "fleischwahl": true,
     "saucenwahl": true,
     "bild": "lahmacun"
    },
    {
     "nr": "24",
     "name": "Dürüm",
     "beschreibung": "Mit Hähnchen oder Kalbfleisch, Salat und Sauce",
     "preis": 7.5,
     "kz": [
      1,
      4,
      8,
      10
     ],
     "fleischwahl": true,
     "saucenwahl": true,
     "bild": "doener-tasche"
    }
   ],
   "bild": "lahmacun"
  },
  {
   "schluessel": "pizza",
   "name": "Pizza",
   "hinweis": "Alle Pizzen werden mit Tomatensoße, Käse und Oregano zubereitet.",
   "groessen": [
    "24 cm",
    "28 cm",
    "40 cm"
   ],
   "artikel": [
    {
     "nr": "1",
     "name": "Margherita",
     "preise": [
      5.5,
      7.0,
      13.0
     ],
     "kz": [
      1,
      4
     ],
     "bild": "pizza"
    },
    {
     "nr": "2",
     "name": "Salami",
     "preise": [
      6.0,
      8.0,
      14.5
     ],
     "kz": [
      1,
      4,
      7,
      8,
      11
     ],
     "bild": "pizza"
    },
    {
     "nr": "3",
     "name": "Schinken",
     "preise": [
      6.0,
      8.0,
      14.5
     ],
     "kz": [
      1,
      4,
      7,
      8,
      11
     ],
     "bild": "pizza"
    },
    {
     "nr": "4",
     "name": "Thunfisch Zwiebel",
     "preise": [
      6.0,
      8.0,
      14.5
     ],
     "kz": [
      1,
      3,
      4
     ],
     "bild": "pizza"
    },
    {
     "nr": "5",
     "name": "Salami, Schinken und Pilze",
     "preise": [
      7.0,
      9.0,
      15.5
     ],
     "kz": [
      1,
      4,
      7,
      8,
      11
     ],
     "bild": "pizza"
    },
    {
     "nr": "6",
     "name": "Kalb oder Hähnchen",
     "beschreibung": "Mit Sauce nach Wahl",
     "preise": [
      6.5,
      9.0,
      15.0
     ],
     "kz": [
      1,
      4,
      8,
      10
     ],
     "fleischwahl": true,
     "saucenwahl": true,
     "bild": "pizza"
    },
    {
     "nr": "7",
     "name": "Flitzer Pizza",
     "beschreibung": "Mit Hähnchen und Kalbfleisch, Zwiebel, Peperoni, Weichkäse und Sauce",
     "preise": [
      7.5,
      10.0,
      17.5
     ],
     "kz": [
      1,
      4,
      7,
      8,
      10,
      11
     ],
     "empfehlung": true,
     "bild": "pizza"
    },
    {
     "nr": "8",
     "name": "Pizza Hollandaise",
     "beschreibung": "Mit Hähnchen oder Kalbfleisch und Zwiebel",
     "preise": [
      7.0,
      9.5,
      16.0
     ],
     "kz": [
      1,
      2,
      4,
      8,
      9
     ],
     "fleischwahl": true,
     "bild": "pizza"
    },
    {
     "nr": "9",
     "name": "Sucuk",
     "beschreibung": "Mit türkischer Knoblauchwurst",
     "preise": [
      6.0,
      8.0,
      15.0
     ],
     "kz": [
      1,
      4,
      7,
      8,
      11
     ],
     "bild": "pizza"
    },
    {
     "nr": "10",
     "name": "Vegetarische Pizza",
     "beschreibung": "Brokkoli, Paprika, Tomate, Pilze, Mais, Oliven und Spinat",
     "preise": [
      7.0,
      9.0,
      15.5
     ],
     "kz": [
      1,
      4,
      9
     ],
     "bild": "pizza"
    },
    {
     "nr": "11",
     "name": "Hawaii",
     "beschreibung": "Mit Schinken und Ananas",
     "preise": [
      6.0,
      8.0,
      15.0
     ],
     "kz": [
      1,
      4,
      7,
      8,
      11
     ],
     "bild": "pizza"
    }
   ],
   "bild": "pizza"
  },
  {
   "schluessel": "calzone",
   "name": "Calzone",
   "hinweis": "Alle Calzone werden mit Tomatensoße und Käse belegt. Größe 28 cm.",
   "artikel": [
    {
     "nr": "12",
     "name": "Calzone Döner",
     "beschreibung": "Mit Kalbfleisch oder Hähnchen und Sauce",
     "preis": 9.0,
     "kz": [
      1,
      4,
      7,
      8,
      11
     ],
     "fleischwahl": true,
     "saucenwahl": true,
     "bild": "calzone"
    },
    {
     "nr": "13",
     "name": "Calzone Schinken",
     "preis": 8.5,
     "kz": [
      1,
      4,
      7,
      8,
      11
     ],
     "bild": "calzone"
    },
    {
     "nr": "14",
     "name": "Calzone Pilze",
     "preis": 8.5,
     "kz": [
      1,
      4,
      7,
      8,
      11
     ],
     "bild": "calzone"
    },
    {
     "nr": "15",
     "name": "Calzone Salami, Schinken und Pilze",
     "preis": 9.5,
     "kz": [
      1,
      4,
      7,
      8,
      11
     ],
     "bild": "calzone"
    },
    {
     "nr": "16",
     "name": "Calzone Salami",
     "preis": 8.5,
     "kz": [
      1,
      4,
      7,
      8,
      11
     ],
     "bild": "calzone"
    }
   ],
   "bild": "calzone"
  },
  {
   "schluessel": "pide",
   "name": "Pide",
   "hinweis": "Alle Pide werden mit Käse belegt.",
   "artikel": [
    {
     "nr": "17",
     "name": "Kasar Pide",
     "preis": 7.5,
     "kz": [
      1,
      2,
      4,
      7,
      8
     ],
     "bild": "pide"
    },
    {
     "nr": "18",
     "name": "Sucuk und Ei",
     "preis": 8.5,
     "kz": [
      1,
      2,
      4,
      7,
      8
     ],
     "bild": "pide"
    },
    {
     "nr": "19",
     "name": "Spinat, Weichkäse und Ei",
     "preis": 8.5,
     "kz": [
      1,
      2,
      4,
      7,
      8
     ],
     "bild": "pide"
    },
    {
     "nr": "20",
     "name": "Hähnchen oder Kalbfleisch",
     "beschreibung": "Mit Sauce",
     "preis": 9.0,
     "kz": [
      1,
      2,
      4,
      7,
      8
     ],
     "fleischwahl": true,
     "saucenwahl": true,
     "bild": "pide"
    },
    {
     "nr": "21",
     "name": "Hackfleisch",
     "beschreibung": "Mit Sauce",
     "preis": 8.0,
     "kz": [
      1,
      2,
      4,
      7,
      8
     ],
     "bild": "pide"
    }
   ],
   "bild": "pide"
  },
  {
   "schluessel": "burger",
   "name": "Burger",
   "hinweis": "Alle Burger werden mit Salat, Tomate, Zwiebel und Burgersauce belegt.",
   "artikel": [
    {
     "nr": "30",
     "name": "Hamburger",
     "preis": 7.0,
     "kz": [
      1,
      2,
      4,
      6,
      7,
      9
     ],
     "bild": "burger"
    },
    {
     "nr": "31",
     "name": "Cheeseburger",
     "preis": 7.5,
     "kz": [
      1,
      2,
      4,
      6,
      7,
      9
     ],
     "bild": "burger"
    },
    {
     "nr": "32",
     "name": "Chickenburger",
     "preis": 7.0,
     "kz": [
      1,
      2,
      4,
      6,
      7,
      9
     ],
     "bild": "burger"
    },
    {
     "nr": "33",
     "name": "Chili-Cheese-Burger",
     "preis": 8.0,
     "kz": [
      1,
      2,
      4,
      6,
      7,
      9
     ],
     "bild": "burger"
    }
   ],
   "bild": "burger"
  },
  {
   "schluessel": "vegan",
   "name": "Vegane Gerichte",
   "artikel": [
    {
     "nr": "33a",
     "name": "Falafel Tasche",
     "beschreibung": "Mit Salat und Sauce",
     "preis": 6.5,
     "kz": [
      1,
      6
     ],
     "saucenwahl": true,
     "bild": "falafel"
    },
    {
     "nr": "33b",
     "name": "Falafel Rolle",
     "beschreibung": "Mit Salat und Sauce",
     "preis": 7.0,
     "kz": [
      1,
      6
     ],
     "saucenwahl": true,
     "bild": "falafel"
    },
    {
     "nr": "33c",
     "name": "Falafel Box",
     "preis": 6.5,
     "kz": [
      1,
      6
     ],
     "saucenwahl": true,
     "bild": "falafel"
    },
    {
     "nr": "33d",
     "name": "Falafel Teller",
     "beschreibung": "Mit Salat und Sauce",
     "preis": 9.5,
     "kz": [
      1,
      6
     ],
     "saucenwahl": true,
     "bild": "falafel"
    }
   ],
   "bild": "falafel"
  },
  {
   "schluessel": "schnitzel",
   "name": "Schnitzel",
   "artikel": [
    {
     "nr": "34",
     "name": "Wiener Schnitzel",
     "beschreibung": "Mit Salat, Pommes und Zitrone",
     "preis": 8.0,
     "kz": [
      1,
      2,
      4,
      8,
      9
     ],
     "bild": "schnitzel"
    },
    {
     "nr": "35",
     "name": "Hollandaise Schnitzel",
     "beschreibung": "Mit Salat, Pommes und Hollandaise-Sauce",
     "preis": 8.5,
     "kz": [
      1,
      2,
      4,
      8,
      9
     ],
     "bild": "schnitzel"
    },
    {
     "nr": "36",
     "name": "Jägerschnitzel",
     "beschreibung": "Mit Salat, Pommes und Champignon-Sauce",
     "preis": 8.5,
     "kz": [
      1,
      2,
      4,
      8,
      9
     ],
     "bild": "schnitzel"
    }
   ],
   "bild": "schnitzel"
  },
  {
   "schluessel": "fingerfood",
   "name": "Finger Food",
   "artikel": [
    {
     "nr": "38",
     "name": "Currywurst mit Pommes",
     "preis": 8.0,
     "kz": [
      5,
      7,
      8,
      10
     ],
     "bild": "pommes"
    },
    {
     "nr": "39",
     "name": "6er Nuggets mit Sauce",
     "preis": 5.0,
     "kz": [
      1,
      8
     ],
     "saucenwahl": true,
     "bild": "nuggets"
    },
    {
     "nr": "40",
     "name": "9er Nuggets mit Sauce",
     "preis": 7.0,
     "kz": [
      1,
      8
     ],
     "saucenwahl": true,
     "bild": "nuggets"
    },
    {
     "nr": "41",
     "name": "Pommes groß",
     "preis": 4.5,
     "kz": [
      4,
      9
     ],
     "bild": "pommes"
    },
    {
     "nr": "42",
     "name": "Pommes klein",
     "preis": 3.5,
     "kz": [
      4,
      9
     ],
     "bild": "pommes"
    },
    {
     "nr": "43",
     "name": "Chili Cheese Fries",
     "beschreibung": "Mit Jalapeños",
     "preis": 5.0,
     "kz": [
      4,
      9
     ],
     "bild": "pommes"
    }
   ],
   "zusatz": [
    {
     "name": "Ketchup",
     "preis": 0.5
    },
    {
     "name": "Mayonnaise",
     "preis": 0.5
    }
   ],
   "bild": "pommes"
  },
  {
   "schluessel": "salate",
   "name": "Salate",
   "hinweis": "Sauce nach Wahl.",
   "artikel": [
    {
     "nr": "44",
     "name": "Bauernsalat",
     "beschreibung": "Gemischter Salat mit Tomate, Gurke, Weichkäse, Oliven und Paprika",
     "preis": 5.9,
     "kz": [
      4,
      9
     ],
     "saucenwahl": true,
     "bild": "salat"
    }
   ],
   "bild": "salat"
  },
  {
   "schluessel": "saucen",
   "name": "Saucen zum Dippen",
   "hinweis": "Mit hausgemachtem Fladenbrot.",
   "artikel": [
    {
     "nr": "46",
     "name": "Tzatziki",
     "beschreibung": "Mit hausgemachtem Fladenbrot",
     "preis": 4.0,
     "bild": "sauce-scharf"
    },
    {
     "nr": "47",
     "name": "Scharfe Sauce (Ezme)",
     "beschreibung": "Mit hausgemachtem Fladenbrot",
     "preis": 4.0,
     "bild": "sauce-scharf"
    }
   ]
  },
  {
   "schluessel": "getraenke",
   "name": "Getränke",
   "artikel": [
    {
     "name": "Fritz-Kola",
     "preis": 2.5,
     "liter": 0.33,
     "liter_bestaetigt": false,
     "bild": "getraenke"
    },
    {
     "name": "Fritz-Kola Zero",
     "preis": 2.5,
     "liter": 0.33,
     "liter_bestaetigt": false,
     "bild": "getraenke"
    },
    {
     "name": "Fritz-Kola classic light",
     "preis": 2.5,
     "liter": 0.33,
     "liter_bestaetigt": false,
     "bild": "getraenke"
    },
    {
     "name": "Fritz Limo Zitrone",
     "preis": 2.5,
     "liter": 0.33,
     "liter_bestaetigt": false,
     "bild": "getraenke"
    },
    {
     "name": "Fritz-Kola Orange",
     "preis": 2.5,
     "liter": 0.33,
     "liter_bestaetigt": false,
     "bild": "getraenke"
    },
    {
     "name": "Eistee Pfirsich",
     "preis": 2.5,
     "preis_bestaetigt": false,
     "bild": "getraenke"
    },
    {
     "name": "Eistee Zitrone",
     "preis": 2.5,
     "preis_bestaetigt": false,
     "bild": "getraenke"
    },
    {
     "name": "Eistee Waldfrucht",
     "preis": 2.5,
     "preis_bestaetigt": false,
     "bild": "getraenke"
    }
   ],
   "bild": "getraenke"
  },
  {
   "schluessel": "menues",
   "name": "Menüs",
   "hinweis": "Jedes Menü mit Pommes und Getränk.",
   "artikel": [
    {
     "nr": "M1",
     "name": "Menü 1",
     "beschreibung": "Döner Rolle, Pommes und Getränk",
     "preis": 12.0,
     "saucenwahl": true,
     "fleischwahl": true,
     "bild": "doener-tasche"
    },
    {
     "nr": "M2",
     "name": "Menü 2",
     "beschreibung": "Döner Tasche, Pommes und Getränk",
     "preis": 11.5,
     "saucenwahl": true,
     "fleischwahl": true,
     "bild": "doener-tasche"
    },
    {
     "nr": "M3",
     "name": "Menü 3",
     "beschreibung": "6er Nuggets, Pommes und Getränk",
     "preis": 10.0,
     "saucenwahl": true,
     "bild": "nuggets"
    },
    {
     "nr": "M4",
     "name": "Menü 4",
     "beschreibung": "Burger, Pommes und Getränk",
     "preis": 11.5,
     "bild": "burger"
    }
   ],
   "bild": "menue"
  }
 ],
 "angebote": [
  {
   "name": "Schüler-Döner",
   "beschreibung": "Mit Getränk. Montag bis Freitag bis 16:45 Uhr.",
   "preis": 4.99,
   "tage": [
    1,
    2,
    3,
    4,
    5
   ],
   "bis_uhrzeit": "16:45"
  }
 ],
 "bildhinweis": "Alle Abbildungen sind Beispielbilder. Das gelieferte Gericht kann abweichen.",
 "zahlung": {
  "paypal_id": "",
  "waehrung": "EUR",
  "vor_ort_moeglich": true
 },
 "bestellserver": {
  "adresse": ""
 }
};