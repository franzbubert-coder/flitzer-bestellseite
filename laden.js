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

  /* Liefern ist nicht gleich geoeffnet: ab 12 Uhr, Fr+Sa bis 22.
     Die Zeiten stehen in der Karte, nicht hier. */
  function heuteLiefert() {
    var tage = (K.betrieb && K.betrieb.lieferzeiten_tage) || [];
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
    var lief = heuteLiefert();
    var liefert = !!lief && std >= lief.von && std < lief.bis;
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
    /* Extras (Oliven, Champignons ...) kosten Aufpreis. Sie erscheinen nur,
       wenn in der Karte welche MIT Preis hinterlegt sind - sonst waere der
       Gast ueberrascht, was er am Ende zahlt. */
    var extras = extrasFuer(a);
    var brauchtWahl = a.fleischwahl || a.saucenwahl || a.beilagenwahl
                      || extras.length;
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
    if (extras.length) {
      koerper.appendChild(extraGruppe(extras));
    }
    fensterAuf("wahl");
  }

  /* Welche Extras gelten fuer diesen Artikel? Nur solche mit gesetztem Preis:
     ein Extra ohne Preis waere ein Versprechen, das die Kasse nicht kennt. */
  function extrasFuer(a) {
    if (!a.extrawahl || !K.extras_zur_auswahl) { return []; }
    return K.extras_zur_auswahl.filter(function (e) {
      return e && e.name && typeof e.preis === "number" && e.preis >= 0;
    });
  }

  function extraGruppe(extras) {
    var g = el("div", "wahlgruppe");
    var h = el("h3", null, "Noch etwas drauf? ");
    h.appendChild(el("span", "wahlgruppe__pflicht", "· mehrere möglich"));
    g.appendChild(h);
    extras.forEach(function (e) {
      var label = el("label", "wahloption");
      var input = document.createElement("input");
      input.type = "checkbox";
      input.name = "extra";
      input.value = e.name;
      input.setAttribute("data-preis", String(e.preis));
      label.appendChild(input);
      label.appendChild(el("span", null, e.name + " (+" + euro(e.preis) + ")"));
      g.appendChild(label);
    });
    g.appendChild(el("p", "gruppe__hinweis",
                     "Der Aufpreis steht sofort im Warenkorb."));
    return g;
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
    var gewaehlteExtras = [].slice.call(
      document.querySelectorAll('input[name="extra"]:checked')
    );
    if (gewaehlteExtras.length) {
      optionen.extra = gewaehlteExtras.map(function (i) { return i.value; })
                                      .join(" + ");
      optionen.aufpreis = gewaehlteExtras.reduce(function (s, i) {
        return s + (parseFloat(i.getAttribute("data-preis")) || 0);
      }, 0);
    }
    korbDazu(offenerArtikel.artikel, offenerArtikel.vorgabe, optionen);
    fensterZu("wahl");
    offenerArtikel = null;
  }

  /* ------------------------------------------------- Warenkorb */
  function korbDazu(a, vorgabe, optionen) {
    var kennung = [a.nr || a.name, vorgabe.groesse || "", optionen.fleisch || "",
                   optionen.beilage || "", optionen.sauce || "",
                   optionen.extra || ""].join("|");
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
        einzel: vorgabe.preis + (optionen.aufpreis || 0),
        menge: 1
      });
    }
    korbZeichnen();
  }

  function korbZeichnen() {
    var anzahl = korb.reduce(function (s, z) { return s + z.menge; }, 0);
    var zwischen = korb.reduce(function (s, z) { return s + z.einzel * z.menge; }, 0);
    /* Solange die Adresse fehlt, steht die Zone nicht fest. Dann darf hier
       keine Gebuehr stehen, auch keine Null - der Gast soll am Ende nicht
       ueberrascht werden. */
    var abholung = istAbholung();
    var offen = !zoneSicher && !abholung;
    var zone = (offen || abholung) ? null : K.lieferzonen[zoneIndex];
    var liefer = zone ? zone.liefergebuehr : 0;

    Array.prototype.forEach.call(document.querySelectorAll(".korbart__knopf"), function (b) {
      b.setAttribute("aria-checked",
        String((b.getAttribute("data-art") === "abholung") === !!abholung));
    });
    document.getElementById("sumLieferLabel").textContent = abholung ? "Abholung" : "Lieferung";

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
      if (z.optionen.extra) { opt.push("extra: " + z.optionen.extra); }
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
    document.getElementById("sumLiefer").textContent = abholung ? "keine Gebühr"
      : (offen ? "nach Adresse" : (liefer === 0 ? "kostenlos" : euro(liefer)));
    document.getElementById("sumGesamt").textContent =
      offen ? euro(zwischen) + " + Lieferung" : euro(zwischen + liefer);

    var hinweis = document.getElementById("korbHinweis");
    var kasse = document.getElementById("zurKasse");
    if (offen) {
      hinweis.className = "hinweis";
      hinweis.textContent = korb.length
        ? "Die Liefergebühr rechnen wir im nächsten Schritt aus deiner Adresse aus."
        : "";
      kasse.disabled = korb.length === 0;
      kasse.style.opacity = korb.length ? "1" : "0.5";
    } else if (zone && zwischen < zone.mindestbestellwert) {
      var fehlt = zone.mindestbestellwert - zwischen;
      hinweis.className = "hinweis hinweis--warn";
      hinweis.textContent = "Für diese Entfernung liegt der Mindestbestellwert bei "
        + euro(zone.mindestbestellwert) + ". Es fehlen noch " + euro(fehlt) + ".";
      kasse.disabled = true;
      kasse.style.opacity = "0.5";
    } else {
      hinweis.className = "hinweis";
      hinweis.textContent = !korb.length ? ""
        : (abholung ? "Abholung bei uns am Anemonenweg 6." : "Lieferzeit etwa 45 Minuten.");
      kasse.disabled = korb.length === 0;
      kasse.style.opacity = korb.length ? "1" : "0.5";
    }
  }

  /* ------------------------------------------------- Zonen
     Der Kunde wollte das ausdruecklich: "dass die Lieferkosten automatisch
     berechnet werden, nicht dass der Kunde selber aussuchen muss, wie weit
     er weg wohnt" (Wunsch vom 08.12.).

     Die Zone kommt aus der Adresse, die der Gast ohnehin eingibt. Das
     Verzeichnis dazu liegt in der Karte und wird im Browser durchsucht -
     bewusst OHNE Anfrage an einen Kartendienst: sonst ginge die Adresse
     jedes Gastes an ein fremdes Unternehmen, und das muesste in der
     Datenschutzerklaerung stehen. So verlaesst die Adresse das Geraet
     erst, wenn der Gast die Bestellung selbst abschickt.

     Ist eine Strasse nicht im Verzeichnis oder gibt es sie in mehreren
     Stadtteilen mit verschiedenen Zonen, fragt die Seite nach dem
     Stadtteil. Das ist eine Frage, die jeder beantworten kann - anders
     als die nach der eigenen Entfernung in Kilometern. */

  var zoneSicher = false;     // steht die Zone fest?
  var zoneOrt = "";           // Stadtteil, aus dem sie kommt

  /* "Hauptstraße", "Hauptstr.", "Haupt Strasse" sollen dasselbe treffen. */
  function strSchluessel(s) {
    return String(s || "")
      .toLowerCase()
      .replace(/ä/g, "ae").replace(/ö/g, "oe").replace(/ü/g, "ue").replace(/ß/g, "ss")
      .replace(/[0-9]/g, " ")                      // Hausnummer weg
      .replace(/stra(ss|s)e\b/g, "str")
      .replace(/str\./g, "str")
      .replace(/[^a-z]/g, "");
  }

  /* Nur Stadtteile, in die wirklich geliefert wird. Zone -1 heisst
     "zu weit" - die stehen trotzdem in der Karte, damit die Seite einem
     Gast von dort eine klare Antwort geben kann statt einer falschen
     Gebuehr. */
  function orte() {
    return ((K.lieferorte && K.lieferorte.stadtteile) || [])
      .filter(function (o) { return o.zone >= 0; });
  }
  function orteAlle() { return (K.lieferorte && K.lieferorte.stadtteile) || []; }

  /* Die Zone der gerade gewaehlten Option. */
  function gewaehlteZone(auswahl) {
    var o = auswahl.options[auswahl.selectedIndex];
    return o ? parseInt(o.getAttribute("data-zone"), 10) : -1;
  }

  function zuWeitText() {
    return "Zu dieser Adresse liefern wir leider nicht — sie liegt außerhalb "
         + "unseres Liefergebiets. Abholen geht natürlich immer, oder ruf uns "
         + "kurz an: <b>" + K.betrieb.telefon + "</b>.";
  }

  /* Zonen zu einer Strasse. Das Verzeichnis ist nach Postleitzahl
     geschlüsselt, denn eine "Hauptstraße" gibt es im Umkreis gut ein
     Dutzend Mal: über alle Orte zusammen ist sie wertlos, innerhalb von
     38446 dagegen eindeutig. Steht die PLZ noch nicht fest, werden alle
     Gebiete zusammengenommen — bleibt dabei eine Zone übrig, reicht das
     auch. Ein einzelner Zahlenwert heißt eindeutig, eine Liste heißt
     "kommt mehrfach vor oder reicht über eine Zonengrenze". */
  function zonenZurStrasse(strasse, plz) {
    var verz = (K.lieferorte && K.lieferorte.strassen) || {};
    var k = strSchluessel(strasse);
    if (!k) { return null; }

    function ausGebiet(g) {
      var t = g ? g[k] : undefined;
      if (t === undefined || t === null) { return null; }
      return (typeof t === "number") ? [t] : t;
    }

    var p = String(plz || "").trim();
    if (/^[0-9]{5}$/.test(p)) { return ausGebiet(verz[p]); }

    var alle = [];
    Object.keys(verz).forEach(function (gebiet) {
      (ausGebiet(verz[gebiet]) || []).forEach(function (z) {
        if (alle.indexOf(z) === -1) { alle.push(z); }
      });
    });
    return alle.length ? alle.sort(function (a, b) { return a - b; }) : null;
  }

  function plzBekannt(plz) {
    return orte().some(function (o) { return o.plz === String(plz).trim(); });
  }

  /* Eine PLZ kann beides enthalten: 38446 reicht von Hellwinkel (0,8 km)
     bis Neindorf (14,4 km). Darum darf die PLZ allein nie ablehnen - sie
     grenzt nur die Stadtteile ein, nach denen gefragt wird. */
  function stadtteileZurPlz(plz) {
    return orteAlle().filter(function (o) { return o.plz === String(plz).trim(); });
  }

  /* Setzt zoneIndex aus den Adressfeldern und sagt, was zu tun ist. */
  /* Jede Zonenaenderung wirkt auf beide Summen - Warenkorb und Kasse. */
  function summenNeu() { korbZeichnen(); kasseRechnen(); }

  function zoneAusAdresse() {
    var feldS = document.getElementById("fStrasse");
    var feldP = document.getElementById("fPlz");
    var feldT = document.getElementById("fStadtteil");
    var kasten = document.getElementById("stadtteilFeld");
    var zeile = document.getElementById("entfernungZeile");
    if (!feldS || !zeile) { return; }

    var strasse = feldS.value.trim();
    var plz = feldP.value.trim();

    function sagen(text, warn) {
      zeile.hidden = false;
      zeile.className = "entfernung" + (warn ? " entfernung--warn" : "");
      zeile.innerHTML = text;
    }
    function stadtteileAnbieten(liste, grund) {
      kasten.hidden = false;
      /* Auswahl nur neu aufbauen, wenn sich die Liste geaendert hat -
         sonst springt sie dem Gast beim Tippen unter den Fingern weg. */
      var kennung = liste.map(function (o) { return o.name; }).join("|");
      if (feldT.getAttribute("data-liste") !== kennung) {
        feldT.setAttribute("data-liste", kennung);
        feldT.innerHTML = "";
        var leer = document.createElement("option");
        leer.value = ""; leer.textContent = "Bitte auswählen";
        feldT.appendChild(leer);
        liste.forEach(function (o) {
          var opt = document.createElement("option");
          /* Der Name ist der Wert, nicht die Zone: mehrere Stadtteile
             teilen sich eine Zone, und bei gleichem Wert trifft ein
             spaeteres select.value immer die erste Option - dann stuende
             im Bon ein anderer Stadtteil als der gewaehlte. */
          opt.value = o.name;
          opt.setAttribute("data-zone", String(o.zone));
          opt.textContent = o.name;
          feldT.appendChild(opt);
        });
      }
      if (feldT.value === "") {
        zoneSicher = false;
        sagen(grund, false);
      } else if (gewaehlteZone(feldT) < 0) {
        zoneSicher = false;
        sagen(zuWeitText(), true);
      } else {
        zoneIndex = gewaehlteZone(feldT);
        zoneSicher = true;
        zoneOrt = feldT.value;
        zeigeGebuehr();
      }
    }

    if (istAbholung()) {
      kasten.hidden = true; zeile.hidden = true;
      zoneSicher = true; summenNeu(); return;
    }

    if (strasse.length < 3 && !plz) {
      kasten.hidden = true; zeile.hidden = true;
      zoneSicher = false; summenNeu(); return;
    }

    var vollePlz = /^[0-9]{5}$/.test(plz);

    /* Eine PLZ, die in unserer Liste gar nicht vorkommt, ist sicher zu
       weit weg - da brauchen wir keine Stadtteilfrage mehr. */
    if (vollePlz && !stadtteileZurPlz(plz).length) {
      kasten.hidden = true;
      zoneSicher = false;
      sagen(zuWeitText(), true);
      summenNeu(); return;
    }

    var kandidaten = zonenZurStrasse(strasse, plz);

    /* Strasse im Verzeichnis und eindeutig: fertig, keine Rueckfrage. */
    if (kandidaten && kandidaten.length === 1) {
      kasten.hidden = true;
      if (kandidaten[0] < 0) {
        zoneSicher = false;
        sagen(zuWeitText(), true);
      } else {
        zoneIndex = kandidaten[0];
        zoneSicher = true;
        zoneOrt = "";
        zeigeGebuehr();
      }
      summenNeu(); return;
    }

    /* Sonst: Stadtteile zeigen, auf die PLZ eingegrenzt. */
    var liste = vollePlz ? stadtteileZurPlz(plz) : orteAlle();
    if (kandidaten) {
      var enger = liste.filter(function (o) {
        return kandidaten.indexOf(o.zone) !== -1;
      });
      if (enger.length) { liste = enger; }
    }

    if (!liste.length) {
      kasten.hidden = true; zeile.hidden = true;
      zoneSicher = false; summenNeu(); return;
    }

    /* Bleibt nur eine Zone uebrig, ist auch das eindeutig. */
    var nurEine = liste.every(function (o) { return o.zone === liste[0].zone; });
    if (nurEine) {
      kasten.hidden = true;
      if (liste[0].zone < 0) {
        zoneSicher = false;
        sagen(zuWeitText(), true);
      } else {
        zoneIndex = liste[0].zone;
        zoneSicher = true;
        zoneOrt = (liste.length === 1) ? liste[0].name : "";
        zeigeGebuehr();
      }
      summenNeu(); return;
    }

    liste = liste.slice().sort(function (a, b) { return a.km - b.km; });
    stadtteileAnbieten(liste, kandidaten
      ? "Diese Straße gibt es bei uns mehrfach — sag uns kurz den Stadtteil."
      : "Sag uns kurz den Stadtteil, dann rechnen wir die Liefergebühr aus.");
    summenNeu();
  }

  function zeigeGebuehr() {
    var zeile = document.getElementById("entfernungZeile");
    var z = K.lieferzonen[zoneIndex];
    if (!z) { zeile.hidden = true; return; }
    zeile.hidden = false;
    zeile.className = "entfernung";
    zeile.innerHTML = "Liefergebühr für deine Adresse: <b>"
      + (z.liefergebuehr === 0 ? "kostenlos" : euro(z.liefergebuehr))
      + "</b> · Mindestbestellwert " + euro(z.mindestbestellwert) + ".";
  }

  function zonenBauen() {
    var tabelle = document.getElementById("zonenTabelle");
    tabelle.innerHTML = "";

    K.lieferzonen.forEach(function (z) {
      var tr = document.createElement("tr");
      var td1 = document.createElement("td");
      /* Eine Zone kann eine Sonderregel für bestimmte Orte sein statt
         einer Entfernungsstufe. Dann stehen die Orte in der Tabelle —
         sonst stünden dort zwei Zeilen mit derselben Kilometerangabe
         und verschiedenen Preisen, und niemand wüsste, welche gilt. */
      td1.textContent = z.bezeichnung
        ? z.bezeichnung
        : z.von_km + " – " + z.bis_km + " km";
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
    });

    ["fStrasse", "fPlz", "fOrt"].forEach(function (id) {
      var f = document.getElementById(id);
      if (f) { f.addEventListener("input", zoneAusAdresse); }
    });
    var st = document.getElementById("fStadtteil");
    if (st) {
      st.addEventListener("change", function () {
        var zeile = document.getElementById("entfernungZeile");
        if (st.value === "") {
          zoneSicher = false;
          zeile.hidden = true;
        } else if (gewaehlteZone(st) < 0) {
          /* Ein Stadtteil ausserhalb des Gebiets - etwa Almke oder
             Neindorf, die zur Wolfsburger PLZ 38446 gehoeren, aber ueber
             14 km entfernt liegen. Hier muss eine klare Absage stehen,
             keine Gebuehr. */
          zoneSicher = false;
          zeile.hidden = false;
          zeile.className = "entfernung entfernung--warn";
          zeile.innerHTML = zuWeitText();
        } else {
          zoneIndex = gewaehlteZone(st);
          zoneSicher = true;
          zoneOrt = st.value;
          zeigeGebuehr();
        }
        summenNeu();
      });
    }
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
    var offen = !abholung && !zoneSicher;
    var zone = offen ? null : K.lieferzonen[zoneIndex];
    var liefer = abholung ? 0 : (zone ? zone.liefergebuehr : 0);
    var mindest = abholung ? 0 : (zone ? zone.mindestbestellwert : 0);

    document.getElementById("kZwischen").textContent = euro(zwischen);
    document.getElementById("kLieferLabel").textContent =
      abholung ? "Abholung" : "Lieferung";
    document.getElementById("kLiefer").textContent = abholung ? "—"
      : (offen ? "nach Adresse" : (liefer === 0 ? "kostenlos" : euro(liefer)));
    document.getElementById("kGesamt").textContent =
      offen ? euro(zwischen) + " + Lieferung" : euro(zwischen + liefer);

    var hinweis = document.getElementById("kasseHinweis");
    var knopf = document.getElementById("bestellAbsenden");

    /* Ohne feststehende Zone darf nichts abgeschickt werden - sonst
       stuende auf dem Bon eine Gebuehr, die niemand geprueft hat. */
    if (offen) {
      hinweis.className = "hinweis";
      hinweis.textContent = "Trag deine Adresse ein, dann rechnen wir die "
        + "Liefergebühr aus.";
      knopf.disabled = true;
      knopf.style.opacity = "0.5";
      return false;
    }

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
      : "Wir liefern So–Do 12–21 Uhr, Fr+Sa 12–22 Uhr.";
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
    zoneAusAdresse();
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
      if (z.optionen.extra) { opt.push("extra: " + z.optionen.extra); }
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
      if (zone) { t.push("Entfernung: " + zone.von_km + "-" + zone.bis_km + " km"
                         + (zoneOrt ? " (" + zoneOrt + ")" : "")); }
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
        if (z.optionen.extra) { opt.push("extra: " + z.optionen.extra); }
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
      zone: (abholung || !zone) ? ""
            : zone.von_km + "-" + zone.bis_km + " km"
              + (zoneOrt ? " (" + zoneOrt + ")" : ""),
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

  /* Meldet die Bestellung an den Laden, damit der Bon dort von allein aus
     dem Drucker kommt - im Betrieb bleibt keine Zeit, in WhatsApp
     nachzusehen.

     Diese Stelle ist der Hauptweg, nicht mehr nur ein Zusatz: Coemert hat
     am 23.12. ausdruecklich gesagt, dass WhatsApp aus der Bestellung
     herausbleiben soll ("wir wollten ja WhatsApp komplett weglassen").
     Deshalb wird hier auf die Antwort der Annahmestelle gewartet -
     sendBeacon gibt keine, und ohne Antwort wuesste niemand, ob die
     Bestellung angekommen ist.

     Rueckgabe: true, wenn die Annahmestelle die Bestellung bestaetigt hat.
     Bei false faellt die Bestellseite auf WhatsApp zurueck, damit keine
     Bestellung verloren geht. */
  function anDenLadenMelden() {
    var ziel = K.bestellserver && K.bestellserver.adresse;
    if (!ziel) { return Promise.resolve(false); }

    var nutzlast;
    try {
      nutzlast = JSON.stringify({ bon: bonDaten(), text: bestelltextBauen() });
    } catch (e) {
      return Promise.resolve(false);
    }

    /* Haengt die Annahmestelle, darf der Gast nicht ewig warten. Nach acht
       Sekunden gilt sie als ausgefallen und WhatsApp uebernimmt. */
    var abbruch = new AbortController();
    var uhr = setTimeout(function () { abbruch.abort(); }, 8000);

    return fetch(ziel, {
      method: "POST",
      body: nutzlast,
      signal: abbruch.signal,
      headers: { "Content-Type": "text/plain;charset=UTF-8" }
    })
      .then(function (a) { return a.ok ? a.json() : null; })
      .then(function (d) { return !!(d && d.ok); })
      .catch(function () { return false; })
      .then(function (erfolg) { clearTimeout(uhr); return erfolg; });
  }

  /* Faellt die Annahmestelle aus, geht die Bestellung weiter ueber
     WhatsApp. Das ist die Rueckfallebene, nicht der Normalfall. */
  function ueberWhatsappSenden(text) {
    var ziel = "https://wa.me/" + K.betrieb.whatsapp
             + "?text=" + encodeURIComponent(text);
    window.open(ziel, "_blank", "noopener");
  }

  function annahmestelleAktiv() {
    return !!(K.bestellserver && K.bestellserver.adresse);
  }

  /* Ohne WhatsApp sieht der Gast sonst gar nichts - das Fenster, das sich
     frueher oeffnete, war seine einzige Bestaetigung. */
  function bestaetigungZeigen() {
    var fach = document.getElementById("bestaetigtFach");
    var text = document.getElementById("bestaetigtText");
    if (text) {
      text.textContent = istAbholung()
        ? "Sie wird ausgedruckt und zur Abholung vorbereitet."
        : "Sie wird ausgedruckt und auf den Weg gebracht.";
    }
    if (fach) {
      fach.hidden = false;
      fach.scrollIntoView({ block: "nearest" });
    }
    var h = document.getElementById("kasseHinweis");
    if (h) { h.textContent = ""; h.className = "hinweis"; }
  }

  function hinweisSetzen(satz) {
    var h = document.getElementById("kasseHinweis");
    if (!h) { return; }
    h.className = "hinweis hinweis--warn";
    h.textContent = satz;
  }

  /* Zahlung per PayPal.
     Die Seite liegt ohne Server im Netz. Sie kann darum nicht erfahren,
     ob eine Zahlung tatsaechlich angekommen ist - dafuer braeuchte es
     eine Rueckmeldung von PayPal an einen eigenen Rechner.

     Deshalb darf hier nie "online bezahlt" stehen. Das waere eine
     Behauptung ueber Geld, das niemand geprueft hat: Der Fahrer faehrt
     los, der Bon sagt "bezahlt", und im Laden merkt es keiner. Die Seite
     oeffnet stattdessen PayPal mit dem richtigen Betrag, und auf dem Bon
     steht, dass die Zahlung in der PayPal-App zu pruefen ist.

     Scharf wird das erst, wenn in den Daten eine PayPal-Kennung steht. */
  function zahlungAktiv() {
    return !!(K.zahlung && K.zahlung.paypal_id);
  }
  function zahlungstext() {
    if (zahlungAktiv() && paypalGewaehlt()) {
      return "per PayPal angekündigt — bitte in der PayPal-App prüfen";
    }
    return "bei " + (istAbholung() ? "Abholung" : "Lieferung");
  }
  function paypalGewaehlt() {
    var g = document.querySelector('input[name="zahlart"]:checked');
    return !!(g && g.value === "paypal");
  }
  /* Die fertige PayPal-Adresse mit Betrag UND Waehrung. Ohne das
     angehaengte EUR raet PayPal.Me die Waehrung aus dem Besucherland -
     ein Gast mit anderer Spracheinstellung bekommt dann einen Betrag
     in Fremdwaehrung vorgeschlagen. */
  function paypalAdresse(betrag) {
    var kennung = String(K.zahlung.paypal_id).replace(/^.*paypal\.me\//i, "");
    return "https://www.paypal.com/paypalme/" + encodeURIComponent(kennung)
           + "/" + betrag.toFixed(2) + "EUR";
  }

  /* PayPal wird NICHT per window.open geoeffnet.

     Ein Klick darf genau EIN Fenster oeffnen. Das erste geht an WhatsApp
     mit der Bestellung, das zweite verwirft der Browser stillschweigend -
     ohne Fehlermeldung. Real passiert am 20.12.2026: Der Gast landete nie
     bei PayPal, musste den Laden dort von Hand suchen und den Betrag
     selbst eintippen.

     Stattdessen erscheint hier ein sichtbarer Knopf. Sein Antippen ist ein
     echter Nutzerklick und wird nie geblockt. */
  function paypalKnopfZeigen(betrag) {
    var fach = document.getElementById("paypalFach");
    var knopf = document.getElementById("paypalKnopf");
    var summe = document.getElementById("paypalSumme");
    if (!fach || !knopf) { return; }
    knopf.href = paypalAdresse(betrag);
    if (summe) { summe.textContent = euro(betrag); }
    fach.hidden = false;
    knopf.focus();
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
      function (r) {
        r.addEventListener("change", adressfelderZeigen);
        r.addEventListener("change", korbZeichnen);
      });

    /* Liefern/Abholen im Warenkorb stellt dieselbe Auswahl um wie im
       Bestellschritt - es gibt nur eine Wahrheit, die Radios im Formular. */
    Array.prototype.forEach.call(document.querySelectorAll(".korbart__knopf"), function (b) {
      b.addEventListener("click", function () {
        var ziel = document.querySelector(
          'input[name="art"][value="' + b.getAttribute("data-art") + '"]');
        if (!ziel || ziel.checked) { return; }
        ziel.checked = true;
        ziel.dispatchEvent(new Event("change", { bubbles: true }));
      });
    });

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
      datenMerken();

      /* PayPal erst nach der Bestellung. Andersherum landet die
         Bestellung nie im Laden, wenn der Gast im PayPal-Fenster
         abbricht - und der Laden wuesste von nichts. */
      var knopf = this;
      var summeZeigen = function () {
        if (!(zahlungAktiv() && paypalGewaehlt())) { return; }
        var summe = korb.reduce(function (s, z) { return s + z.einzel * z.menge; }, 0);
        var zn = istAbholung() ? null : K.lieferzonen[zoneIndex];
        paypalKnopfZeigen(summe + (zn ? zn.liefergebuehr : 0));
      };

      /* Ohne Annahmestelle bleibt es beim alten Weg. Das Fenster muss
         dann direkt im Klick geoeffnet werden - nach einem await wuerde
         der Browser es als ungefragtes Pop-up verwerfen. */
      if (!annahmestelleAktiv()) {
        ueberWhatsappSenden(text);
        summeZeigen();
        return;
      }

      knopf.disabled = true;
      var altText = knopf.textContent;
      knopf.textContent = "Wird gesendet …";

      anDenLadenMelden().then(function (angekommen) {
        knopf.disabled = false;
        knopf.textContent = altText;

        if (angekommen) {
          bestaetigungZeigen();
        } else {
          /* Die Annahmestelle antwortet nicht. Die Bestellung darf jetzt
             nicht still verschwinden - also doch ueber WhatsApp, und der
             Gast erfaehrt auch, warum. */
          hinweisSetzen("Die Bestellung konnte nicht direkt übermittelt "
                      + "werden. Sie wird jetzt über WhatsApp gesendet.");
          ueberWhatsappSenden(text);
        }
        summeZeigen();
      });
    });

    /* Die Auswahl erscheint nur, wenn es wirklich etwas auszuwaehlen
       gibt - also sobald eine PayPal-Kennung hinterlegt ist. */
    if (zahlungAktiv()) {
      document.getElementById("zahlartGruppe").hidden = false;
      document.getElementById("zahlhinweis").innerHTML =
        "<strong>Du kannst vor Ort oder mit PayPal bezahlen.</strong>"
        + "<span>Bei PayPal erscheint nach dem Abschicken ein Knopf mit "
        + "dem fertigen Betrag. Ein Tippen darauf, fertig.</span>";
      Array.prototype.forEach.call(
        document.querySelectorAll('input[name="zahlart"]'),
        function (r) { r.addEventListener("change", kasseRechnen); });
    }

    /* Der Hinweis unter dem Knopf muss die Wahrheit sagen. Steht die
       Annahmestelle noch nicht, laeuft die Bestellung weiter ueber
       WhatsApp - dann darf dort nichts anderes behauptet werden. */
    var ah = document.getElementById("absendeHinweis");
    if (ah && !annahmestelleAktiv()) {
      ah.textContent = "Mit dem Abschicken öffnet sich WhatsApp mit deiner "
                     + "fertigen Bestellung. Du musst sie nur noch senden.";
    }
  }

  /* ------------------------------------------------- Daten merken
     Wunsch des Kunden, mehrfach genannt: "dass die Leute sich registrieren,
     dass die Daten gespeichert sind, nicht dass jeder bei jeder Bestellung
     alles neu eingibt" (Wunsch vom 07.12. und 08.12.).

     Bewusst OHNE Konto, ohne Passwort, ohne Server: Name, Telefon und
     Adresse bleiben im Browser des Gastes. Fuer ihn fuehlt es sich an wie
     ein Konto - er tippt nie wieder etwas ein -, aber es gibt keine
     Zugangsdaten, die verloren gehen koennen, und im Laden liegen keine
     Kundendaten, die geschuetzt werden muessten. */
  var MERK_SCHLUESSEL = "flitzer.gast.v1";
  var MERK_FELDER = ["fName", "fTel", "fStrasse", "fPlz", "fOrt"];

  function merkKasten() { return document.getElementById("fMerken"); }

  function datenMerken() {
    var k = merkKasten();
    if (!k || !k.checked) { datenVergessen(); return; }
    try {
      var daten = {};
      MERK_FELDER.forEach(function (id) {
        var e = document.getElementById(id);
        daten[id] = e ? e.value.trim() : "";
      });
      /* Auch den Stadtteil merken. Sonst muesste der Gast ihn bei jeder
         Bestellung neu waehlen - genau das, was er sich sparen wollte. */
      daten.stadtteil = zoneOrt;
      window.localStorage.setItem(MERK_SCHLUESSEL, JSON.stringify(daten));
    } catch (e) { /* Privater Modus, voller Speicher: dann eben nicht. */ }
  }

  function datenHolen() {
    try {
      var roh = window.localStorage.getItem(MERK_SCHLUESSEL);
      if (!roh) { return; }
      var daten = JSON.parse(roh);
      var etwas = false;
      MERK_FELDER.forEach(function (id) {
        var e = document.getElementById(id);
        if (e && daten[id]) { e.value = daten[id]; etwas = true; }
      });
      var zeile = document.getElementById("merkZeile");
      if (etwas && zeile) { zeile.hidden = false; }

      /* Erst die Adressfelder auswerten - dabei baut sich die
         Stadtteilliste auf -, dann den gemerkten Stadtteil setzen. */
      if (etwas) {
        zoneAusAdresse();
        if (daten.stadtteil) {
          var st = document.getElementById("fStadtteil");
          if (st) {
            st.value = daten.stadtteil;
            if (st.value === daten.stadtteil) {
              st.dispatchEvent(new Event("change"));
            }
          }
        }
      }
    } catch (e) { /* Kaputter Eintrag: lieber leeres Formular als Absturz. */ }
  }

  function datenVergessen() {
    try { window.localStorage.removeItem(MERK_SCHLUESSEL); } catch (e) { }
  }

  /* ------------------------------------------------- Fenster */
  function fensterAuf(id) {
    document.getElementById(id).hidden = false;
    document.body.style.overflow = "hidden";
  }
  function fensterZu(id) {
    document.getElementById(id).hidden = true;
    document.body.style.overflow = "";
    /* Beim Schliessen der Kasse den Bezahlknopf der vorigen Bestellung
       wegnehmen, sonst steht bei der naechsten noch der alte Betrag da. */
    if (id === "kasse") {
      var fach = document.getElementById("paypalFach");
      if (fach) { fach.hidden = true; }
    }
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
    datenHolen();

    var vergessen = document.getElementById("fVergessen");
    if (vergessen) {
      vergessen.addEventListener("click", function () {
        datenVergessen();
        MERK_FELDER.forEach(function (id) {
          var e = document.getElementById(id);
          // Der Ort steht als Vorgabe im Formular und bleibt stehen.
          if (e && id !== "fOrt") { e.value = ""; }
        });
        var k = merkKasten();
        if (k) { k.checked = false; }
        document.getElementById("merkZeile").hidden = true;
        /* Mit der Adresse faellt auch die Zone weg - sonst bliebe eine
           Liefergebuehr stehen, zu der keine Adresse mehr gehoert. */
        var st = document.getElementById("fStadtteil");
        if (st) { st.value = ""; }
        zoneSicher = false;
        zoneOrt = "";
        zoneAusAdresse();
      });
    }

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
