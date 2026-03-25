const przycisk = document.getElementById("przycisk-dodaj");
const pole = document.getElementById("pole-zadania");
const lista = document.getElementById("lista-zadan");

// Stan modalu
let aktywneZadanie = null;
let wybranyKolor = "#ffffff";
let wybranyPriorytet = null;

// Wczytaj zadania z localStorage przy starcie
const zapisaneZadania = JSON.parse(localStorage.getItem("zadania")) || [];
zapisaneZadania.forEach(function(zadanie) {
    dodajZadanie(zadanie.tekst, zadanie.ukonczone, zadanie.opis, zadanie.data, zadanie.kolor, zadanie.priorytet);
});
aktualizujLicznik();

// Domyślnie pokazuj aktywne
lista.querySelectorAll("li").forEach(function(li) {
    li.style.display = li.classList.contains("ukonczone") ? "none" : "flex";
});

// Dodawanie przez przycisk
przycisk.addEventListener("click", function() {
    const tekstZadania = pole.value;

    if (tekstZadania === "") {
        alert("Wpisz najpierw zadanie!");
        return;
    }

    otworzModalNowego(tekstZadania);
    pole.value = "";
});

// Dodawanie przez Enter
pole.addEventListener("keydown", function(event) {
    if (event.key === "Enter") {
        przycisk.click();
    }
});

// Funkcja tworząca zadanie
function dodajZadanie(tekst, ukonczone, opis, data, kolor, priorytet) {
    const noweZadanie = document.createElement("li");

    const czyDarkMode = document.body.classList.contains("ciemny");
    noweZadanie.style.backgroundColor = (kolor && kolor !== "#ffffff") ? kolor : (czyDarkMode ? "#1e1e1e" : "#ffffff");

    const lewaStrona = document.createElement("div");
    lewaStrona.style.display = "flex";
    lewaStrona.style.alignItems = "center";
    lewaStrona.style.gap = "10px";
    lewaStrona.style.flex = "1";

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.checked = ukonczone;
    checkbox.style.width = "16px";
    checkbox.style.height = "16px";
    checkbox.style.cursor = "pointer";

    const tekstDiv = document.createElement("div");

    const tytulSpan = document.createElement("span");
    tytulSpan.textContent = tekst;
    tytulSpan.style.fontWeight = "bold";
    tytulSpan.style.color = "#333";
    tekstDiv.appendChild(tytulSpan);

    if (opis) {
        const opisDiv = document.createElement("div");
        opisDiv.textContent = opis;
        opisDiv.style.fontSize = "12px";
        opisDiv.style.color = "#444";
        opisDiv.style.fontWeight = "500";
        tekstDiv.appendChild(opisDiv);
    }

    if (data) {
        const dataDiv = document.createElement("div");
        dataDiv.textContent = "📅 " + data;
        dataDiv.style.fontSize = "12px";
        dataDiv.style.color = "#444";
        dataDiv.style.fontWeight = "500";
        tekstDiv.appendChild(dataDiv);
    }

    if (priorytet) {
        const ikona = priorytet === "niski" ? "🟢" : priorytet === "sredni" ? "🟡" : "🔴";
        const priorytetDiv = document.createElement("div");
        priorytetDiv.textContent = ikona + " " + priorytet.charAt(0).toUpperCase() + priorytet.slice(1);
        priorytetDiv.style.fontSize = "12px";
        priorytetDiv.style.color = "#333";
        priorytetDiv.style.fontWeight = "600";
        tekstDiv.appendChild(priorytetDiv);
    }

    lewaStrona.appendChild(checkbox);
    lewaStrona.appendChild(tekstDiv);

    const prawaStrona = document.createElement("div");
    prawaStrona.style.display = "flex";
    prawaStrona.style.gap = "6px";

    const przyciskEdytuj = document.createElement("button");
    przyciskEdytuj.textContent = "✏️";
    przyciskEdytuj.style.background = "none";
    przyciskEdytuj.style.border = "none";
    przyciskEdytuj.style.fontSize = "16px";
    przyciskEdytuj.style.cursor = "pointer";
    przyciskEdytuj.style.margin = "0";
    przyciskEdytuj.style.padding = "0";

    const przyciskUsun = document.createElement("button");
    przyciskUsun.textContent = "🗑️";
    przyciskUsun.style.background = "none";
    przyciskUsun.style.border = "none";
    przyciskUsun.style.fontSize = "16px";
    przyciskUsun.style.cursor = "pointer";
    przyciskUsun.style.margin = "0";
    przyciskUsun.style.padding = "0";

    prawaStrona.appendChild(przyciskEdytuj);
    prawaStrona.appendChild(przyciskUsun);

    noweZadanie.appendChild(lewaStrona);
    noweZadanie.appendChild(prawaStrona);

    noweZadanie.dataset.tekst = tekst;
    noweZadanie.dataset.opis = opis || "";
    noweZadanie.dataset.data = data || "";
    noweZadanie.dataset.kolor = kolor || "#ffffff";
    noweZadanie.dataset.priorytet = priorytet || "";

    if (ukonczone) {
        noweZadanie.classList.add("ukonczone");
        checkbox.checked = true;
    }

    const aktywnyFiltr = document.querySelector(".filtr.aktywny-filtr");
    if (aktywnyFiltr) {
        const filtr = aktywnyFiltr.dataset.filtr;
        if (filtr === "aktywne") {
            noweZadanie.style.display = ukonczone ? "none" : "flex";
        } else if (filtr === "ukonczone") {
            noweZadanie.style.display = ukonczone ? "flex" : "none";
        }
    }

    checkbox.addEventListener("click", function(e) {
        e.stopPropagation();
        noweZadanie.classList.toggle("ukonczone");

        const aktywnyFiltr = document.querySelector(".filtr.aktywny-filtr");
        if (aktywnyFiltr) {
            const filtr = aktywnyFiltr.dataset.filtr;
            const czyUkonczone = noweZadanie.classList.contains("ukonczone");
            if (filtr === "aktywne") {
                noweZadanie.style.display = czyUkonczone ? "none" : "flex";
            } else if (filtr === "ukonczone") {
                noweZadanie.style.display = czyUkonczone ? "flex" : "none";
            }
        }

        zapiszZadania();
        aktualizujLicznik();
        sortujZadania();
    });

    przyciskEdytuj.addEventListener("click", function(e) {
        e.stopPropagation();
        otworzModal(noweZadanie);
    });

    przyciskUsun.addEventListener("click", function(e) {
        e.stopPropagation();
        lista.removeChild(noweZadanie);
        zapiszZadania();
        aktualizujLicznik();
    });

    lista.appendChild(noweZadanie);
}

