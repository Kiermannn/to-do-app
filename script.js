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

// Dodawanie przez przycisk
przycisk.addEventListener("click", function() {
    const tekstZadania = pole.value;

    if (tekstZadania === "") {
        alert("Wpisz najpierw zadanie!");
        return;
    }

    dodajZadanie(tekstZadania, false, "", "", "#ffffff", null);
    zapiszZadania();
    aktualizujLicznik();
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

    // Lewa strona – checkbox + tekst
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
        opisDiv.style.color = "#888";
        tekstDiv.appendChild(opisDiv);
    }

    if (data) {
        const dataDiv = document.createElement("div");
        dataDiv.textContent = "📅 " + data;
        dataDiv.style.fontSize = "12px";
        dataDiv.style.color = "#888";
        tekstDiv.appendChild(dataDiv);
    }

    if (priorytet) {
        const ikona = priorytet === "niski" ? "🟢" : priorytet === "sredni" ? "🟡" : "🔴";
        const priorytetDiv = document.createElement("div");
        priorytetDiv.textContent = ikona + " " + priorytet.charAt(0).toUpperCase() + priorytet.slice(1);
        priorytetDiv.style.fontSize = "12px";
        tekstDiv.appendChild(priorytetDiv);
    }

    lewaStrona.appendChild(checkbox);
    lewaStrona.appendChild(tekstDiv);

    // Prawa strona – przyciski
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

    // Dane zadania
    noweZadanie.dataset.tekst = tekst;
    noweZadanie.dataset.opis = opis || "";
    noweZadanie.dataset.data = data || "";
    noweZadanie.dataset.kolor = kolor || "#ffffff";
    noweZadanie.dataset.priorytet = priorytet || "";

    if (ukonczone) {
        noweZadanie.classList.add("ukonczone");
        checkbox.checked = true;
    }

    // Checkbox – przekreślanie
    checkbox.addEventListener("click", function(e) {
        e.stopPropagation();
        noweZadanie.classList.toggle("ukonczone");
        zapiszZadania();
        aktualizujLicznik();
        sortujZadania();
    });

    // Edytuj – otwiera modal
    przyciskEdytuj.addEventListener("click", function(e) {
        e.stopPropagation();
        otworzModal(noweZadanie);
    });

    // Usuń
    przyciskUsun.addEventListener("click", function(e) {
        e.stopPropagation();
        lista.removeChild(noweZadanie);
        zapiszZadania();
        aktualizujLicznik();
    });

    lista.appendChild(noweZadanie);
}

// Funkcja zapisująca zadania do localStorage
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
            if (filtr === "wszystkie") {
                li.style.display = "flex";
            } else if (filtr === "aktywne") {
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

// Modal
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
}

// Wybór koloru
document.querySelectorAll(".kolor-opcja").forEach(function(k) {
    k.addEventListener("click", function() {
        wybranyKolor = k.dataset.kolor;
        document.querySelectorAll(".kolor-opcja").forEach(el => el.classList.remove("wybrany"));
        k.classList.add("wybrany");
    });
});

// Wybór priorytetu
document.querySelectorAll(".priorytet-opcja").forEach(function(p) {
    p.addEventListener("click", function() {
        wybranyPriorytet = p.dataset.priorytet;
        document.querySelectorAll(".priorytet-opcja").forEach(el => el.classList.remove("wybrany"));
        p.classList.add("wybrany");
    });
});

// Zapisz modal
document.getElementById("modal-zapisz").addEventListener("click", function() {
    if (!aktywneZadanie) return;

    const nowyOpis = document.getElementById("modal-opis").value;
    const nowaData = document.getElementById("modal-data").value;

    aktywneZadanie.dataset.opis = nowyOpis;
    aktywneZadanie.dataset.data = nowaData;
    aktywneZadanie.dataset.kolor = wybranyKolor;
    aktywneZadanie.dataset.priorytet = wybranyPriorytet || "";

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

// Anuluj modal
document.getElementById("modal-anuluj").addEventListener("click", function() {
    document.getElementById("modal").style.display = "none";
    aktywneZadanie = null;
});

// Zamknij modal klikając poza nim
document.getElementById("modal").addEventListener("click", function(e) {
    if (e.target === document.getElementById("modal")) {
        document.getElementById("modal").style.display = "none";
        aktywneZadanie = null;
    }
});