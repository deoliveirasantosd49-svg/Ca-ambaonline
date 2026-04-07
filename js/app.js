    // ---- City Detection ----
function detectCity() {
  var el = document.getElementById("city-badge");
  var heroCity = document.getElementById("hero-city");

  function setCity(city) {
    if (!city) return;

    localStorage.setItem("user_city", city);

    if (el) {
      el.innerHTML =
        '<svg viewBox="0 0 24 24"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z"/><circle cx="12" cy="10" r="3"/></svg>' +
        city;
      el.style.display = "flex";
    }

    if (heroCity) {
      heroCity.innerHTML =
        '📍 Atendemos em <strong>' + city + "</strong> e região";
      heroCity.style.display = "inline-flex";
    }
  }

  // 🔹 cache primeiro (SUPER IMPORTANTE)
  var cached = localStorage.getItem("user_city");
  if (cached) {
    setCity(cached);
    return;
  }

  // 🔹 API principal (estável)
  fetch("https://ipwho.is/")
    .then(r => r.json())
    .then(d => {
      if (d.success && d.city) {
        setCity(d.city);
      } else {
        throw "erro api";
      }
    })

    // 🔁 fallback: geolocation (GPS)
    .catch(() => {
      if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(function (pos) {
          fetch(
            "https://nominatim.openstreetmap.org/reverse?lat=" +
              pos.coords.latitude +
              "&lon=" +
              pos.coords.longitude +
              "&format=json"
          )
            .then(r => r.json())
            .then(d => {
              var city =
                d.address.city ||
                d.address.town ||
                d.address.village ||
                "";
              setCity(city);
            });
        });
      }
    });
}

// ---- Auth (localStorage) ----
function getUser() {
  var u = localStorage.getItem("user");
  return u ? JSON.parse(u) : null;
}

function saveUser(user) {
  localStorage.setItem("user", JSON.stringify(user));
}

function logout() {
  localStorage.removeItem("user");
  window.location.href = "index-2.html";
}
function requireAuth() {
  if (!getUser()) {
    localStorage.setItem("redirect_after_login", window.location.href);
    window.location.href = "login.html";
    return null;
  }
  return getUser();
}

// ---- Geolocation ----
function autoLocation(callback) {
  navigator.geolocation.getCurrentPosition(function(pos){
    fetch("https://nominatim.openstreetmap.org/reverse?lat="+pos.coords.latitude+"&lon="+pos.coords.longitude+"&format=json&addressdetails=1")
      .then(function(r){ return r.json(); })
      .then(function(d){
        var a = d.address || {};
        callback({
          cep: a.postcode || "",
          rua: a.road || "",
          numero: a.house_number || "",
          bairro: a.suburb || a.neighbourhood || "",
          cidade: a.city || a.town || a.village || "",
        });
      });
  });
}

document.addEventListener("DOMContentLoaded", function(){
  detectCity();
  // Update header login/user button
  var user = getUser();
  var headerBtn = document.getElementById("header-auth-btn");
  if(headerBtn && user) {
    headerBtn.textContent = "Painel";
    headerBtn.href = "painel.html";
  }
});