// Funkcja zapisująca zadania
function zapiszZadania() {
    const zadania = [];
    lista.querySelectorAll("li").forEach(function(li) {
        zadania.push({
            tekst: li.dataset.tekst,
            ukonczone: li.classList.contains("ukonczone"),
            opis: li.dataset.opis,
            data: li.dataset.data,
            kolor: li.dataset.kolor,
            priorytet: li.dataset.priorytet
        });
    });
    localStorage.setItem("zadania", JSON.stringify(zadania));
}

// Funkcja aktualizująca licznik
function aktualizujLicznik() {
    const wszystkie = lista.querySelectorAll("li").length;
    const ukonczone = lista.querySelectorAll("li.ukonczone").length;
    document.getElementById("licznik").textContent =
        ukonczone + " z " + wszystkie + " ukończonych";
}

// Funkcja sortująca zadania
function sortujZadania() {
    const zadania = Array.from(lista.querySelectorAll("li"));
    zadania.sort(function(a, b) {
        return a.classList.contains("ukonczone") - b.classList.contains("ukonczone");
    });
    zadania.forEach(function(li) {
        lista.appendChild(li);
    });
}

// Filtrowanie
const przyciski = document.querySelectorAll(".filtr");

przyciski.forEach(function(btn) {
    btn.addEventListener("click", function() {
        przyciski.forEach(b => b.classList.remove("aktywny-filtr"));
        btn.classList.add("aktywny-filtr");

        const filtr = btn.dataset.filtr;
        lista.querySelectorAll("li").forEach(function(li) {
            if (filtr === "aktywne") {
                li.style.display = li.classList.contains("ukonczone") ? "none" : "flex";
            } else if (filtr === "ukonczone") {
                li.style.display = li.classList.contains("ukonczone") ? "flex" : "none";
            }
        });
    });
});

