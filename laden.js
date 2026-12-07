/* Flitzer Döner & Pizza — Bestellstrecke
   Daten kommen aus daten/karte.js (window.KARTE), damit die Seite auch
   ohne Server läuft. */

(function () {
  "use strict";

  var K = window.KARTE;
  if (!K) { return; }

  var korb = [];
  var zoneIndex = 0;
  var offenerArtikel = null;

  /* ------------------------------------------------- Hilfsmittel */
  function euro(n) {
    return n.toFixed(2).replace(".", ",") + " €";
  }
  function el(tag, klasse, text) {
    var e = document.createElement(tag);
    if (klasse) { e.className = klasse; }
    if (text !== undefined) { e.textContent = text; }
    return e;
  }
  function kzText(liste) {
    if (!liste || !liste.length) { return ""; }
    return liste.join(", ");
  }
  function kzKlartext(liste) {
    if (!liste || !liste.length) { return ""; }
    var a = K.kennzeichnung.allergene;
    var z = K.kennzeichnung.zusatzstoffe;
    return liste.map(function (n) {
      return a[n] || z[n] || n;
    }).join(" · ");
  }
  function preisVon(artikel) {
    if (artikel.preise) { return Math.min.apply(null, artikel.preise); }
    return artikel.preis;
  }

  /* ------------------------------------------------- Öffnungsstatus */
  /* Seit 07.12. nicht mehr jeden Tag gleich: So–Do bis 21 Uhr,
     Fr+Sa bis 22 Uhr. Die Zeiten stehen in der Karte, nicht hier. */
  function heuteGeoeffnet() {
    var tage = (K.betrieb && K.betrieb.oeffnungszeiten_tage) || [];
    var tag = new Date().getDay();
    for (var i = 0; i < tage.length; i += 1) {
      if (tage[i].tage.indexOf(tag) !== -1) { return tage[i]; }
    }
    return null;
  }

  function statusSetzen() {
    var knoten = document.getElementById("status");
    if (!knoten) { return; }
    var jetzt = new Date();
    var std = jetzt.getHours() + jetzt.getMinutes() / 60;
    var heute = heuteGeoeffnet();
    var offen = !!heute && std >= heute.von && std < heute.bis;
    var liefert = std >= 12 && std < 21;
    knoten.setAttribute("data-zustand", offen ? "offen" : "zu");
    var text = knoten.querySelector(".status__text");
    if (offen) {
      text.textContent = liefert ? "Jetzt geöffnet" : "Geöffnet, Lieferung ab 12 Uhr";
    } else {
      text.textContent = "Gerade geschlossen";
    }
  }

  /* ------------------------------------------------- Telefonlinks */
  function telefonSetzen() {
    var nummer = "tel:" + K.betrieb.telefon_link;
    ["kopfTelefon", "firmaTel", "fussTel"].forEach(function (id) {
      var a = document.getElementById(id);
      if (a) { a.setAttribute("href", nummer); }
    });
  }

  /* ------------------------------------------------- Karte bauen */
  function karteBauen() {
    var ziel = document.getElementById("karteInhalt");
    var reiter = document.getElementById("reiterInnen");
    ziel.innerHTML = "";
    reiter.innerHTML = "";

    K.kategorien.forEach(function (kat, i) {
      /* Reiter */
      var rk = el("button", "reiter__knopf", kat.name);
      rk.type = "button";
      rk.setAttribute("data-ziel", kat.schluessel);
      if (i === 0) { rk.setAttribute("aria-current", "true"); }
      rk.addEventListener("click", function () {
        var abschnitt = document.getElementById("g-" + kat.schluessel);
        if (abschnitt) { abschnitt.scrollIntoView({ behavior: "smooth", block: "start" }); }
      });
      reiter.appendChild(rk);

      /* Gruppe */
      var gruppe = el("section", "gruppe");
      gruppe.id = "g-" + kat.schluessel;

      /* Ein breites Bild je Kategorie statt eines kleinen an jedem Gericht.
         Der Kunde hat zu Recht gesagt: dasselbe Bild zehnmal untereinander
         sieht nach Katalog aus, nicht nach Essen. */
      if (kat.bild) {
        var band = el("div", "gruppe__bild");
        var kb = document.createElement("img");
        kb.src = "bilder/gerichte/" + kat.bild + ".jpg";
        kb.alt = kat.name;
        kb.loading = "lazy";
        kb.decoding = "async";
        kb.width = 560;
        kb.height = 560;
        band.appendChild(kb);
        band.appendChild(el("h2", "gruppe__bildtitel", kat.name));
        gruppe.appendChild(band);
      }

      var kopf = el("div", "gruppe__kopf");
      /* Steht der Name schon im Bild, nicht noch einmal darunter. */
      if (!kat.bild) { kopf.appendChild(el("h2", "gruppe__titel", kat.name)); }
      if (kat.hinweis) { kopf.appendChild(el("p", "gruppe__hinweis", kat.hinweis)); }
      if (kopf.childNodes.length) { gruppe.appendChild(kopf); }

      var gitter = el("div", "gitter");
      kat.artikel.forEach(function (a) {
        gitter.appendChild(gerichtBauen(a, kat));
      });
      gruppe.appendChild(gitter);

      if (kat.zusatz) {
        var z = el("p", "gruppe__hinweis");
        z.textContent = kat.zusatz.map(function (x) {
          return x.name + " " + euro(x.preis);
        }).join(" · ");
        gruppe.appendChild(z);
      }
      ziel.appendChild(gruppe);
    });

    reiterBeobachten();
  }

  function gerichtBauen(a, kat) {
    var karte = el("article", "gericht" + (a.empfehlung ? " gericht--tipp" : ""));

    /* Kein Bild mehr am einzelnen Gericht - das Bild steht jetzt einmal
       gross ueber der Kategorie. */

    var text = el("div", "gericht__text");
    var kopf = el("div", "gericht__kopf");
    if (a.nr) { kopf.appendChild(el("span", "gericht__nr", a.nr + ".")); }
    kopf.appendChild(el("h3", "gericht__name", a.name));
    if (a.empfehlung) { kopf.appendChild(el("span", "gericht__tipp", "Empfehlung")); }
    text.appendChild(kopf);

    if (a.beschreibung) { text.appendChild(el("p", "gericht__besch", a.beschreibung)); }
    if (a.kz && a.kz.length) {
      var kz = el("p", "gericht__kz gericht__kz--klick", kzText(a.kz));
      kz.setAttribute("role", "button");
      kz.setAttribute("tabindex", "0");
      kz.title = kzKlartext(a.kz);
      var lang = el("p", "gericht__kzlang", kzKlartext(a.kz));
      lang.hidden = true;
      function umschalten() { lang.hidden = !lang.hidden; }
      kz.addEventListener("click", umschalten);
      kz.addEventListener("keydown", function (e) {
        if (e.key === "Enter" || e.key === " ") { e.preventDefault(); umschalten(); }
      });
      text.appendChild(kz);
      text.appendChild(lang);
    }
    if (a.liter) {
      var gp = a.preis / a.liter;
      text.appendChild(el("p", "gericht__kz",
        a.liter.toFixed(2).replace(".", ",") + " l · " + euro(gp) + " je Liter"));
    }
    karte.appendChild(text);

    var rechts = el("div", "gericht__rechts");

    if (a.preise && kat.groessen) {
      var kasten = el("div", "groessen");
      kat.groessen.forEach(function (g, gi) {
        var zeile = el("div", "groesse");
        zeile.appendChild(el("span", "groesse__mass", g));
        zeile.appendChild(el("span", "groesse__preis", euro(a.preise[gi])));
        var plus = el("button", "groesse__dazu", "+");
        plus.type = "button";
        plus.setAttribute("aria-label", a.name + " " + g + " hinzufügen");
        plus.addEventListener("click", function () {
          starteAuswahl(a, kat, { groesse: g, preis: a.preise[gi] });
        });
        zeile.appendChild(plus);
        kasten.appendChild(zeile);
      });
      rechts.appendChild(kasten);
    } else {
      rechts.appendChild(el("span", "gericht__preis", euro(a.preis)));
      var knopf = el("button", "gericht__dazu", "+");
      knopf.type = "button";
      knopf.setAttribute("aria-label", a.name + " hinzufügen");
      knopf.addEventListener("click", function () {
        starteAuswahl(a, kat, { preis: a.preis });
      });
      rechts.appendChild(knopf);
    }

    karte.appendChild(rechts);
    return karte;
  }

  /* ------------------------------------------------- Reiter mitlaufen lassen */
  function reiterBeobachten() {
    if (!("IntersectionObserver" in window)) { return; }
    var knoepfe = document.querySelectorAll(".reiter__knopf");
    var beob = new IntersectionObserver(function (eintraege) {
      eintraege.forEach(function (e) {
        if (!e.isIntersecting) { return; }
        var schluessel = e.target.id.replace("g-", "");
        knoepfe.forEach(function (b) {
          if (b.getAttribute("data-ziel") === schluessel) {
            b.setAttribute("aria-current", "true");
            b.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "center" });
          } else {
            b.removeAttribute("aria-current");
          }
        });
      });
    }, { rootMargin: "-130px 0px -70% 0px" });
    K.kategorien.forEach(function (kat) {
      var k = document.getElementById("g-" + kat.schluessel);
      if (k) { beob.observe(k); }
    });
  }

  /* ------------------------------------------------- Auswahlfenster */
  function starteAuswahl(a, kat, vorgabe) {
    var brauchtWahl = a.fleischwahl || a.saucenwahl || a.beilagenwahl;
    if (!brauchtWahl) {
      korbDazu(a, vorgabe, {});
      return;
    }
    offenerArtikel = { artikel: a, kat: kat, vorgabe: vorgabe };

    document.getElementById("wahlTitel").textContent = a.name;
    var koerper = document.getElementById("wahlKoerper");
    koerper.innerHTML = "";

    if (vorgabe.groesse) {
      koerper.appendChild(el("p", "gruppe__hinweis", "Größe: " + vorgabe.groesse));
    }
    if (a.fleischwahl) {
      koerper.appendChild(wahlGruppe("fleisch", "Welches Fleisch?", K.fleisch_zur_auswahl, true));
    }
    if (a.beilagenwahl) {
      koerper.appendChild(wahlGruppe("beilage", "Welche Beilage?", a.beilagenwahl, true));
    }
    if (a.saucenwahl) {
      // Mehrfachauswahl: viele Gaeste wollen zwei oder drei Saucen, manche gar
      // keine. Darum Kaestchen statt Radioknoepfe und nichts vorausgewaehlt.
      koerper.appendChild(wahlGruppe("sauce", "Welche Saucen?", K.saucen_zur_auswahl,
                                     false, true));
    }
    fensterAuf("wahl");
  }

  function wahlGruppe(name, titel, werte, pflicht, mehrfach) {
    var g = el("div", "wahlgruppe");
    var h = el("h3", null, titel + " ");
    if (mehrfach) {
      h.appendChild(el("span", "wahlgruppe__pflicht", "· mehrere möglich"));
    } else if (pflicht) {
      h.appendChild(el("span", "wahlgruppe__pflicht", "· bitte auswählen"));
    }
    g.appendChild(h);
    werte.forEach(function (w, i) {
      var label = el("label", "wahloption");
      var input = document.createElement("input");
      input.type = mehrfach ? "checkbox" : "radio";
      input.name = name;
      input.value = w;
      if (!mehrfach && i === 0) { input.checked = true; }
      label.appendChild(input);
      label.appendChild(el("span", null, w));
      g.appendChild(label);
    });
    if (mehrfach) {
      // Ein Knopf fuer "alle" - der haeufigste Wunsch am Tresen.
      var alle = el("button", "knopf knopf--klein", "Alle Saucen");
      alle.type = "button";
      alle.addEventListener("click", function () {
        var felder = [].slice.call(g.querySelectorAll('input[type="checkbox"]'));
        var fehltNoch = felder.some(function (f) { return !f.checked; });
        felder.forEach(function (f) { f.checked = fehltNoch; });
        alle.textContent = fehltNoch ? "Keine Sauce" : "Alle Saucen";
      });
      g.appendChild(alle);
      g.appendChild(el("p", "gruppe__hinweis",
                       "Nichts angekreuzt heißt: ohne Sauce."));
    }
    return g;
  }

  function wahlUebernehmen() {
    if (!offenerArtikel) { return; }
    var optionen = {};
    ["fleisch", "beilage"].forEach(function (n) {
      var gewaehlt = document.querySelector('input[name="' + n + '"]:checked');
      if (gewaehlt) { optionen[n] = gewaehlt.value; }
    });
    var saucen = [].slice.call(
      document.querySelectorAll('input[name="sauce"]:checked')
    ).map(function (i) { return i.value; });
    if (saucen.length) {
      optionen.sauce = saucen.join(" + ");
    } else if (document.querySelector('input[name="sauce"]')) {
      optionen.sauce = "ohne Sauce";
    }
    korbDazu(offenerArtikel.artikel, offenerArtikel.vorgabe, optionen);
    fensterZu("wahl");
    offenerArtikel = null;
  }

  /* ------------------------------------------------- Warenkorb */
  function korbDazu(a, vorgabe, optionen) {
    var kennung = [a.nr || a.name, vorgabe.groesse || "", optionen.fleisch || "",
                   optionen.beilage || "", optionen.sauce || ""].join("|");
    var da = korb.filter(function (z) { return z.kennung === kennung; })[0];
    if (da) {
      da.menge += 1;
    } else {
      korb.push({
        kennung: kennung,
        name: a.name,
        nr: a.nr || "",
        groesse: vorgabe.groesse || "",
        optionen: optionen,
        einzel: vorgabe.preis,
        menge: 1
      });
    }
    korbZeichnen();
  }

  function korbZeichnen() {
    var anzahl = korb.reduce(function (s, z) { return s + z.menge; }, 0);
    var zwischen = korb.reduce(function (s, z) { return s + z.einzel * z.menge; }, 0);
    var zone = K.lieferzonen[zoneIndex];
    var liefer = zone ? zone.liefergebuehr : 0;

    document.getElementById("korbleiste").hidden = anzahl === 0;
    document.getElementById("korbAnzahl").textContent = anzahl;
    document.getElementById("korbSumme").textContent = euro(zwischen);

    var liste = document.getElementById("korbListe");
    liste.innerHTML = "";
    if (!korb.length) {
      liste.appendChild(el("p", "leer", "Dein Warenkorb ist noch leer."));
    }
    korb.forEach(function (z, i) {
      var zeile = el("div", "zeile");
      var text = el("div", "zeile__text");
      text.appendChild(el("div", "zeile__name",
        (z.nr ? z.nr + ". " : "") + z.name + (z.groesse ? " · " + z.groesse : "")));
      var opt = [];
      if (z.optionen.fleisch) { opt.push(z.optionen.fleisch); }
      if (z.optionen.beilage) { opt.push(z.optionen.beilage); }
      if (z.optionen.sauce) { opt.push(z.optionen.sauce); }
      if (opt.length) { text.appendChild(el("div", "zeile__opt", opt.join(" · "))); }

      var menge = el("div", "menge");
      var minus = el("button", null, "−");
      minus.type = "button";
      minus.setAttribute("aria-label", "Weniger");
      minus.addEventListener("click", function () {
        z.menge -= 1;
        if (z.menge <= 0) { korb.splice(i, 1); }
        korbZeichnen();
      });
      var plus = el("button", null, "+");
      plus.type = "button";
      plus.setAttribute("aria-label", "Mehr");
      plus.addEventListener("click", function () { z.menge += 1; korbZeichnen(); });
      menge.appendChild(minus);
      menge.appendChild(el("span", null, String(z.menge)));
      menge.appendChild(plus);
      text.appendChild(menge);
      zeile.appendChild(text);

      var rechts = el("div", "zeile__rechts");
      rechts.appendChild(el("div", "zeile__preis", euro(z.einzel * z.menge)));
      zeile.appendChild(rechts);
      liste.appendChild(zeile);
    });

    document.getElementById("sumZwischen").textContent = euro(zwischen);
    document.getElementById("sumLiefer").textContent =
      liefer === 0 ? "kostenlos" : euro(liefer);
    document.getElementById("sumGesamt").textContent = euro(zwischen + liefer);

    var hinweis = document.getElementById("korbHinweis");
    var kasse = document.getElementById("zurKasse");
    if (zone && zwischen < zone.mindestbestellwert) {
      var fehlt = zone.mindestbestellwert - zwischen;
      hinweis.className = "hinweis hinweis--warn";
      hinweis.textContent = "Für diese Entfernung liegt der Mindestbestellwert bei "
        + euro(zone.mindestbestellwert) + ". Es fehlen noch " + euro(fehlt) + ".";
      kasse.disabled = true;
      kasse.style.opacity = "0.5";
    } else {
      hinweis.className = "hinweis";
      hinweis.textContent = korb.length ? "Lieferzeit etwa 45 Minuten." : "";
      kasse.disabled = korb.length === 0;
      kasse.style.opacity = korb.length ? "1" : "0.5";
    }
  }

  /* ------------------------------------------------- Zonen */
  function zonenBauen() {
    var tabelle = document.getElementById("zonenTabelle");
    var wahl = document.getElementById("zonenWahl");
    tabelle.innerHTML = "";
    wahl.innerHTML = "";

    K.lieferzonen.forEach(function (z, i) {
      var tr = document.createElement("tr");
      var td1 = document.createElement("td");
      td1.textContent = z.von_km + " – " + z.bis_km + " km";
      var td2 = document.createElement("td");
      td2.textContent = euro(z.mindestbestellwert);
      var td3 = document.createElement("td");
      if (z.liefergebuehr === 0) {
        td3.innerHTML = '<span class="frei">kostenlos</span>';
      } else {
        td3.textContent = euro(z.liefergebuehr);
      }
      tr.appendChild(td1); tr.appendChild(td2); tr.appendChild(td3);
      tabelle.appendChild(tr);

      var opt = document.createElement("option");
      opt.value = String(i);
      opt.textContent = z.von_km + " – " + z.bis_km + " km · ab " + euro(z.mindestbestellwert)
        + " · " + (z.liefergebuehr === 0 ? "kostenlos" : euro(z.liefergebuehr));
      wahl.appendChild(opt);
    });

    wahl.addEventListener("change", function () {
      zoneIndex = parseInt(wahl.value, 10) || 0;
      korbZeichnen();
    });
  }

  /* ------------------------------------------------- Kennzeichnung */
  function kennzBauen() {
    var a = document.getElementById("listeAllergene");
    var z = document.getElementById("listeZusatz");
    Object.keys(K.kennzeichnung.allergene).forEach(function (nr) {
      var li = el("li");
      li.appendChild(el("b", null, nr + " "));
      li.appendChild(document.createTextNode(K.kennzeichnung.allergene[nr]));
      a.appendChild(li);
    });
    Object.keys(K.kennzeichnung.zusatzstoffe).forEach(function (nr) {
      var li = el("li");
      li.appendChild(el("b", null, nr + " "));
      li.appendChild(document.createTextNode(K.kennzeichnung.zusatzstoffe[nr]));
      z.appendChild(li);
    });
  }

  /* ------------------------------------------------- Suche */
  function sucheVerdrahten() {
    var feld = document.getElementById("sucheFeld");
    var leeren = document.getElementById("sucheLeeren");
    if (!feld) { return; }

    var anzeige = el("p", "treffer");
    anzeige.hidden = true;
    var inhalt = document.getElementById("karteInhalt");
    inhalt.insertBefore(anzeige, inhalt.firstChild);

    function filtern() {
      var wort = feld.value.trim().toLowerCase();
      leeren.hidden = !wort;
      var gefunden = 0;

      K.kategorien.forEach(function (kat) {
        var gruppe = document.getElementById("g-" + kat.schluessel);
        if (!gruppe) { return; }
        var karten = gruppe.querySelectorAll(".gericht");
        var sichtbar = 0;
        kat.artikel.forEach(function (a, i) {
          /* Der Kategoriename muss mitgesucht werden: Die Pizzen heißen
             "Margherita" oder "Salami", das Wort Pizza steht nur über
             der Gruppe. Ohne ihn fand "pizza" 3 von 11 Pizzen. */
          var heu = (a.name + " " + (a.beschreibung || "") + " "
                     + (a.nr || "") + " " + kat.name).toLowerCase();
          var passt = !wort || heu.indexOf(wort) > -1;
          if (karten[i]) { karten[i].hidden = !passt; }
          if (passt) { sichtbar += 1; }
        });
        gruppe.hidden = sichtbar === 0;
        gefunden += sichtbar;
      });

      if (wort) {
        anzeige.hidden = false;
        anzeige.textContent = gefunden === 0
          ? "Nichts gefunden. Versuch es mit einem anderen Wort."
          : gefunden + (gefunden === 1 ? " Gericht gefunden" : " Gerichte gefunden");
      } else {
        anzeige.hidden = true;
      }
    }

    feld.addEventListener("input", filtern);
    leeren.addEventListener("click", function () {
      feld.value = "";
      filtern();
      feld.focus();
    });
  }

  /* ------------------------------------------------- Bestellung */
  function istAbholung() {
    var g = document.querySelector('input[name="art"]:checked');
    return g && g.value === "abholung";
  }

  function kasseRechnen() {
    var zwischen = korb.reduce(function (s, z) { return s + z.einzel * z.menge; }, 0);
    var abholung = istAbholung();
    var zone = K.lieferzonen[zoneIndex];
    var liefer = abholung ? 0 : (zone ? zone.liefergebuehr : 0);
    var mindest = abholung ? 0 : (zone ? zone.mindestbestellwert : 0);

    document.getElementById("kZwischen").textContent = euro(zwischen);
    document.getElementById("kLieferLabel").textContent =
      abholung ? "Abholung" : "Lieferung";
    document.getElementById("kLiefer").textContent =
      liefer === 0 ? (abholung ? "—" : "kostenlos") : euro(liefer);
    document.getElementById("kGesamt").textContent = euro(zwischen + liefer);

    var hinweis = document.getElementById("kasseHinweis");
    var knopf = document.getElementById("bestellAbsenden");
    if (!abholung && zwischen < mindest) {
      hinweis.className = "hinweis hinweis--warn";
      hinweis.textContent = "Für deine Entfernung liegt der Mindestbestellwert bei "
        + euro(mindest) + ". Es fehlen noch " + euro(mindest - zwischen)
        + " — oder du holst selbst ab.";
      knopf.disabled = true;
      knopf.style.opacity = "0.5";
      return false;
    }
    hinweis.className = "hinweis";
    hinweis.textContent = abholung
      ? "Abholung bei uns am Anemonenweg 6, " + K.betrieb.oeffnungszeiten_kurz + "."
      : "Wir liefern täglich von 12 bis 21 Uhr.";
    knopf.disabled = false;
    knopf.style.opacity = "1";
    return true;
  }

  function adressfelderZeigen() {
    var ab = istAbholung();
    document.getElementById("adressfelder").hidden = ab;
    ["fStrasse", "fPlz", "fOrt"].forEach(function (id) {
      document.getElementById(id).required = !ab;
    });
    kasseRechnen();
  }

  function pflichtPruefen() {
    var fehlt = [];
    var felder = [["fName", "Name"], ["fTel", "Telefonnummer"]];
    if (!istAbholung()) {
      felder.push(["fStrasse", "Straße"], ["fPlz", "PLZ"], ["fOrt", "Ort"]);
    }
    felder.forEach(function (paar) {
      var e = document.getElementById(paar[0]);
      var leer = !e.value.trim();
      e.setAttribute("aria-invalid", leer ? "true" : "false");
      if (leer) { fehlt.push(paar[1]); }
    });
    return fehlt;
  }

  function bestelltextBauen() {
    var abholung = istAbholung();
    var zwischen = korb.reduce(function (s, z) { return s + z.einzel * z.menge; }, 0);
    var zone = K.lieferzonen[zoneIndex];
    var liefer = abholung ? 0 : (zone ? zone.liefergebuehr : 0);
    var zeitart = document.getElementById("fZeit").value;
    var uhr = document.getElementById("fUhrzeit").value;
    var hinweis = document.getElementById("fHinweis").value.trim();

    var t = [];
    t.push("NEUE BESTELLUNG");
    t.push(abholung ? "Abholung" : "Lieferung");
    t.push("");
    korb.forEach(function (z) {
      var opt = [];
      if (z.groesse) { opt.push(z.groesse); }
      if (z.optionen.fleisch) { opt.push(z.optionen.fleisch); }
      if (z.optionen.beilage) { opt.push(z.optionen.beilage); }
      if (z.optionen.sauce) { opt.push(z.optionen.sauce); }
      t.push(z.menge + "x " + (z.nr ? z.nr + ". " : "") + z.name
             + (opt.length ? " (" + opt.join(", ") + ")" : "")
             + "  " + euro(z.einzel * z.menge));
    });
    t.push("");
    t.push("Zwischensumme: " + euro(zwischen));
    if (!abholung) {
      t.push("Lieferung: " + (liefer === 0 ? "kostenlos" : euro(liefer)));
    }
    t.push("GESAMT: " + euro(zwischen + liefer));
    t.push("");
    t.push("Name: " + document.getElementById("fName").value.trim());
    t.push("Telefon: " + document.getElementById("fTel").value.trim());
    if (!abholung) {
      t.push("Adresse: " + document.getElementById("fStrasse").value.trim()
             + ", " + document.getElementById("fPlz").value.trim()
             + " " + document.getElementById("fOrt").value.trim());
      if (zone) { t.push("Entfernung laut Auswahl: " + zone.von_km + "-" + zone.bis_km + " km"); }
    }
    t.push("Wann: " + (zeitart === "spaeter" && uhr ? "um " + uhr + " Uhr"
                                                    : "so schnell wie möglich"));
    if (hinweis) { t.push("Anmerkung: " + hinweis); }
    t.push("");
    t.push("Zahlung: " + zahlungstext());
    t.push("");
    t.push("Bon drucken (antippen, Druck startet von allein):");
    t.push(bonLink());
    return t.join("\n");
  }

  /* Die Bestellung steckt als Daten im Link. Der Laden tippt ihn in der
     WhatsApp-Nachricht an und bekommt den Bon zum Drucken - ohne Server,
     ohne Konto, ohne laufende Kosten. */
  function bonDaten() {
    var abholung = istAbholung();
    var zwischen = korb.reduce(function (s, z) { return s + z.einzel * z.menge; }, 0);
    var zone = K.lieferzonen[zoneIndex];
    var liefer = abholung ? 0 : (zone ? zone.liefergebuehr : 0);
    var zeitart = document.getElementById("fZeit").value;
    var uhr = document.getElementById("fUhrzeit").value;
    var jetzt = new Date();

    return {
      art: abholung ? "abholung" : "lieferung",
      zeitpunkt: jetzt.toLocaleString("de-DE",
        { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" }),
      wann: (zeitart === "spaeter" && uhr) ? uhr + " Uhr" : "so schnell wie möglich",
      posten: korb.map(function (z) {
        var opt = [];
        if (z.groesse) { opt.push(z.groesse); }
        if (z.optionen.fleisch) { opt.push(z.optionen.fleisch); }
        if (z.optionen.beilage) { opt.push(z.optionen.beilage); }
        if (z.optionen.sauce) { opt.push(z.optionen.sauce); }
        return { menge: z.menge, nr: z.nr, name: z.name,
                 optionen: opt, summe: z.einzel * z.menge };
      }),
      zwischen: zwischen,
      liefer: liefer,
      gesamt: zwischen + liefer,
      zahlung: zahlungstext(),
      name: document.getElementById("fName").value.trim(),
      telefon: document.getElementById("fTel").value.trim(),
      adresse: abholung ? "" : (document.getElementById("fStrasse").value.trim()
               + ", " + document.getElementById("fPlz").value.trim()
               + " " + document.getElementById("fOrt").value.trim()),
      zone: (abholung || !zone) ? "" : zone.von_km + "-" + zone.bis_km + " km",
      anmerkung: document.getElementById("fHinweis").value.trim()
    };
  }

  function nachBase64(s) {
    var bytes = new TextEncoder().encode(s);
    var roh = "";
    bytes.forEach(function (b) { roh += String.fromCharCode(b); });
    return btoa(roh).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  }

  function bonLink() {
    var basis = window.location.href.split("?")[0].split("#")[0]
                  .replace(/index\.html$/, "");
    return basis + "bon.html?druck=1&b=" + nachBase64(JSON.stringify(bonDaten()));
  }

  /* Meldet die Bestellung zusaetzlich an den Laden, damit der Bon dort von
     allein aus dem Drucker kommt - im Betrieb bleibt keine Zeit, in
     WhatsApp nachzusehen. Steht in den Daten keine Adresse, passiert hier
     nichts und die Bestellung laeuft wie bisher ueber WhatsApp.
     Die Meldung ist bewusst ein Zusatz, kein Ersatz: faellt sie aus,
     merkt der Gast davon nichts. */
  function anDenLadenMelden() {
    var ziel = K.bestellserver && K.bestellserver.adresse;
    if (!ziel) { return; }
    try {
      var nutzlast = JSON.stringify({
        bon: bonDaten(),
        text: bestelltextBauen()
      });
      if (navigator.sendBeacon) {
        navigator.sendBeacon(ziel, new Blob([nutzlast],
                             { type: "text/plain;charset=UTF-8" }));
      } else {
        fetch(ziel, { method: "POST", body: nutzlast, keepalive: true,
                      headers: { "Content-Type": "text/plain;charset=UTF-8" } })
          .catch(function () { });
      }
    } catch (e) { /* Der Gast soll davon nichts merken. */ }
  }

  /* Online-Zahlung ist vorbereitet: Sobald in den Daten eine
     PayPal-Kennung steht, wird hier umgeschaltet. Ohne Kennung bleibt es
     bei der Zahlung vor Ort - lieber ehrlich als ein Knopf, der nichts tut. */
  function zahlungAktiv() {
    return !!(K.zahlung && K.zahlung.paypal_id);
  }
  function zahlungstext() {
    if (zahlungAktiv()) { return "online bezahlt"; }
    return "bei " + (istAbholung() ? "Abholung" : "Lieferung");
  }

  function kasseVerdrahten() {
    document.getElementById("zurKasse").addEventListener("click", function () {
      if (!korb.length) { return; }
      fensterZu("schub");
      adressfelderZeigen();
      fensterAuf("kasse");
    });
    document.getElementById("kasseZu").addEventListener("click", function () { fensterZu("kasse"); });
    document.getElementById("kasseHinter").addEventListener("click", function () { fensterZu("kasse"); });

    Array.prototype.forEach.call(
      document.querySelectorAll('input[name="art"]'),
      function (r) { r.addEventListener("change", adressfelderZeigen); });

    document.getElementById("fZeit").addEventListener("change", function () {
      document.getElementById("uhrzeitFeld").hidden = this.value !== "spaeter";
    });

    document.getElementById("bestellAbsenden").addEventListener("click", function () {
      var fehlt = pflichtPruefen();
      var hinweis = document.getElementById("kasseHinweis");
      if (fehlt.length) {
        hinweis.className = "hinweis hinweis--warn";
        hinweis.textContent = "Bitte noch ausfüllen: " + fehlt.join(", ") + ".";
        var erstes = document.querySelector('[aria-invalid="true"]');
        if (erstes) { erstes.focus(); }
        return;
      }
      if (!kasseRechnen()) { return; }
      var text = bestelltextBauen();
      anDenLadenMelden();
      var ziel = "https://wa.me/" + K.betrieb.whatsapp
               + "?text=" + encodeURIComponent(text);
      window.open(ziel, "_blank", "noopener");
    });
  }

  /* ------------------------------------------------- Fenster */
  function fensterAuf(id) {
    document.getElementById(id).hidden = false;
    document.body.style.overflow = "hidden";
  }
  function fensterZu(id) {
    document.getElementById(id).hidden = true;
    document.body.style.overflow = "";
  }

  /* ------------------------------------------------- Start */
  function start() {
    statusSetzen();
    window.setInterval(statusSetzen, 60000);
    telefonSetzen();
    karteBauen();
    zonenBauen();
    kennzBauen();
    korbZeichnen();

    document.getElementById("korbOeffnen").addEventListener("click", function () {
      fensterAuf("schub");
    });
    document.getElementById("schubZu").addEventListener("click", function () { fensterZu("schub"); });
    document.getElementById("schubHinter").addEventListener("click", function () { fensterZu("schub"); });
    document.getElementById("wahlZu").addEventListener("click", function () { fensterZu("wahl"); });
    document.getElementById("wahlHinter").addEventListener("click", function () { fensterZu("wahl"); });
    document.getElementById("wahlDazu").addEventListener("click", wahlUebernehmen);

    kasseVerdrahten();
    sucheVerdrahten();

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") { fensterZu("schub"); fensterZu("wahl"); }
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", start);
  } else {
    start();
  }
})();