// Dark mode
const przyciskDark = document.getElementById("dark-mode");

if (localStorage.getItem("darkMode") === "true") {
    document.body.classList.add("ciemny");
    przyciskDark.textContent = "☀️";
}

przyciskDark.addEventListener("click", function() {
    document.body.classList.toggle("ciemny");
    const ciemny = document.body.classList.contains("ciemny");
    przyciskDark.textContent = ciemny ? "☀️" : "🌙";
    localStorage.setItem("darkMode", ciemny);
});

// Modal edycji zadania
function otworzModal(zadanie) {
    aktywneZadanie = zadanie;
    wybranyKolor = zadanie.dataset.kolor || "#ffffff";
    wybranyPriorytet = zadanie.dataset.priorytet || null;

    document.getElementById("modal-tytul").textContent = zadanie.dataset.tekst;
    document.getElementById("modal-opis").value = zadanie.dataset.opis || "";
    document.getElementById("modal-data").value = zadanie.dataset.data || "";

    document.querySelectorAll(".kolor-opcja").forEach(function(k) {
        k.classList.toggle("wybrany", k.dataset.kolor === wybranyKolor);
    });

    document.querySelectorAll(".priorytet-opcja").forEach(function(p) {
        p.classList.toggle("wybrany", p.dataset.priorytet === wybranyPriorytet);
    });

    document.getElementById("modal").style.display = "flex";
    document.getElementById("modal-zapisz").onclick = null;
}

document.querySelectorAll(".kolor-opcja").forEach(function(k) {
    k.addEventListener("click", function() {
        wybranyKolor = k.dataset.kolor;
        document.querySelectorAll(".kolor-opcja").forEach(el => el.classList.remove("wybrany"));
        k.classList.add("wybrany");
    });
});

document.querySelectorAll(".priorytet-opcja").forEach(function(p) {
    p.addEventListener("click", function() {
        wybranyPriorytet = p.dataset.priorytet;
        document.querySelectorAll(".priorytet-opcja").forEach(el => el.classList.remove("wybrany"));
        p.classList.add("wybrany");
    });
});

document.getElementById("modal-zapisz").addEventListener("click", function() {
    if (!aktywneZadanie) return;

    const nowyOpis = document.getElementById("modal-opis").value;
    const nowaData = document.getElementById("modal-data").value;

    const czyDarkMode = document.body.classList.contains("ciemny");
    aktywneZadanie.style.backgroundColor = (wybranyKolor && wybranyKolor !== "#ffffff") ? wybranyKolor : (czyDarkMode ? "#1e1e1e" : "#ffffff");

    const tekst = aktywneZadanie.dataset.tekst;
    const ukonczone = aktywneZadanie.classList.contains("ukonczone");
    lista.removeChild(aktywneZadanie);
    dodajZadanie(tekst, ukonczone, nowyOpis, nowaData, wybranyKolor, wybranyPriorytet);
    sortujZadania();
    zapiszZadania();

    document.getElementById("modal").style.display = "none";
    aktywneZadanie = null;
});

document.getElementById("modal-anuluj").addEventListener("click", function() {
    document.getElementById("modal").style.display = "none";
    aktywneZadanie = null;
    document.getElementById("modal-zapisz").onclick = null;
});

document.getElementById("modal").addEventListener("click", function(e) {
    if (e.target === document.getElementById("modal")) {
        document.getElementById("modal").style.display = "none";
        aktywneZadanie = null;
        document.getElementById("modal-zapisz").onclick = null;
    }
});

// Modal nowego zadania
function otworzModalNowego(tekst) {
    aktywneZadanie = null;
    wybranyKolor = "#ffffff";
    wybranyPriorytet = null;

    document.getElementById("modal-tytul").textContent = tekst;
    document.getElementById("modal-opis").value = "";
    document.getElementById("modal-data").value = "";

    document.querySelectorAll(".kolor-opcja").forEach(el => el.classList.remove("wybrany"));
    document.querySelectorAll(".priorytet-opcja").forEach(el => el.classList.remove("wybrany"));

    document.getElementById("modal").style.display = "flex";

    document.getElementById("modal-zapisz").onclick = function() {
        const nowyOpis = document.getElementById("modal-opis").value;
        const nowaData = document.getElementById("modal-data").value;

        dodajZadanie(tekst, false, nowyOpis, nowaData, wybranyKolor, wybranyPriorytet);
        zapiszZadania();
        aktualizujLicznik();

        document.getElementById("modal").style.display = "none";
        document.getElementById("modal-zapisz").onclick = null;
    };
}

// Zakładki
const zakladki = document.querySelectorAll(".zakladka");
const widokTodo = document.getElementById("widok-todo");
const widokNotatki = document.getElementById("widok-notatki");

zakladki.forEach(function(btn) {
    btn.addEventListener("click", function() {
        zakladki.forEach(b => b.classList.remove("aktywna-zakladka"));
        btn.classList.add("aktywna-zakladka");

        if (btn.dataset.widok === "todo") {
            widokTodo.style.display = "flex";
            widokNotatki.style.display = "none";
        } else {
            widokTodo.style.display = "none";
            widokNotatki.style.display = "flex";
        }
    });
});

// Notatki
let aktywnaNotatka = null;
let wybranyKolorNotatki = "#ffffff";

const przyciskDodajNotatke = document.getElementById("przycisk-dodaj-notatke");
const poleNotatki = document.getElementById("pole-notatki");
const listaNotatek = document.getElementById("lista-notatek");

const zapisaneNotatki = JSON.parse(localStorage.getItem("notatki")) || [];
zapisaneNotatki.forEach(function(notatka) {
    dodajNotatke(notatka.tytul, notatka.tresc, notatka.kolor, notatka.data);
});

przyciskDodajNotatke.addEventListener("click", function() {
    const tytul = poleNotatki.value;

    if (tytul === "") {
        alert("Wpisz tytuł notatki!");
        return;
    }

    otworzModalNotatki(null, tytul);
    poleNotatki.value = "";
});

poleNotatki.addEventListener("keydown", function(event) {
    if (event.key === "Enter") {
        przyciskDodajNotatke.click();
    }
});

function dodajNotatke(tytul, tresc, kolor, data) {
    const notatka = document.createElement("div");
    notatka.classList.add("notatka");

    const czyDarkMode = document.body.classList.contains("ciemny");
    notatka.style.backgroundColor = (kolor && kolor !== "#ffffff") ? kolor : (czyDarkMode ? "#1e1e1e" : "#ffffff");

    notatka.dataset.tytul = tytul;
    notatka.dataset.tresc = tresc || "";
    notatka.dataset.kolor = kolor || "#ffffff";
    notatka.dataset.data = data || new Date().toLocaleDateString("pl-PL");

    const tytulDiv = document.createElement("div");
    tytulDiv.classList.add("notatka-tytul");
    tytulDiv.textContent = tytul;
    tytulDiv.style.color = "#333";

    const trescDiv = document.createElement("div");
    trescDiv.classList.add("notatka-tresc");
    trescDiv.textContent = tresc || "";
    trescDiv.style.color = "#444";

    const dataDiv = document.createElement("div");
    dataDiv.classList.add("notatka-data");
    dataDiv.textContent = "📅 " + notatka.dataset.data;

    const przyciski = document.createElement("div");
    przyciski.classList.add("notatka-przyciski");

    const przyciskEdytuj = document.createElement("button");
    przyciskEdytuj.textContent = "✏️";
    przyciskEdytuj.addEventListener("click", function() {
        otworzModalNotatki(notatka, null);
    });

    const przyciskUsun = document.createElement("button");
    przyciskUsun.textContent = "🗑️";
    przyciskUsun.addEventListener("click", function() {
        listaNotatek.removeChild(notatka);
        zapiszNotatki();
    });

    przyciski.appendChild(przyciskEdytuj);
    przyciski.appendChild(przyciskUsun);

    notatka.appendChild(tytulDiv);
    notatka.appendChild(trescDiv);
    notatka.appendChild(dataDiv);
    notatka.appendChild(przyciski);

    listaNotatek.appendChild(notatka);
}

function zapiszNotatki() {
    const notatki = [];
    listaNotatek.querySelectorAll(".notatka").forEach(function(n) {
        notatki.push({
            tytul: n.dataset.tytul,
            tresc: n.dataset.tresc,
            kolor: n.dataset.kolor,
            data: n.dataset.data
        });
    });
    localStorage.setItem("notatki", JSON.stringify(notatki));
}

const modalNotatki = document.createElement("div");
modalNotatki.id = "modal-notatki";
modalNotatki.style.display = "none";
modalNotatki.innerHTML = `
    <div id="modal-notatki-box">
        <h2 id="modal-notatki-tytul"></h2>
        <label>Treść:</label>
        <textarea id="modal-notatki-tresc" placeholder="Wpisz treść notatki..."></textarea>
        <label>Kolor:</label>
        <div id="modal-notatki-kolory">
            <span class="notatka-kolor-opcja" data-kolor="#ffffff">⬜</span>
            <span class="notatka-kolor-opcja" data-kolor="#ffcccc">🟥</span>
            <span class="notatka-kolor-opcja" data-kolor="#fff3cc">🟨</span>
            <span class="notatka-kolor-opcja" data-kolor="#ccffcc">🟩</span>
            <span class="notatka-kolor-opcja" data-kolor="#cce5ff">🟦</span>
            <span class="notatka-kolor-opcja" data-kolor="#e8ccff">🟪</span>
        </div>
        <div id="modal-notatki-przyciski">
            <button id="modal-notatki-zapisz">Zapisz</button>
            <button id="modal-notatki-anuluj">Anuluj</button>
        </div>
    </div>
`;
document.body.appendChild(modalNotatki);

function otworzModalNotatki(notatka, tytul) {
    aktywnaNotatka = notatka;
    wybranyKolorNotatki = notatka ? notatka.dataset.kolor : "#ffffff";

    document.getElementById("modal-notatki-tytul").textContent = notatka ? notatka.dataset.tytul : tytul;
    document.getElementById("modal-notatki-tresc").value = notatka ? notatka.dataset.tresc : "";

    document.querySelectorAll(".notatka-kolor-opcja").forEach(function(k) {
        k.classList.toggle("wybrany", k.dataset.kolor === wybranyKolorNotatki);
    });

    modalNotatki.style.display = "flex";
}

document.addEventListener("click", function(e) {
    if (e.target.classList.contains("notatka-kolor-opcja")) {
        wybranyKolorNotatki = e.target.dataset.kolor;
        document.querySelectorAll(".notatka-kolor-opcja").forEach(el => el.classList.remove("wybrany"));
        e.target.classList.add("wybrany");
    }

    if (e.target.id === "modal-notatki-zapisz") {
        const tresc = document.getElementById("modal-notatki-tresc").value;
        const tytul = document.getElementById("modal-notatki-tytul").textContent;

        if (aktywnaNotatka) {
            listaNotatek.removeChild(aktywnaNotatka);
        }

        dodajNotatke(tytul, tresc, wybranyKolorNotatki, new Date().toLocaleDateString("pl-PL"));
        zapiszNotatki();
        modalNotatki.style.display = "none";
        aktywnaNotatka = null;
    }

    if (e.target.id === "modal-notatki-anuluj") {
        modalNotatki.style.display = "none";
        aktywnaNotatka = null;
    }

    if (e.target === modalNotatki) {
        modalNotatki.style.display = "none";
        aktywnaNotatka = null;
    }
});