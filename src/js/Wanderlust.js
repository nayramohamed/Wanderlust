//////////////////////////////NAVIGATION //////////////////////////////////////////
class DashboardNavigation {
  constructor(navSelector, viewSelector, titleSelector, subtitleSelector, titles) {
    this.navItems = document.querySelectorAll(navSelector);
    this.views = document.querySelectorAll(viewSelector);
    this.pageTitle = document.querySelector(titleSelector);
    this.pageSubtitle = document.querySelector(subtitleSelector);
    this.titles = titles;

    this.init();
  }

  init() {
    for (let i = 0; i < this.navItems.length; i++) {
      const button = this.navItems[i];

      button.viewId = button.getAttribute("data-view"); 

      button.onclick = () => {
        this.activateNav(button);
      };
    }
  }

  activateNav(button) {

    for (let i = 0; i < this.navItems.length; i++) {
      this.navItems[i].classList.remove("active");
    }


    button.classList.add("active");


    for (let i = 0; i < this.views.length; i++) {
      this.views[i].classList.remove("active");
    }

    const targetView = document.getElementById(button.viewId + "-view");
    if (targetView) {
      targetView.classList.add("active");
    }

    const key = button.viewId;
    this.pageTitle.textContent = this.titles[key].title;
    this.pageSubtitle.textContent = this.titles[key].subtitle;
  }
}

const titles = {
  dashboard: { title: "Dashboard", subtitle: "Welcome back! Ready to plan your next adventure?" },
  holidays: { title: "Holidays", subtitle: "Browse public holidays for your destination" },
  events: { title: "Events", subtitle: "Discover concerts and activities" },
  weather: { title: "Weather", subtitle: "Check 7-day weather forecast" },
  "long-weekends": { title: "Long Weekends", subtitle: "Perfect for mini trips" },
  currency: { title: "Currency Converter", subtitle: "Convert between currencies" },
  "sun-times": { title: "Sun Times", subtitle: "Sunrise and sunset times" },
  "my-plans": { title: "My Plans", subtitle: "Your saved trips" },
};

new DashboardNavigation(".nav-item", ".view", "#page-title", "#page-subtitle", titles);
//////////////////////////////DASHBOARD ////////////////////////////////////////////////

document.addEventListener("DOMContentLoaded", () => {
  const datetimeEl = document.getElementById("current-datetime");
  const countrySelect = document.getElementById("global-country");
  const citySelect = document.getElementById("global-city");
  const yearSelect = document.getElementById("global-year");
  const exploreBtn = document.getElementById("global-search-btn");
  const clearBtn = document.getElementById("clear-selection-btn");
  const selectedCountryName = document.getElementById("selected-country-name");
  const selectedCityName = document.getElementById("selected-city-name");
  const selectedFlag = document.getElementById("selected-country-flag");
  const statCountries = document.getElementById("stat-countries");
  const statHolidays = document.getElementById("stat-holidays");
  const statEvents = document.getElementById("stat-events");
  const infoContent = document.getElementById("dashboard-country-info");
  const bigFlag = infoContent.querySelector(".dashboard-country-flag");
  const titleEl = infoContent.querySelector(".dashboard-country-title h3");
  const officialNameEl = infoContent.querySelector(".official-name");
  const regionEl = infoContent.querySelector(".region");
  const detailEls = infoContent.querySelectorAll(
    ".dashboard-country-detail .value",
  );

  const fakeCityAPI = {
    EG: ["Cairo", "Alexandria", "Giza"],
    US: ["New York", "Los Angeles", "Chicago", "Miami", "San Francisco"],
    GB: ["London", "Manchester", "Liverpool", "Edinburgh", "Birmingham"],
    GR: ["Athens", "Thessaloniki"],
    CH: ["Zurich", "Bern", "Geneva"],
    SE: ["Stockholm", "Gothenburg", "Malmö"],
    FR: ["Paris", "Marseille", "Lyon", "Nice", "Bordeaux"],
    DE: ["Berlin", "Munich", "Frankfurt", "Hamburg", "Cologne"],
    IN: ["Delhi", "Mumbai", "Bangalore", "Chennai", "Kolkata"],
    AU: ["Sydney", "Melbourne", "Brisbane"],
    AT: ["Vienna", "Salzburg", "Innsbruck"],
    BE: ["Brussels", "Antwerp", "Bruges"],
    BR: ["São Paulo", "Rio de Janeiro"],
    CA: ["Toronto", "Vancouver", "Montreal"],
    CZ: ["Prague", "Brno"],
    DK: ["Copenhagen", "Aarhus"],
    IE: ["Dublin", "Cork"],
    IT: ["Rome", "Milan", "Naples", "Venice", "Florence"],
    JP: ["Tokyo", "Osaka", "Kyoto"],
    MX: ["Mexico City", "Cancun"],
    ES: ["Madrid", "Barcelona", "Seville", "Valencia", "Bilbao"],
  };

  const cityCoordinates = {
    Cairo: { lat: 30.0444, lng: 31.2357 },
    Alexandria: { lat: 31.2001, lng: 29.9187 },
    "New York": { lat: 40.7128, lng: -74.006 },
    "Los Angeles": { lat: 34.0522, lng: -118.2437 },
    Chicago: { lat: 41.8781, lng: -87.6298 },
    Miami: { lat: 25.7617, lng: -80.1918 },
    Houston: { lat: 29.7604, lng: -95.3698 },
    London: { lat: 51.5074, lng: -0.1278 },
    Manchester: { lat: 53.4808, lng: -2.2426 },
    Liverpool: { lat: 53.4084, lng: -2.9916 },
    Edinburgh: { lat: 55.9533, lng: -3.1883 },
    Bristol: { lat: 51.4545, lng: 2.5879 },
    Paris: { lat: 48.8566, lng: 2.3522 },
    Marseille: { lat: 43.2965, lng: 5.3698 },
    Lyon: { lat: 45.764, lng: 4.8357 },
    Nice: { lat: 43.7102, lng: 7.262 },
    Bordeaux: { lat: 44.8378, lng: -0.5792 },
    Berlin: { lat: 52.52, lng: 13.405 },
    Munich: { lat: 48.1351, lng: 11.582 },
    Frankfurt: { lat: 50.1109, lng: 8.6821 },
    Hamburg: { lat: 53.5511, lng: 9.9937 },
    Cologne: { lat: 50.9375, lng: 6.9603 },
    Delhi: { lat: 28.7041, lng: 77.1025 },
    Mumbai: { lat: 19.076, lng: 72.8777 },
    Bangalore: { lat: 12.9716, lng: 77.5946 },
    Chennai: { lat: 13.0827, lng: 80.2707 },
    Kolkata: { lat: 22.5726, lng: 88.3639 },
    "Capital City": { lat: 0, lng: 0 },
  };

  const TICKETMASTER_API_KEY = "VwECw2OiAzxVzIqnwmKJUG41FbeXJk1y";

  //Live Clock 
  class CountryTimeClock {
    constructor() {
      this.timeElement = document.getElementById("country-local-time");
      this.timezoneElement = document.querySelector(".local-time-zone");
      this.currentTimezone = "UTC";
      this.interval = null;
      
      this.start();
    }
    
    start() {
      if (this.interval) clearInterval(this.interval);
      this.update();
      this.interval = setInterval(() => this.update(), 1000);
    }
    
    update() {
      if (!this.timeElement) return;
      
      const now = new Date();
      
      try {
        const timeString = now.toLocaleTimeString('en-GB', {
          timeZone: this.getValidTimezone(),
          hour12: false,
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit'
        });
        
        this.timeElement.textContent = timeString;
        
        if (this.timezoneElement) {
          this.timezoneElement.textContent = this.currentTimezone;
        }
        
      } catch (error) {
        const hours = String(now.getUTCHours()).padStart(2, "0");
        const minutes = String(now.getUTCMinutes()).padStart(2, "0");
        const seconds = String(now.getUTCSeconds()).padStart(2, "0");
        
        this.timeElement.textContent = `${hours}:${minutes}:${seconds}`;
      }
    }
    
    getValidTimezone() {
      const timezoneMap = {
        'UTC': 'UTC',
        'UTC+02:00': 'Africa/Cairo',
        'UTC+03:00': 'Asia/Riyadh',
        'UTC+04:00': 'Asia/Dubai',
        'UTC+01:00': 'Europe/London',
        'UTC-05:00': 'America/New_York',
        'UTC-08:00': 'America/Los_Angeles',
        'UTC+09:00': 'Asia/Tokyo',
        'UTC+08:00': 'Asia/Shanghai',
        'UTC+05:30': 'Asia/Kolkata',
        'UTC+10:00': 'Australia/Sydney',
        'UTC-03:00': 'America/Sao_Paulo',
        'UTC+03:00': 'Europe/Moscow',
        'UTC+03:00': 'Europe/Istanbul',
        'UTC+02:00': 'Africa/Johannesburg',
        'UTC+09:00': 'Asia/Seoul',
        'UTC-06:00': 'America/Mexico_City',
        'UTC+01:00': 'Europe/Paris',
        'UTC+01:00': 'Europe/Berlin',
        'UTC+01:00': 'Europe/Rome',
        'UTC+01:00': 'Europe/Madrid'
      };
      
      return timezoneMap[this.currentTimezone] || 'UTC';
    }
    
    async setCountry(countryCode) {
      if (!countryCode) return;
      
      const countryToTimezone = {
        'EG': 'UTC+02:00', 'SA': 'UTC+03:00', 'AE': 'UTC+04:00',
        'US': 'UTC-05:00', 'GB': 'UTC+01:00', 'FR': 'UTC+01:00',
        'DE': 'UTC+01:00', 'IT': 'UTC+01:00', 'ES': 'UTC+01:00',
        'JP': 'UTC+09:00', 'CN': 'UTC+08:00', 'IN': 'UTC+05:30',
        'AU': 'UTC+10:00', 'CA': 'UTC-05:00', 'BR': 'UTC-03:00',
        'RU': 'UTC+03:00', 'TR': 'UTC+03:00', 'ZA': 'UTC+02:00',
        'KR': 'UTC+09:00', 'MX': 'UTC-06:00', 'GR': 'UTC+02:00',
        'NL': 'UTC+01:00', 'SE': 'UTC+01:00', 'CH': 'UTC+01:00',
        'AT': 'UTC+01:00', 'BE': 'UTC+01:00', 'PT': 'UTC+00:00',
        'PL': 'UTC+01:00', 'DK': 'UTC+01:00', 'NO': 'UTC+01:00',
        'FI': 'UTC+02:00', 'IE': 'UTC+00:00', 'CZ': 'UTC+01:00',
        'HU': 'UTC+01:00', 'RO': 'UTC+02:00', 'BG': 'UTC+02:00',
        'CR': 'UTC-06:00', 'AR': 'UTC-03:00', 'CL': 'UTC-04:00',
        'CO': 'UTC-05:00', 'PE': 'UTC-05:00', 'VE': 'UTC-04:00',
        'NZ': 'UTC+12:00', 'SG': 'UTC+08:00', 'MY': 'UTC+08:00',
        'TH': 'UTC+07:00', 'VN': 'UTC+07:00', 'PH': 'UTC+08:00',
        'ID': 'UTC+07:00', 'PK': 'UTC+05:00', 'BD': 'UTC+06:00',
        'LK': 'UTC+05:30', 'NP': 'UTC+05:45', 'IR': 'UTC+03:30',
        'IQ': 'UTC+03:00', 'SY': 'UTC+02:00', 'LB': 'UTC+02:00',
        'JO': 'UTC+02:00', 'IL': 'UTC+02:00', 'KW': 'UTC+03:00',
        'QA': 'UTC+03:00', 'BH': 'UTC+03:00', 'OM': 'UTC+04:00'
      };
      
      this.currentTimezone = countryToTimezone[countryCode] || 'UTC';
      this.update();
    }
    
    reset() {
      this.currentTimezone = "UTC";
      this.update();
    }
  }

  const countryClock = new CountryTimeClock();

  // Load Countries 
  async function fetchCountries() {
  try {
    const res = await fetch(
      "https://date.nager.at/api/v3/AvailableCountries",
    );
    const data = await res.json();
    countrySelect.innerHTML = `<option value="">Select Country</option>`;
    
    for (let i = 0; i < data.length; i++) {
      const c = data[i];
      const opt = document.createElement("option");
      opt.value = c.countryCode;
      opt.textContent = c.name;
      countrySelect.appendChild(opt);
    }
    
    if (statCountries) statCountries.textContent = data.length;

      // Initialize Select2//
    $(countrySelect).select2({
      templateResult: formatCountryOption,
      templateSelection: formatCountrySelection,
      placeholder: "Select Country",
      allowClear: true,
      width: "100%",
    });

    $(countrySelect).on("select2:select", async function (e) {
      citySelect.innerHTML = `<option value="">Select City</option>`;
      const code = e.params.data.id;

      try {
        const countryRes = await fetch(
          `https://restcountries.com/v3.1/alpha/${code}`,
        );
        const countryData = await countryRes.json();
        const country = countryData[0];
        const capitalCity = country.capital?.[0] || "Capital City";

        const capitalOpt = document.createElement("option");
        capitalOpt.value = capitalCity;
        capitalOpt.textContent = capitalCity;
        capitalOpt.selected = true; 
        citySelect.appendChild(capitalOpt);

        const cities = fakeCityAPI[code] || [];
        for (let i = 0; i < cities.length; i++) {
          const city = cities[i];
          if (city !== capitalCity) {
            const opt = document.createElement("option");
            opt.value = city;
            opt.textContent = city;
            citySelect.appendChild(opt);
          }
        }

        if (cities.length === 0 && capitalCity === "Capital City") {
          const fallbackOpt = document.createElement("option");
          fallbackOpt.value = "Capital City";
          fallbackOpt.textContent = "Capital City";
          citySelect.appendChild(fallbackOpt);
        }
      } catch (error) {
        console.error("Error fetching country data:", error);
        const cities = fakeCityAPI[code] || ["Capital City"];
        for (let i = 0; i < cities.length; i++) {
          const city = cities[i];
          const opt = document.createElement("option");
          opt.value = city;
          opt.textContent = city;
          if (i === 0) opt.selected = true;
          citySelect.appendChild(opt);
        }
      }
    });
  } catch (err) {
    console.error(err);
    alert("An error occurred while loading the countries.");
  }
}
  function formatCountryOption(country) {
    if (!country.id) return country.text;
    const countryCode = country.id.toLowerCase();
    return $(
      `<span><img src="https://flagcdn.com/w40/${countryCode}.png" style="width:20px;height:15px;margin-right:8px;border:1px solid #eee;vertical-align:middle;"> ${country.text}</span>`,
    );
  }

  function formatCountrySelection(country) {
    if (!country.id) return country.text;
    const countryCode = country.id.toLowerCase();
    return $(
      `<span><img src="https://flagcdn.com/w40/${countryCode}.png" style="width:20px;height:15px;margin-right:8px;border:1px solid #eee;vertical-align:middle;"> ${country.text}</span>`,
    );
  }

  // Save User Selection
  function storeUserSelection(countryCode, countryName, city, year) {
    localStorage.setItem("selectedCountryCode", countryCode);
    localStorage.setItem("selectedCountryName", countryName);
    localStorage.setItem("selectedCity", city);
    localStorage.setItem("selectedYear", year);

    const coords = cityCoordinates[city] || cityCoordinates["Capital City"];
    localStorage.setItem("selectedLat", coords.lat);
    localStorage.setItem("selectedLng", coords.lng);
  }

  // Explore Button
  exploreBtn.addEventListener("click", async () => {
    const code = countrySelect.value;
    const city = citySelect.value;
    const year = yearSelect.value;
    if (!code || !city) {
      alert("Please select a country and city first");
      return;
    }

    const countryName = $(countrySelect).select2("data")[0].text;
    storeUserSelection(code, countryName, city, year);

    selectedCountryName.textContent = countryName;
    selectedCityName.textContent = `• ${city}`;
    selectedFlag.src = `https://flagcdn.com/w80/${code.toLowerCase()}.png`;

    ///////////////npm install toastr///////
    if (typeof window.showToast === 'function') {
      window.showToast(`Exploring ${countryName}, ${city}`, 2000);
    } else {
      showSimpleToast(`Exploring ${countryName}, ${city}`, 2000);
    }

    try {
      const countryRes = await fetch(
        `https://restcountries.com/v3.1/alpha/${code}`,
      );
      const countryData = await countryRes.json();
      const country = countryData[0];

      bigFlag.src = country.flags.png;
      titleEl.textContent = country.name.common;
      officialNameEl.textContent = country.name.official;
      regionEl.innerHTML = `<i class="fa-solid fa-location-dot"></i> ${country.region} • ${country.subregion || ""}`;

      detailEls[0].textContent = country.capital?.[0] || "N/A";
      detailEls[1].textContent = country.population.toLocaleString();
      detailEls[2].textContent = country.area.toLocaleString() + " km²";
      detailEls[3].textContent = country.region;
      detailEls[4].textContent = country.idd?.root
        ? country.idd.root + (country.idd.suffixes?.[0] || "")
        : "N/A";
      detailEls[5].textContent = country.car?.side || "N/A";
      detailEls[6].textContent = country.startOfWeek || "N/A";
      document.dispatchEvent(new Event("dashboardSelectionChanged"));

      const currencyTags = infoContent.querySelector(
        ".dashboard-country-extra.currency .extra-tags",
      );
      const langTags = infoContent.querySelector(
        ".dashboard-country-extra.languages .extra-tags",
      );
      const borderTags = infoContent.querySelector(
        ".dashboard-country-extra.borders .extra-tags",
      );

      currencyTags.innerHTML = "";
      const currencies = Object.values(country.currencies || {});
      for (let i = 0; i < currencies.length; i++) {
        const c = currencies[i];
        const span = document.createElement("span");
        span.className = "extra-tag";
        span.textContent = `${c.name} (${c.symbol})`;
        currencyTags.appendChild(span);
      }
      if (currencies.length === 0) {
        currencyTags.textContent = "N/A";
      }

      langTags.innerHTML = "";
      const languages = Object.values(country.languages || {});
      for (let i = 0; i < languages.length; i++) {
        const l = languages[i];
        const span = document.createElement("span");
        span.className = "extra-tag";
        span.textContent = l;
        langTags.appendChild(span);
      }
      if (languages.length === 0) {
        langTags.textContent = "N/A";
      }

      borderTags.innerHTML = "";
      if (country.borders && country.borders.length > 0) {
        for (let i = 0; i < country.borders.length; i++) {
          const b = country.borders[i];
          const span = document.createElement("span");
          span.className = "extra-tag border-tag";
          span.textContent = b;
          borderTags.appendChild(span);
        }
      } else {
        borderTags.textContent = "No borders";
      }

      const countryNameForEvents = $(countrySelect).select2("data")[0].text;

      // Holidays count
      try {
        const holidaysRes = await fetch(
          `https://date.nager.at/api/v3/PublicHolidays/${year}/${code}`,
        );
        const holidays = await holidaysRes.json();
        if (statHolidays) statHolidays.textContent = holidays.length;
      } catch {
        if (statHolidays) statHolidays.textContent = "0";
      }

      // Events count
      try {
        const eventsRes = await fetch(
          `https://app.ticketmaster.com/discovery/v2/events.json?apikey=${TICKETMASTER_API_KEY}&city=${encodeURIComponent(city)}&countryCode=${code}&size=20`,
        );
        const eventsData = await eventsRes.json();
        if (statEvents)
          statEvents.textContent = eventsData.page?.totalElements || "0";
      } catch {
        if (statEvents) statEvents.textContent = "0";
      }

      countryClock.setCountry(code);

      // Show content, hide placeholder
      const placeholder = document.getElementById("country-info-placeholder");
      const content = infoContent.querySelector(".dashboard-country-content");
      placeholder.style.display = "none";
      content.style.display = "block";
    } catch (err) {
      console.error(err);
      alert("An error occurred while loading the countries.");
    }
  });

  // Clear Button 
  clearBtn.addEventListener("click", () => {
    $(countrySelect).val("").trigger("change");
    citySelect.innerHTML = `<option value="">Select City</option>`;
    selectedCountryName.textContent = "Country";
    selectedCityName.textContent = "• City";
    selectedFlag.src = "https://via.placeholder.com/80x50?text=Flag";

    localStorage.removeItem("selectedCountryCode");
    localStorage.removeItem("selectedCountryName");
    localStorage.removeItem("selectedCity");
    localStorage.removeItem("selectedYear");
    localStorage.removeItem("selectedLat");
    localStorage.removeItem("selectedLng");

    const selectedDestination = document.getElementById("selected-destination");
    if (selectedDestination) selectedDestination.style.display = "none";

    const placeholder = document.getElementById("country-info-placeholder");
    placeholder.style.display = "flex";

    const content = infoContent.querySelector(".dashboard-country-content");
    content.style.display = "none";

    for (let i = 0; i < detailEls.length; i++) {
      detailEls[i].textContent = "";
    }
    
    const extraTagsElements = infoContent.querySelectorAll(".extra-tags");
    for (let i = 0; i < extraTagsElements.length; i++) {
      extraTagsElements[i].innerHTML = "";
    }

    const mapLink = infoContent.querySelector(".btn-map-link");
    if (mapLink) mapLink.href = "#";

    countryClock.reset();
  });

  fetchCountries();
});

function showSimpleToast(message, duration = 2000) {
  const toastContainer = document.getElementById('toast-container');
  let toastDiv;
  
  if (toastContainer) {
    toastDiv = document.createElement('div');
  } else {
    const container = document.createElement('div');
    container.id = 'toast-container';
    container.style.cssText = 'position: fixed; top: 20px; right: 20px; z-index: 9999;';
    document.body.appendChild(container);
    toastDiv = document.createElement('div');
  }
  
  toastDiv.textContent = message;
  toastDiv.style.cssText = `
    background: linear-gradient(to right, #3b82f6, #1d4ed8);
    color: white;
    padding: 12px 20px;
    border-radius: 8px;
    margin-bottom: 10px;
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
    font-weight: 500;
    animation: toastSlideIn 0.3s ease;
  `;
  
  const container = document.getElementById('toast-container');
  container.appendChild(toastDiv);
  
  setTimeout(() => {
    toastDiv.style.animation = 'toastSlideOut 0.3s ease';
    setTimeout(() => {
      if (toastDiv.parentNode) {
        toastDiv.parentNode.removeChild(toastDiv);
      }
    }, 300);
  }, duration);
}

//Toast
const toastStyle = document.createElement('style');
toastStyle.textContent = `
  @keyframes toastSlideIn {
    from {
      transform: translateX(100%);
      opacity: 0;
    }
    to {
      transform: translateX(0);
      opacity: 1;
    }
  }
  
  @keyframes toastSlideOut {
    from {
      transform: translateX(0);
      opacity: 1;
    }
    to {
      transform: translateX(100%);
      opacity: 0;
    }
  }
`;
document.head.appendChild(toastStyle);

function loadToastLibrary() {
  const script = document.createElement('script');
  script.src = 'https://cdn.jsdelivr.net/npm/toastify-js';
  script.onload = function() {
    window.showToast = function(message, duration = 2000) {
      Toastify({
        text: message,
        duration: duration,
        close: true,
        gravity: "top",
        position: "right",
        backgroundColor: "linear-gradient(to right, #3b82f6, #1d4ed8)",
      }).showToast();
    };
  };
  document.head.appendChild(script);
  
  const link = document.createElement('link');
  link.rel = 'stylesheet';
  link.href = 'https://cdn.jsdelivr.net/npm/toastify-js/src/toastify.min.css';
  document.head.appendChild(link);
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', loadToastLibrary);
} else {
  loadToastLibrary();
}

/////////////////////////////HOLIDAYS///////////////////////////////////////////
document.addEventListener("DOMContentLoaded", function () {
  const holidaysContent = document.getElementById("holidays-content");

  let myPlans = JSON.parse(localStorage.getItem("myPlans") || "[]");

  function refreshHolidaysSelection(countryCode, countryName, year) {
    const selectionElement = document.getElementById("holidays-selection");
    if (selectionElement) {
      selectionElement.innerHTML = 
        '<div class="current-selection-badge">' +
        '<img src="https://flagcdn.com/w40/' + countryCode.toLowerCase() + '.png" ' +
        'alt="' + countryName + '" class="selection-flag">' +
        '<span>' + countryName + '</span>' +
        '<span class="selection-year">' + year + '</span>' +
        '</div>';
    }
  }

  async function fetchHolidaysForView(countryCode, countryName, year) {
    if (!countryCode) {
      return;
    }

    refreshHolidaysSelection(countryCode, countryName, year);

    holidaysContent.innerHTML = '<div class="loading">Loading holidays...</div>';

    try {
      const res = await fetch(
        "https://date.nager.at/api/v3/PublicHolidays/" + year + "/" + countryCode,
      );
      if (!res.ok) {
        throw new Error("Failed to fetch holidays");
      }
      const holidays = await res.json();
      renderHolidays(holidays);
    } catch (err) {
      holidaysContent.innerHTML = '<div class="error">Failed to load holidays. Please try again.</div>';
      console.log(err);
    }
  }

  function renderHolidays(holidays) {
    if (!holidays || holidays.length === 0) {
      holidaysContent.innerHTML = '<div class="no-holidays">No holidays found for this country/year.</div>';
      return;
    }

    let html = "";
    const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    const dayNames = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

    for (let i = 0; i < holidays.length; i++) {
      const holiday = holidays[i];
      const date = new Date(holiday.date);
      const day = date.getDate();
      const month = monthNames[date.getMonth()];
      const dayName = dayNames[date.getDay()];
      let isPublic = false;
      
      if (holiday.types && holiday.types.includes("Public")) {
        isPublic = true;
      }

      let isSaved = false;
      for (let j = 0; j < myPlans.length; j++) {
        const plan = myPlans[j];
        if (plan.name === holiday.localName && plan.date === day + " " + month) {
          isSaved = true;
          break;
        }
      }

      let heartClass = "fa-regular";
      if (isSaved) {
        heartClass = "fa-solid text-red-500";
      }

      let badgeText = "Other";
      if (isPublic) {
        badgeText = "Public";
      }

      html += 
        '<div class="holiday-card">' +
        '<div class="holiday-card-header">' +
        '<div class="holiday-date-box">' +
        '<span class="day">' + day + '</span>' +
        '<span class="month">' + month + '</span>' +
        '</div>' +
        '<button class="holiday-action-btn" data-type="holiday" data-id="' + holiday.date + '-' + holiday.localName + '">' +
        '<i class="' + heartClass + ' fa-heart"></i>' +
        '</button>' +
        '</div>' +
        '<h3>' + holiday.localName + '</h3>' +
        '<p class="holiday-name">' + holiday.name + '</p>' +
        '<div class="holiday-card-footer">' +
        '<span class="holiday-day-badge"><i class="fa-regular fa-calendar"></i> ' + dayName + '</span>' +
        '<span class="holiday-type-badge">' + badgeText + '</span>' +
        '</div>' +
        '</div>';
    }

    holidaysContent.innerHTML = html;

    const buttons = document.querySelectorAll(".holiday-action-btn");
    for (let i = 0; i < buttons.length; i++) {
      const button = buttons[i];
      button.addEventListener("click", function () {
        const card = button.closest(".holiday-card");
        const name = card.querySelector("h3").textContent;
        const day = card.querySelector(".holiday-date-box .day").textContent;
        const month = card.querySelector(".holiday-date-box .month").textContent;
        const heartIcon = button.querySelector("i");

        let isSolid = heartIcon.classList.contains("fa-solid");
        
        if (isSolid) {
          heartIcon.classList.remove("fa-solid");
          heartIcon.classList.remove("text-red-500");
          heartIcon.classList.add("fa-regular");
        } else {
          heartIcon.classList.remove("fa-regular");
          heartIcon.classList.add("fa-solid");
          heartIcon.classList.add("text-red-500");
        }

        const planDate = day + " " + month;
        const planId = button.dataset.id;
        let foundIndex = -1;
        
        for (let j = 0; j < myPlans.length; j++) {
          if (myPlans[j].id === planId) {
            foundIndex = j;
            break;
          }
        }

        if (foundIndex === -1) {
          myPlans.push({ 
            id: planId,
            name: name, 
            date: planDate, 
            type: "holiday" 
          });
        } else {
          myPlans.splice(foundIndex, 1);
        }

        localStorage.setItem("myPlans", JSON.stringify(myPlans));
        updatePlansCounter();
        if (typeof refreshMyPlans === "function") {
          refreshMyPlans();
        }
        if (typeof updateFilterCounts === "function") {
          updateFilterCounts();
        }
      });
    }
  }

  function updatePlansCounter() {
    const plansCount = document.getElementById("plans-count");
    const statSaved = document.getElementById("stat-saved");
    const navBadge = document.getElementById("nav-badge-count");
    const count = myPlans.length;

    if (plansCount) {
      plansCount.textContent = count;
      if (count > 0) {
        plansCount.classList.remove("hidden");
      } else {
        plansCount.classList.add("hidden");
      }
    }

    if (statSaved) {
      statSaved.textContent = count;
    }

    if (navBadge) {
      navBadge.textContent = count;
      navBadge.style.display = count > 0 ? "flex" : "none";
    }
  }

  function initializeHolidaysView() {
    const holidaysView = document.getElementById("holidays-view");

    if (holidaysView && holidaysView.classList.contains("active")) {
      const countryCode = localStorage.getItem("selectedCountryCode") || "EG";
      const countryName = localStorage.getItem("selectedCountryName") || "Egypt";
      const year = localStorage.getItem("selectedYear") || "2026";

      fetchHolidaysForView(countryCode, countryName, year);
    }
  }

  const holidaysNavItem = document.querySelector('[data-view="holidays"]');
  if (holidaysNavItem) {
    holidaysNavItem.addEventListener("click", function () {
      setTimeout(initializeHolidaysView, 100);
    });
  }

  if (document.getElementById("holidays-view").classList.contains("active")) {
    initializeHolidaysView();
  }

  updatePlansCounter();
});

////////////////////////////SUNRISE/SUNSET//////////////////////////

function extractAndSaveSunTimes() {
  const defaultSunrise = "01:59 AM";
  const defaultSunset = "02:49 PM";

  var sunriseValue = localStorage.getItem("sunriseTime");
  var sunsetValue = localStorage.getItem("sunsetTime");

  if (sunriseValue === null) {
    localStorage.setItem("sunriseTime", defaultSunrise);
    sunriseValue = defaultSunrise;
  }

  if (sunsetValue === null) {
    localStorage.setItem("sunsetTime", defaultSunset);
    sunsetValue = defaultSunset;
  }

  var result = {
    sunrise: sunriseValue,
    sunset: sunsetValue
  };

  return result;
}
function getStoredSunTimes() {
  return {
    sunrise: localStorage.getItem("sunriseTime") || "01:59 AM",
    sunset: localStorage.getItem("sunsetTime") || "02:49 PM",
  };
}

function createSunriseSunsetCard() {
  const sunTimes = getStoredSunTimes();

  return `
        <div class="weather-detail-card sunrise-sunset">
            <div class="sun-times-visual">
                <div class="sun-time sunrise">
                    <i class="fa-solid fa-sunrise"></i>
                    <span class="sun-label">Sunrise</span>
                    <span class="sun-value">${sunTimes.sunrise}</span>
                </div>
                <div class="sun-arc">
                    <div class="sun-arc-path"></div>
                    <div class="sun-position" style="--sun-progress: 97%"></div>
                </div>
                <div class="sun-time sunset">
                    <i class="fa-solid fa-sunset"></i>
                    <span class="sun-label">Sunset</span>
                    <span class="sun-value">${sunTimes.sunset}</span>
                </div>
            </div>
        </div>
    `;
}

/////////////////////////SUN TIMES VIEW//////////////////////////////
document.addEventListener("DOMContentLoaded", function () {
  extractAndSaveSunTimes();

  async function loadSunTimes(lat, lng, date, countryName, city) {
    const sunTimesContent = document.getElementById("sun-times-content");
    if (!sunTimesContent) return;

    sunTimesContent.innerHTML =
      '<div class="loading">Loading sun times...</div>';

    try {
      const response = await fetch(
        `https://api.sunrise-sunset.org/json?lat=${lat}&lng=${lng}&date=${date}&formatted=0`,
      );

      if (!response.ok) {
        throw new Error(`API request failed: ${response.status}`);
      }

      const data = await response.json();

      if (data.status !== "OK") {
        throw new Error(`API returned error: ${data.status}`);
      }

      displaySunTimes(data.results, date, countryName, city);
    } catch (error) {
      console.error("Error fetching sun times:", error);
      displayFallbackSunTimes(countryName, city);
    }
  }

  function displaySunTimes(sunData, dateString, countryName, city) {
    const sunTimesContent = document.getElementById("sun-times-content");
    const date = new Date(dateString);

    const formattedDate = date.toLocaleDateString("en-US", {
      month: "long",
      day: "numeric",
      year: "numeric",
    });
    const dayOfWeek = date.toLocaleDateString("en-US", { weekday: "long" });

    function formatTime(isoString) {
      const time = new Date(isoString);
      return time.toLocaleTimeString("en-US", {
        hour: "2-digit",
        minute: "2-digit",
        hour12: true,
      });
    }

    // Day length and darkness calculations
    const dayLengthMinutes = Math.floor(sunData.day_length / 60);
    const dayLengthHours = Math.floor(dayLengthMinutes / 60);
    const dayLengthRemainingMinutes = dayLengthMinutes % 60;
    const dayLengthFormatted = `${dayLengthHours}h ${dayLengthRemainingMinutes}m`;

    const totalMinutes = 24 * 60;
    const darknessMinutes = totalMinutes - dayLengthMinutes;
    const darknessHours = Math.floor(darknessMinutes / 60);
    const darknessRemainingMinutes = darknessMinutes % 60;
    const darknessFormatted = `${darknessHours}h ${darknessRemainingMinutes}m`;

    const daylightPercentage = (
      (dayLengthMinutes / totalMinutes) *
      100
    ).toFixed(1);
    const countryCode = localStorage.getItem("selectedCountryCode") || "us";

    sunTimesContent.innerHTML = `
            <div class="sun-main-card">
                <div class="sun-main-header">
                    <div class="sun-location">
                        <h2><i class="fa-solid fa-location-dot"></i> ${city}</h2>
                        <p>Sun times for your selected location</p>
                    </div>
                    <div class="sun-date-display">
                        <div class="date">${formattedDate}</div>
                        <div class="day">${dayOfWeek}</div>
                    </div>
                </div>
                
                <div class="sun-times-grid">
                    <div class="sun-time-card dawn">
                        <div class="icon"><i class="fa-solid fa-moon"></i></div>
                        <div class="label">Dawn</div>
                        <div class="time">${formatTime(sunData.civil_twilight_begin)}</div>
                        <div class="sub-label">Civil Twilight</div>
                    </div>
                    <div class="sun-time-card sunrise">
                        <div class="icon"><i class="fa-solid fa-sun"></i></div>
                        <div class="label">Sunrise</div>
                        <div class="time">${formatTime(sunData.sunrise)}</div>
                        <div class="sub-label">Golden Hour Start</div>
                    </div>
                    <div class="sun-time-card noon">
                        <div class="icon"><i class="fa-solid fa-sun"></i></div>
                        <div class="label">Solar Noon</div>
                        <div class="time">${formatTime(sunData.solar_noon)}</div>
                        <div class="sub-label">Sun at Highest</div>
                    </div>
                    <div class="sun-time-card sunset">
                        <div class="icon"><i class="fa-solid fa-sun"></i></div>
                        <div class="label">Sunset</div>
                        <div class="time">${formatTime(sunData.sunset)}</div>
                        <div class="sub-label">Golden Hour End</div>
                    </div>
                    <div class="sun-time-card dusk">
                        <div class="icon"><i class="fa-solid fa-moon"></i></div>
                        <div class="label">Dusk</div>
                        <div class="time">${formatTime(sunData.civil_twilight_end)}</div>
                        <div class="sub-label">Civil Twilight</div>
                    </div>
                    <div class="sun-time-card daylight">
                        <div class="icon"><i class="fa-solid fa-hourglass-half"></i></div>
                        <div class="label">Day Length</div>
                        <div class="time">${dayLengthFormatted}</div>
                        <div class="sub-label">Total Daylight</div>
                    </div>
                </div>
            </div>
            
            <div class="day-length-card">
                <h3><i class="fa-solid fa-chart-pie"></i> Daylight Distribution</h3>
                <div class="day-progress">
                    <div class="day-progress-bar">
                        <div class="day-progress-fill" style="width: ${daylightPercentage}%"></div>
                    </div>
                </div>
                <div class="day-length-stats">
                    <div class="day-stat">
                        <div class="value">${dayLengthFormatted}</div>
                        <div class="label">Daylight</div>
                    </div>
                    <div class="day-stat">
                        <div class="value">${daylightPercentage}%</div>
                        <div class="label">of 24 Hours</div>
                    </div>
                    <div class="day-stat">
                        <div class="value">${darknessFormatted}</div>
                        <div class="label">Darkness</div>
                    </div>
                </div>
            </div>
        `;

    // Update header badge
    const headerBadge = document.querySelector(
      "#sun-times-view .current-selection-badge",
    );
    if (headerBadge) {
      headerBadge.innerHTML = `
                <img src="https://flagcdn.com/w40/${countryCode.toLowerCase()}.png" alt="${countryName}" class="selection-flag">
                <span>${countryName}</span>
                <span class="selection-city">• ${city}</span>
            `;
    }
  }

  function displayFallbackSunTimes(countryName = "Egypt", city = "Cairo") {
    const sunTimesContent = document.getElementById("sun-times-content");
    const countryCode = localStorage.getItem("selectedCountryCode") || "eg";
    sunTimesContent.innerHTML = `
            <p>Unable to fetch real data. Showing fallback times for ${city}, ${countryName}.</p>
        `;
  }

  function initializeSunTimesView() {
    const sunTimesView = document.getElementById("sun-times-view");
    if (!sunTimesView || !sunTimesView.classList.contains("active")) return;

    const countryCode = localStorage.getItem("selectedCountryCode") || "EG";
    const countryName = localStorage.getItem("selectedCountryName") || "Egypt";
    const city = localStorage.getItem("selectedCity") || "Cairo";
    const year = localStorage.getItem("selectedYear") || "2026";
    const lat = localStorage.getItem("selectedLat") || "30.0444";
    const lng = localStorage.getItem("selectedLng") || "31.2357";
    const date = `${year}-01-25`; 

    loadSunTimes(lat, lng, date, countryName, city);
  }

  const sunTimesNavItem = document.querySelector('[data-view="sun-times"]');
  if (sunTimesNavItem) {
    sunTimesNavItem.addEventListener("click", () =>
      setTimeout(initializeSunTimesView, 100),
    );
  }

  if (document.getElementById("sun-times-view")?.classList.contains("active")) {
    initializeSunTimesView();
  }
});

//CONFIGURATION//
const API_KEY = "VwECw2OiAzxVzIqnwmKJUG41FbeXJk1y";

//////////////////////////MY PLANS//////////////////////////
function refreshMyPlans() {
  const plansContent = document.getElementById("plans-content");
  if (!plansContent) return;

  let myPlans = JSON.parse(localStorage.getItem("myPlans") || "[]");

  // Remove all existing plan cards
  const existingCards = plansContent.querySelectorAll(".plan-card-content");
  for (let i = 0; i < existingCards.length; i++) {
    existingCards[i].remove();
  }

  if (!myPlans.length) {
    const empty = plansContent.querySelector(".empty-state");
    if (empty) empty.style.display = "flex";
    updateFilterCounts();
    updatePlansCounter();
    return;
  }

  const empty = plansContent.querySelector(".empty-state");
  if (empty) empty.style.display = "none";

  for (let i = 0; i < myPlans.length; i++) {
    const plan = myPlans[i];
    const card = document.createElement("div");
    card.className = "plan-card-content";
    card.dataset.type = plan.type;
    card.innerHTML = `
            <h4>${plan.name}</h4>
            <div class="plan-card-details">
                <div><i class="fa-regular fa-calendar"></i> ${plan.date}</div>
                <div><i class="fa-solid fa-circle-info"></i> ${plan.type}</div>
            </div>
            <div class="plan-card-actions">
                <button class="btn-plan-remove" data-index="${i}" data-id="${plan.id}">
                    <i class="fa-solid fa-trash"></i> Remove
                </button>
            </div>
        `;
    plansContent.appendChild(card);
  }

  updateFilterCounts();
  updatePlansCounter();
  refreshEventCardHearts();
  refreshHolidayCardHearts();
  refreshLongWeekendCardHearts();

  plansContent.addEventListener("click", function (e) {
    if (!e.target.closest(".btn-plan-remove")) return;

    const button = e.target.closest(".btn-plan-remove");
    const planIndex = parseInt(button.dataset.index);
    const planId = button.dataset.id;
    const planName = button
      .closest(".plan-card-content")
      .querySelector("h4").textContent;

    Swal.fire({
      title: "Remove Plan?",
      text: `Remove "${planName}" from your plans?`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Yes, remove it",
      cancelButtonText: "Cancel",
      reverseButtons: true,
    }).then((result) => {
      if (result.isConfirmed) {
        let myPlans = JSON.parse(localStorage.getItem("myPlans") || "[]");

        myPlans.splice(planIndex, 1);

        localStorage.setItem("myPlans", JSON.stringify(myPlans));

        refreshMyPlans();
        updatePlansCounter();

        Swal.fire("Removed!", "Plan has been removed.", "success");
      }
    });
  });
}

function updatePlansCounter() {
  const myPlans = JSON.parse(localStorage.getItem("myPlans") || "[]");
  const count = myPlans.length;
  
  const plansCount = document.getElementById("plans-count");
  const statSaved = document.getElementById("stat-saved");
  const navBadge = document.getElementById("nav-badge-count");

  if (plansCount) {
    plansCount.textContent = count;
    plansCount.style.display = count > 0 ? "flex" : "none";
  }

  if (statSaved) {
    statSaved.textContent = count;
  }

  if (navBadge) {
    navBadge.textContent = count;
    navBadge.style.display = count > 0 ? "flex" : "none";
  }
}

function updateFilterCounts() {
  const myPlans = JSON.parse(localStorage.getItem("myPlans") || "[]");
  
  const allCount = document.getElementById("filter-all-count");
  const eventCount = document.getElementById("filter-event-count");
  const holidayCount = document.getElementById("filter-holiday-count");
  const lwCount = document.getElementById("filter-lw-count");
  
  let eventCounter = 0;
  let holidayCounter = 0;
  let longWeekendCounter = 0;
  
  for (let i = 0; i < myPlans.length; i++) {
    const plan = myPlans[i];
    if (plan.type === "event") {
      eventCounter++;
    } else if (plan.type === "holiday") {
      holidayCounter++;
    } else if (plan.type === "longweekend") {
      longWeekendCounter++;
    }
  }
  
  if (allCount !== null) {
    allCount.textContent = myPlans.length;
  }
  
  if (eventCount !== null) {
    eventCount.textContent = eventCounter;
  }
  
  if (holidayCount !== null) {
    holidayCount.textContent = holidayCounter;
  }
  
  if (lwCount !== null) {
    lwCount.textContent = longWeekendCounter;
  }
}

function refreshHolidayCardHearts() {
  const myPlans = JSON.parse(localStorage.getItem("myPlans") || "[]");
  
  // Update holiday cards
  const holidayButtons = document.querySelectorAll(".holiday-card .holiday-action-btn");
  for (let i = 0; i < holidayButtons.length; i++) {
    const button = holidayButtons[i];
    const planId = button.dataset.id;
    
    let isSaved = false;
    for (let j = 0; j < myPlans.length; j++) {
      if (myPlans[j].id === planId) {
        isSaved = true;
        break;
      }
    }
    
    const heartIcon = button.querySelector("i");
    if (heartIcon) {
      if (isSaved) {
        heartIcon.className = "fa-solid fa-heart text-red-500";
      } else {
        heartIcon.className = "fa-regular fa-heart";
      }
    }
  }
}

function refreshLongWeekendCardHearts() {
  const myPlans = JSON.parse(localStorage.getItem("myPlans") || "[]");
  
  // Update long weekend cards
  const lwButtons = document.querySelectorAll(".lw-save");
  for (let i = 0; i < lwButtons.length; i++) {
    const button = lwButtons[i];
    const planId = button.dataset.id;
    
    let isSaved = false;
    for (let j = 0; j < myPlans.length; j++) {
      if (myPlans[j].id === planId) {
        isSaved = true;
        break;
      }
    }
    
    const heartIcon = button.querySelector("i");
    if (heartIcon) {
      if (isSaved) {
        heartIcon.className = "fa-solid fa-heart text-red-500";
      } else {
        heartIcon.className = "fa-regular fa-heart";
      }
    }
  }
}

////////////////////////////// EVENTS ////////////////////////////////
function setupEventsView() {
  const eventsContent = document.getElementById("events-content");
  const emptyState = document.getElementById("events-empty-state");
  const goToDashboardBtn = document.getElementById("go-to-dashboard-btn");

  if (!eventsContent || !emptyState || !goToDashboardBtn) return;

  const cityName = localStorage.getItem("selectedCity");
  const countryCode = localStorage.getItem("selectedCountryCode");

  if (!cityName || !countryCode) {
    eventsContent.style.display = "none";
    emptyState.style.display = "flex";
  } else {
    loadEvents();
  }

  goToDashboardBtn.addEventListener("click", function () {
    document.querySelector("#dashboard-view").scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  });
}

async function loadEvents() {
  const eventsContent = document.getElementById("events-content");
  if (!eventsContent) return;

  const countryCode = localStorage.getItem("selectedCountryCode") || "EG";
  const cityName = localStorage.getItem("selectedCity") || "Cairo";

  refreshSelectionBadge(countryCode, cityName);

  eventsContent.innerHTML = `<div class="loading">Loading events for ${cityName}...</div>`;

  try {
    const response = await fetch(
      `https://app.ticketmaster.com/discovery/v2/events.json?apikey=${API_KEY}&city=${encodeURIComponent(cityName)}&countryCode=${countryCode}&size=8`,
    );

    if (!response.ok) throw new Error("Network response was not ok");

    const data = await response.json();
    const events = data._embedded?.events || [];
    const myPlans = JSON.parse(localStorage.getItem("myPlans") || "[]");

    if (!events.length) {
      eventsContent.innerHTML = `<div class="no-events">No events found for ${cityName}. Try another city!</div>`;
      return;
    }

    eventsContent.innerHTML = "";

    for (let i = 0; i < events.length; i++) {
      const event = events[i];
      
      let isSaved = false;
      for (let j = 0; j < myPlans.length; j++) {
        const plan = myPlans[j];
        if (plan.id === event.id) {
          isSaved = true;
          break;
        }
      }
      
      const date = event.dates?.start?.localDate || "Date TBA";
      const time = event.dates?.start?.localTime || "";
      const venue = event._embedded?.venues?.[0]?.name || "Venue TBA";
      const city = event._embedded?.venues?.[0]?.city?.name || cityName;
      
      let image = "https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=400&h=200&fit=crop";
      if (event.images) {
        for (let k = 0; k < event.images.length; k++) {
          const img = event.images[k];
          if (img.width > 300 && img.height > 150) {
            image = img.url;
            break;
          }
        }
      }
      
      const category = event.classifications?.[0]?.segment?.name || "Event";
      const eventUrl = event.url || "#";
      const heartClass = isSaved ? "fa-solid text-red-500" : "fa-regular";
      const buttonText = isSaved ? "Saved" : "Save";
      const timeDisplay = time ? "• " + time : "";
      
      const eventCard = document.createElement("div");
      eventCard.className = "event-card";
      eventCard.innerHTML = 
        '<div class="event-card-image">' +
        '<img src="' + image + '" alt="' + event.name + '">' +
        '<span class="event-card-category">' + category + '</span>' +
        '<button class="event-card-save" data-id="' + event.id + '">' +
        '<i class="' + heartClass + ' fa-heart"></i>' +
        '</button>' +
        '</div>' +
        '<div class="event-card-body">' +
        '<h3>' + event.name + '</h3>' +
        '<div class="event-card-info">' +
        '<div><i class="fa-regular fa-calendar"></i> ' + date + ' ' + timeDisplay + '</div>' +
        '<div><i class="fa-solid fa-location-dot"></i> ' + venue + ', ' + city + '</div>' +
        '</div>' +
        '<div class="event-card-footer">' +
        '<button class="btn-event" data-id="' + event.id + '">' +
        '<i class="' + heartClass + ' fa-heart"></i> ' + buttonText +
        '</button>' +
        '<a href="' + eventUrl + '" target="_blank" class="btn-buy-ticket">' +
        '<i class="fa-solid fa-ticket"></i> Tickets' +
        '</a>' +
        '</div>' +
        '</div>';
      
      eventsContent.appendChild(eventCard);
      
      const saveButton = eventCard.querySelector(".btn-event");
      const heartButton = eventCard.querySelector(".event-card-save");
      
      const toggleSaveFunction = (eventObj) => {
        return function() {
          const myPlans = JSON.parse(localStorage.getItem("myPlans") || "[]");
          const eventId = eventObj.id;
          
          let eventIndex = -1;
          for (let m = 0; m < myPlans.length; m++) {
            if (myPlans[m].id === eventId) {
              eventIndex = m;
              break;
            }
          }
          
          if (eventIndex === -1) {
            myPlans.push({
              id: eventId,
              name: eventObj.name,
              date: date,
              city: city,
              type: "event"
            });
            
            saveButton.innerHTML = '<i class="fa-solid fa-heart text-red-500"></i> Saved';
            heartButton.innerHTML = '<i class="fa-solid fa-heart text-red-500"></i>';
          } else {
            myPlans.splice(eventIndex, 1);
            
            saveButton.innerHTML = '<i class="fa-regular fa-heart"></i> Save';
            heartButton.innerHTML = '<i class="fa-regular fa-heart"></i>';
          }
          
          localStorage.setItem("myPlans", JSON.stringify(myPlans));
          
          updatePlansCounter();
          if (typeof refreshMyPlans === "function") {
            refreshMyPlans();
          }
        };
      };
      
      saveButton.addEventListener("click", toggleSaveFunction(event));
      heartButton.addEventListener("click", toggleSaveFunction(event));
    }
  } catch (error) {
    console.error("Error loading events:", error);
    eventsContent.innerHTML = `
                    <div class="error">
                        <p>Failed to load events. Showing sample events instead.</p>
                        ${getSampleEvents()}
                    </div>
                `;
    attachEventListenersToSampleEvents();
  }
}

function getSampleEvents() {
  return `
                <div class="event-card">
                    <div class="event-card-image">
                        <img src="https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=400&h=200&fit=crop" alt="Jazz Night">
                        <span class="event-card-category">Music</span>
                        <button class="event-card-save" data-id="sample1">
                            <i class="fa-regular fa-heart"></i>
                        </button>
                    </div>
                    <div class="event-card-body">
                        <h3>Jazz Night Live in Cairo</h3>
                        <div class="event-card-info">
                            <div><i class="fa-regular fa-calendar"></i> Feb 15, 2026 at 20:00</div>
                            <div><i class="fa-solid fa-location-dot"></i> Cairo Opera House, Cairo</div>
                        </div>
                        <div class="event-card-footer">
                            <button class="btn-event" data-id="sample1">
                                <i class="fa-regular fa-heart"></i> Save
                            </button>
                            <a href="#" class="btn-buy-ticket"><i class="fa-solid fa-ticket"></i> Buy Tickets</a>
                        </div>
                    </div>
                </div>
                
                <div class="event-card">
                    <div class="event-card-image">
                        <img src="https://images.unsplash.com/photo-1461896836934-ffe607ba8211?w=400&h=200&fit=crop" alt="Football">
                        <span class="event-card-category">Sports</span>
                        <button class="event-card-save" data-id="sample2">
                            <i class="fa-regular fa-heart"></i>
                        </button>
                    </div>
                    <div class="event-card-body">
                        <h3>Football Match in Cairo</h3>
                        <div class="event-card-info">
                            <div><i class="fa-regular fa-calendar"></i> Feb 22, 2026 at 19:00</div>
                            <div><i class="fa-solid fa-location-dot"></i> Cairo Stadium, Cairo</div>
                        </div>
                        <div class="event-card-footer">
                            <button class="btn-event" data-id="sample2">
                                <i class="fa-regular fa-heart"></i> Save
                            </button>
                            <a href="#" class="btn-buy-ticket"><i class="fa-solid fa-ticket"></i> Buy Tickets</a>
                        </div>
                    </div>
                </div>
            `;
}

function attachEventListenersToSampleEvents() {
  document
    .querySelectorAll(".btn-event, .event-card-save")
    .forEach((button) => {
      button.addEventListener("click", function () {
        const eventId = this.dataset.id;
        let myPlans = JSON.parse(localStorage.getItem("myPlans") || "[]");
        const eventIndex = myPlans.findIndex((plan) => plan.id === eventId);

        const eventCard = this.closest(".event-card");
        const saveButton = eventCard.querySelector(".btn-event");
        const heartButton = eventCard.querySelector(".event-card-save");

        if (eventIndex === -1) {
          const eventName = eventCard.querySelector("h3").textContent;
          const eventDate = eventCard
            .querySelector(".fa-calendar")
            .parentNode.textContent.trim();
          const eventCity =
            eventCard
              .querySelector(".fa-location-dot")
              .parentNode.textContent.split(",")[1]
              ?.trim() || "Cairo";

          myPlans.push({
            id: eventId,
            name: eventName,
            date: eventDate,
            city: eventCity,
            type: "event",
          });

          saveButton.innerHTML = `<i class="fa-solid fa-heart text-red-500"></i> Saved`;
          heartButton.innerHTML = `<i class="fa-solid fa-heart text-red-500"></i>`;
        } else {
          myPlans.splice(eventIndex, 1);

          saveButton.innerHTML = `<i class="fa-regular fa-heart"></i> Save`;
          heartButton.innerHTML = `<i class="fa-regular fa-heart"></i>`;
        }

        localStorage.setItem("myPlans", JSON.stringify(myPlans));
        updatePlansCounter();
        refreshMyPlans();
      });
    });
}

function refreshEventCardHearts() {
  const myPlans = JSON.parse(localStorage.getItem("myPlans") || "[]");

  document.querySelectorAll(".event-card").forEach((card) => {
    const eventId =
      card.querySelector(".btn-event")?.dataset.id ||
      card.querySelector(".event-card-save")?.dataset.id;

    if (!eventId) return;

    const isSaved = myPlans.some((plan) => plan.id === eventId);
    const saveButton = card.querySelector(".btn-event");
    const heartButton = card.querySelector(".event-card-save");

    if (saveButton) {
      saveButton.innerHTML = `<i class="${isSaved ? "fa-solid text-red-500" : "fa-regular"} fa-heart"></i> ${isSaved ? "Saved" : "Save"}`;
    }

    if (heartButton) {
      heartButton.innerHTML = `<i class="${isSaved ? "fa-solid text-red-500" : "fa-regular"} fa-heart"></i>`;
    }
  });
}

function refreshSelectionBadge(countryCode, cityName) {
  const badge = document.querySelector(".current-selection-badge");
  if (!badge) return;

  const countryMap = {
    EG: "Egypt",
    US: "United States",
    GB: "United Kingdom",
    FR: "France",
    DE: "Germany",
    IT: "Italy",
    ES: "Spain",
    AE: "UAE",
    SA: "Saudi Arabia",
  };

  const countryName = countryMap[countryCode] || countryCode;
  const flagUrl = `https://flagcdn.com/w40/${countryCode.toLowerCase()}.png`;

  badge.innerHTML = `
                <img src="${flagUrl}" alt="${countryName}" class="selection-flag" onerror="this.src='https://flagcdn.com/w40/eg.png'">
                <span>${countryName}</span>
                <span class="selection-city">• ${cityName}</span>
            `;
}

//////FILTER FUNCTIONALITY 
function setupFilterButtons() {
  document.querySelectorAll(".plan-filter").forEach((button) => {
    button.addEventListener("click", function () {
      document.querySelectorAll(".plan-filter").forEach((btn) => {
        btn.classList.remove("active");
      });
      this.classList.add("active");

      const filter = this.dataset.filter;
      const allCards = document.querySelectorAll(".plan-card-content");

      allCards.forEach((card) => {
        const type = card.dataset.type;
        
        if (filter === "all" || type === filter) {
          card.style.display = "block";
        } else {
          card.style.display = "none";
        }
      });
    });
  });
}

/////INITIALIZATION
document.addEventListener("DOMContentLoaded", function () {
  if (!localStorage.getItem("myPlans")) {
    localStorage.setItem("myPlans", JSON.stringify([]));
  }

  if (!localStorage.getItem("selectedCountryCode")) {
    localStorage.setItem("selectedCountryCode", "EG");
    localStorage.setItem("selectedCity", "Cairo");
  }

  extractAndSaveSunTimes();

  refreshMyPlans();
  setupEventsView();
  setupFilterButtons();

  document
    .getElementById("start-exploring-btn")
    .addEventListener("click", function () {
      document
        .querySelector("#events-view")
        .scrollIntoView({ behavior: "smooth" });
    });

  setTimeout(() => {
    const event = new CustomEvent("dashboardSelectionChanged");
    document.dispatchEvent(event);
  }, 1000);
});

document.addEventListener("dashboardSelectionChanged", function () {
  loadEvents();
});

function changeLocation(countryCode, cityName) {
  localStorage.setItem("selectedCountryCode", countryCode);
  localStorage.setItem("selectedCity", cityName);

  const event = new CustomEvent("dashboardSelectionChanged");
  document.dispatchEvent(event);
}

window.changeLocation = changeLocation;

/////////////////////WEATHER VIEW/////////////
document.addEventListener("DOMContentLoaded", function () {
  const weatherIcons = {
    0: "fa-solid fa-sun", 
    1: "fa-solid fa-sun", 
    2: "fa-solid fa-cloud-sun", 
    3: "fa-solid fa-cloud", 
    45: "fa-solid fa-smog", 
    48: "fa-solid fa-smog", 
    51: "fa-solid fa-cloud-rain", 
    53: "fa-solid fa-cloud-rain", 
    55: "fa-solid fa-cloud-rain", 
    61: "fa-solid fa-cloud-rain", 
    63: "fa-solid fa-cloud-showers-heavy", 
    65: "fa-solid fa-cloud-showers-heavy", 
    71: "fa-solid fa-snowflake", 
    73: "fa-solid fa-snowflake", 
    75: "fa-solid fa-snowflake", 
    80: "fa-solid fa-cloud-showers-heavy", 
    81: "fa-solid fa-cloud-showers-heavy", 
    82: "fa-solid fa-cloud-showers-heavy", 
    95: "fa-solid fa-bolt", 
    96: "fa-solid fa-bolt", 
    99: "fa-solid fa-bolt", 
  };

  const weatherDescriptions = {
    0: "Clear sky",
    1: "Mainly clear",
    2: "Partly cloudy",
    3: "Overcast",
    45: "Fog",
    48: "Depositing rime fog",
    51: "Light drizzle",
    53: "Moderate drizzle",
    55: "Dense drizzle",
    61: "Slight rain",
    63: "Moderate rain",
    65: "Heavy rain",
    71: "Slight snow",
    73: "Moderate snow",
    75: "Heavy snow",
    80: "Slight rain showers",
    81: "Moderate rain showers",
    82: "Violent rain showers",
    95: "Thunderstorm",
    96: "Thunderstorm with hail",
    99: "Heavy thunderstorm with hail",
  };

  function getWeatherBackground(weatherCode) {
    switch (weatherCode) {
      case 0: 
      case 1:
        return {
          color1: "#FFC107",
          color2: "#F44336",
        };
      case 2: 
      case 3: 
        return {
          color1: "#617188",
          color2: "#374559",
        };
      case 45: 
      case 48: 
        return {
          color1: "#8F9EB3",
          color2: "#4C5B6F",
        };
      case 55: 
      case 61: 
      case 63: 
      case 65: 
      case 80: 
      case 81: 
      case 82: 
        return {
          color1: "#0DA2E6",
          color2: "#036FAA",
        };
      case 71: 
      case 73: 
      case 75: 
        return {
          color1: "#0CA1E5",
          color2: "#89D7FC",
        };
      default:
        return {
          color1: "#084785",
          color2: "#036EA8",
        };
    }
  }

  function getUVLevel(uvIndex) {
    if (uvIndex >= 8) {
      return {
        text: "Very High",
        color: "#F44336",
        bgColor: "rgba(244, 67, 54, 0.2)", 
      };
    } else if (uvIndex >= 6) {
      return {
        text: "High",
        color: "#FF9800",
        bgColor: "rgba(255, 152, 0, 0.2)", 
      };
    } else if (uvIndex >= 3) {
      return {
        text: "Moderate",
        color: "#FFC107",
        bgColor: "rgba(255, 193, 7, 0.2)", 
      };
    } else {
      return {
        text: "Low",
        color: "#4CAF50",
        bgColor: "rgba(76, 175, 80, 0.2)", 
      };
    }
  }

  function getExpectedPrecipitation(precipitationSum) {
    if (precipitationSum !== undefined && precipitationSum !== null) {
      return Math.round(precipitationSum * 10) / 10; 
    }
    return 0;
  }

  function getCurrentDateDisplay() {
    const now = new Date();
    return now.toLocaleDateString("en-US", {
      weekday: "long",
      month: "long",
      day: "numeric",
      year: "numeric",
    });
  }

  function formatTime(isoString, showMinutes = false) {
    const time = new Date(isoString);
    const options = {
      hour: "2-digit",
      hour12: true,
    };
    if (showMinutes) {
      options.minute = "2-digit";
    }
    return time.toLocaleTimeString("en-US", options);
  }

  function formatDateToDDMMM(dateString) {
    const date = new Date(dateString);
    const day = date.getDate();
    const month = date.toLocaleDateString("en-US", { month: "short" });
    return `${day} ${month}`;
  }

  function getDayName(dateString, isToday = false) {
    if (isToday) return "Today";
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", { weekday: "short" });
  }

  function getHumidityLevel(humidity) {
    let level = "Low";
    let barWidth = humidity;
    let color = "#4CAF50"; 

    if (humidity >= 70) {
      level = "High";
      color = "#F44336"; 
    } else if (humidity >= 40) {
      level = "Comfortable";
      color = "#FF9800"; 
    }

    return { level, barWidth, color };
  }

  async function loadWeatherData(lat, lng, cityName, countryName) {
    const weatherContent = document.getElementById("weather-content");

    if (!weatherContent) return;

    weatherContent.innerHTML =
      '<div class="loading">Loading weather data for ' + cityName + "...</div>";

    try {
      const apiUrl = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lng}&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m,wind_direction_10m,uv_index&hourly=temperature_2m,weather_code,precipitation_probability&daily=weather_code,temperature_2m_max,temperature_2m_min,apparent_temperature_max,apparent_temperature_min,sunrise,sunset,uv_index_max,precipitation_sum,precipitation_probability_max,wind_speed_10m_max,wind_direction_10m_dominant&timezone=auto`;

      const response = await fetch(apiUrl);

      if (!response.ok) {
        throw new Error(`Weather API request failed: ${response.status}`);
      }

      const data = await response.json();

      displayWeatherData(data, cityName, countryName);
    } catch (error) {
      console.error("Error fetching weather data:", error);
      displayFallbackWeather(cityName, countryName);
    }
  }

  function displayWeatherData(weatherData, cityName, countryName) {
    const weatherContent = document.getElementById("weather-content");
    const currentDate = getCurrentDateDisplay();

    const current = weatherData.current;
    const currentTemp = Math.round(current.temperature_2m);
    const feelsLike = Math.round(current.apparent_temperature);
    const humidity = current.relative_humidity_2m;
    const windSpeed = Math.round(current.wind_speed_10m);
    const uvIndex = Math.round(current.uv_index);
    const weatherCode = current.weather_code;
    const weatherIcon = weatherIcons[weatherCode] || "fa-solid fa-question";
    const weatherDesc = weatherDescriptions[weatherCode] || "Unknown";

    const daily = weatherData.daily;
    const precipProbability = daily.precipitation_probability_max[0] || 0;
    const precipSum = daily.precipitation_sum[0] || 0;
    const expectedPrecipitation = getExpectedPrecipitation(precipSum);

    const bgColors = getWeatherBackground(weatherCode);

    const heroCardClass = bgColors ? "" : "weather-sunny";
    const heroCardStyle = bgColors
      ? `style="background: linear-gradient(135deg, ${bgColors.color1} 0%, ${bgColors.color2} 100%); transition: background 1s ease;"`
      : "";

    const humidityInfo = getHumidityLevel(humidity);

    const uvLevel = getUVLevel(uvIndex);

    const hourly = weatherData.hourly;
    const now = new Date();
    const currentHour = now.getHours();
    let hourlyForecast = "";

    for (let i = 0; i < 8; i++) {
      const hourIndex = currentHour + i;
      if (hourIndex < hourly.time.length) {
        const hourTime = hourly.time[hourIndex];
        const hourTemp = Math.round(hourly.temperature_2m[hourIndex]);
        const hourCode = hourly.weather_code[hourIndex];
        const hourIcon = weatherIcons[hourCode] || "fa-solid fa-question";
        const hourPrecip = hourly.precipitation_probability[hourIndex] || 0;

        let displayTime;
        if (i === 0) {
          displayTime = "Now";
        } else {
          displayTime = formatTime(hourTime);
        }

        hourlyForecast += `
                    <div class="hourly-item ${i === 0 ? "now" : ""}">
                        <span class="hourly-time">${displayTime}</span>
                        <div class="hourly-icon"><i class="${hourIcon}"></i></div>
                        <span class="hourly-temp">${hourTemp}°</span>
                        ${hourPrecip > 0 ? `<span class="hourly-precip">${hourPrecip}%</span>` : ""}
                    </div>
                `;
      }
    }

    let dailyForecast = "";

    for (let i = 0; i < 7; i++) {
      if (i < daily.time.length) {
        const dayDate = daily.time[i];
        const maxTemp = Math.round(daily.temperature_2m_max[i]);
        const minTemp = Math.round(daily.temperature_2m_min[i]);
        const dayCode = daily.weather_code[i];
        const dayIcon = weatherIcons[dayCode] || "fa-solid fa-question";
        const precipProb = daily.precipitation_probability_max[i] || 0;

        dailyForecast += `
                    <div class="forecast-day ${i === 0 ? "today" : ""}">
                        <div class="forecast-day-name">
                            <span class="day-label">${getDayName(dayDate, i === 0)}</span>
                            <span class="day-date">${formatDateToDDMMM(dayDate)}</span>
                        </div>
                        <div class="forecast-icon"><i class="${dayIcon}"></i></div>
                        <div class="forecast-temps">
                            <span class="temp-max">${maxTemp}°</span>
                            <span class="temp-min">${minTemp}°</span>
                        </div>
                        <div class="forecast-precip">
                            ${precipProb > 0 ? `<i class="fa-solid fa-droplet"></i><span>${precipProb}%</span>` : ""}
                        </div>
                    </div>
                `;
      }
    }

    const sunriseSunsetCard = createSunriseSunsetCard();

    weatherContent.innerHTML = `
            <!-- Current Weather Hero -->
            <div class="weather-hero-card ${heroCardClass}" ${heroCardStyle}>
                <div class="weather-location">
                    <i class="fa-solid fa-location-dot"></i>
                    <span>${cityName}</span>
                    <span class="weather-time">${currentDate}</span>
                </div>
                <div class="weather-hero-main">
                    <div class="weather-hero-left">
                        <div class="weather-hero-icon"><i class="${weatherIcon}"></i></div>
                        <div class="weather-hero-temp">
                            <span class="temp-value">${currentTemp}</span>
                            <span class="temp-unit">°C</span>
                        </div>
                    </div>
                    <div class="weather-hero-right">
                        <div class="weather-condition">${weatherDesc}</div>
                        <div class="weather-feels">Feels like ${feelsLike}°C</div>
                        <div class="weather-high-low">
                            <span class="high"><i class="fa-solid fa-arrow-up"></i> ${Math.round(daily.temperature_2m_max[0])}°</span>
                            <span class="low"><i class="fa-solid fa-arrow-down"></i> ${Math.round(daily.temperature_2m_min[0])}°</span>
                        </div>
                    </div>
                </div>
            </div>
            
            <!-- Weather Details Grid -->
            <div class="weather-details-grid">
                <div class="weather-detail-card">
                    <div class="detail-icon humidity"><i class="fa-solid fa-droplet"></i></div>
                    <div class="detail-info">
                        <span class="detail-label">Humidity</span>
                        <span class="detail-value">${humidity}%</span>
                        <span class="detail-level">${humidityInfo.level}</span>
                        <div class="detail-bar">
                            <div class="detail-bar-fill" style="width: ${humidity}%; background-color: ${humidityInfo.color};"></div>
                        </div>
                    </div>
                </div>
                <div class="weather-detail-card">
                    <div class="detail-icon wind"><i class="fa-solid fa-wind"></i></div>
                    <div class="detail-info">
                        <span class="detail-label">Wind</span>
                        <span class="detail-value">${windSpeed} km/h</span>
                        <div class="detail-extra">${windSpeed} km/h</div>
                    </div>
                </div>
                <div class="weather-detail-card">
                    <div class="detail-icon uv"><i class="fa-solid fa-sun"></i></div>
                    <div class="detail-info">
                        <span class="detail-label">UV INDEX</span>
                        <span class="detail-value">${uvIndex}</span>
                        <div class="detail-level" style="background-color: ${uvLevel.bgColor}; color: ${uvLevel.color}; padding: 4px 8px; border-radius: 12px; display: inline-block; font-size: 0.9em;">
                            ${uvLevel.text}
                        </div>
                    </div>
                </div>
                <div class="weather-detail-card">
                    <div class="detail-icon precip"><i class="fa-solid fa-cloud-rain"></i></div>
                    <div class="detail-info">
                        <span class="detail-label">PRECIPITATION</span>
                        <span class="detail-value">${precipProbability}%</span>
                        <div class="detail-extra">${expectedPrecipitation}mm expected</div>
                    </div>
                </div>
                
                <!-- Sunrise/Sunset Card (added here) -->
                ${sunriseSunsetCard}
            </div>
            
            <!-- Hourly Forecast -->
            <div class="weather-section">
                <h3 class="weather-section-title"><i class="fa-solid fa-clock"></i> Hourly Forecast</h3>
                <div class="hourly-scroll">
                    ${hourlyForecast}
                </div>
            </div>
            
            <!-- 7-Day Forecast -->
            <div class="weather-section">
                <h3 class="weather-section-title"><i class="fa-solid fa-calendar-week"></i> 7-Day Forecast</h3>
                <div class="forecast-list">
                    ${dailyForecast}
                </div>
            </div>
        `;

    const headerBadge = document.querySelector(
      "#weather-view .current-selection-badge",
    );
    const countryCode = localStorage.getItem("selectedCountryCode") || "us";
    if (headerBadge) {
      headerBadge.innerHTML = `
                <img src="https://flagcdn.com/w40/${countryCode.toLowerCase()}.png" alt="${countryName}" class="selection-flag">
                <span>${countryName}</span>
                <span class="selection-city">• ${cityName}</span>
            `;
    }

    const viewHeaderContent = document.querySelector(
      "#weather-view .view-header-content p",
    );
    if (viewHeaderContent) {
      viewHeaderContent.textContent = `Check 7-day weather forecasts for ${cityName}`;
    }
  }

  function displayFallbackWeather(cityName, countryName) {
    const weatherContent = document.getElementById("weather-content");
    const currentDate = getCurrentDateDisplay();
    const countryCode = localStorage.getItem("selectedCountryCode") || "eg";

    const bgColors = getWeatherBackground(0); 
    const humidityInfo = getHumidityLevel(45);
    const uvLevel = getUVLevel(6);

    const heroCardClass = bgColors ? "" : "weather-sunny";
    const heroCardStyle = bgColors
      ? `style="background: linear-gradient(135deg, ${bgColors.color1} 0%, ${bgColors.color2} 100%); transition: background 1s ease;"`
      : "";

    const sunriseSunsetCard = createSunriseSunsetCard();

    weatherContent.innerHTML = `
            <!-- weather-hero-->
            <div class="weather-hero-card ${heroCardClass}" ${heroCardStyle}>
                <div class="weather-location">
                    <i class="fa-solid fa-location-dot"></i>
                    <span>${cityName}</span>
                    <span class="weather-time">${currentDate}</span>
                </div>
                <div class="weather-hero-main">
                    <div class="weather-hero-left">
                        <div class="weather-hero-icon"><i class="fa-solid fa-sun"></i></div>
                        <div class="weather-hero-temp">
                            <span class="temp-value">22</span>
                            <span class="temp-unit">°C</span>
                        </div>
                    </div>
                    <div class="weather-hero-right">
                        <div class="weather-condition">Clear sky</div>
                        <div class="weather-feels">Feels like 21°C</div>
                        <div class="weather-high-low">
                            <span class="high"><i class="fa-solid fa-arrow-up"></i> 25°</span>
                            <span class="low"><i class="fa-solid fa-arrow-down"></i> 12°</span>
                        </div>
                    </div>
                </div>
            </div>
            
            <!-- weather-details -->
            <div class="weather-details-grid">
                <div class="weather-detail-card">
                    <div class="detail-icon humidity"><i class="fa-solid fa-droplet"></i></div>
                    <div class="detail-info">
                        <span class="detail-label">Humidity</span>
                        <span class="detail-value">45%</span>
                        <span class="detail-level">${humidityInfo.level}</span>
                        <div class="detail-bar">
                            <div class="detail-bar-fill" style="width: 45%; background-color: ${humidityInfo.color};"></div>
                        </div>
                    </div>
                </div>
                <div class="weather-detail-card">
                    <div class="detail-icon wind"><i class="fa-solid fa-wind"></i></div>
                    <div class="detail-info">
                        <span class="detail-label">Wind</span>
                        <span class="detail-value">15 km/h</span>
                        <div class="detail-extra">15 km/h</div>
                    </div>
                </div>
                <div class="weather-detail-card">
                    <div class="detail-icon uv"><i class="fa-solid fa-sun"></i></div>
                    <div class="detail-info">
                        <span class="detail-label">UV INDEX</span>
                        <span class="detail-value">6</span>
                        <div class="detail-level" style="background-color: ${uvLevel.bgColor}; color: ${uvLevel.color}; padding: 4px 8px; border-radius: 12px; display: inline-block; font-size: 0.9em;">
                            ${uvLevel.text}
                        </div>
                    </div>
                </div>
                <div class="weather-detail-card">
                    <div class="detail-icon precip"><i class="fa-solid fa-cloud-rain"></i></div>
                    <div class="detail-info">
                        <span class="detail-label">PRECIPITATION</span>
                        <span class="detail-value">0%</span>
                        <div class="detail-extra">0mm expected</div>
                    </div>
                </div>
                
                ${sunriseSunsetCard}
            </div>
            
            <!-- "weather-section -->
            <div class="weather-section">
                <h3 class="weather-section-title"><i class="fa-solid fa-clock"></i> Hourly Forecast</h3>
                <div class="hourly-scroll">
                    <div class="hourly-item now">
                        <span class="hourly-time">Now</span>
                        <div class="hourly-icon"><i class="fa-solid fa-sun"></i></div>
                        <span class="hourly-temp">22°</span>
                    </div>
                    <div class="hourly-item">
                        <span class="hourly-time">10 AM</span>
                        <div class="hourly-icon"><i class="fa-solid fa-sun"></i></div>
                        <span class="hourly-temp">23°</span>
                    </div>
                    <div class="hourly-item">
                        <span class="hourly-time">11 AM</span>
                        <div class="hourly-icon"><i class="fa-solid fa-sun"></i></div>
                        <span class="hourly-temp">24°</span>
                    </div>
                    <div class="hourly-item">
                        <span class="hourly-time">12 PM</span>
                        <div class="hourly-icon"><i class="fa-solid fa-sun"></i></div>
                        <span class="hourly-temp">25°</span>
                    </div>
                    <div class="hourly-item">
                        <span class="hourly-time">1 PM</span>
                        <div class="hourly-icon"><i class="fa-solid fa-sun"></i></div>
                        <span class="hourly-temp">25°</span>
                    </div>
                    <div class="hourly-item">
                        <span class="hourly-time">2 PM</span>
                        <div class="hourly-icon"><i class="fa-solid fa-cloud-sun"></i></div>
                        <span class="hourly-temp">24°</span>
                    </div>
                    <div class="hourly-item">
                        <span class="hourly-time">3 PM</span>
                        <div class="hourly-icon"><i class="fa-solid fa-cloud-sun"></i></div>
                        <span class="hourly-temp">23°</span>
                    </div>
                    <div class="hourly-item">
                        <span class="hourly-time">4 PM</span>
                        <div class="hourly-icon"><i class="fa-solid fa-cloud"></i></div>
                        <span class="hourly-temp">21°</span>
                    </div>
                </div>
            </div>
            
            <!-- weather-section 7D -->
            <div class="weather-section">
                <h3 class="weather-section-title"><i class="fa-solid fa-calendar-week"></i> 7-Day Forecast</h3>
                <div class="forecast-list">
                    <div class="forecast-day today">
                        <div class="forecast-day-name"><span class="day-label">Today</span><span class="day-date">${formatDateToDDMMM(new Date().toISOString().split("T")[0])}</span></div>
                        <div class="forecast-icon"><i class="fa-solid fa-sun"></i></div>
                        <div class="forecast-temps"><span class="temp-max">25°</span><span class="temp-min">12°</span></div>
                        <div class="forecast-precip"></div>
                    </div>
                    <div class="forecast-day">
                        <div class="forecast-day-name"><span class="day-label">Sun</span><span class="day-date">26 Jan</span></div>
                        <div class="forecast-icon"><i class="fa-solid fa-sun"></i></div>
                        <div class="forecast-temps"><span class="temp-max">24°</span><span class="temp-min">11°</span></div>
                        <div class="forecast-precip"></div>
                    </div>
                    <div class="forecast-day">
                        <div class="forecast-day-name"><span class="day-label">Mon</span><span class="day-date">27 Jan</span></div>
                        <div class="forecast-icon"><i class="fa-solid fa-cloud-sun"></i></div>
                        <div class="forecast-temps"><span class="temp-max">23°</span><span class="temp-min">12°</span></div>
                        <div class="forecast-precip"><i class="fa-solid fa-droplet"></i><span>10%</span></div>
                    </div>
                    <div class="forecast-day">
                        <div class="forecast-day-name"><span class="day-label">Tue</span><span class="day-date">28 Jan</span></div>
                        <div class="forecast-icon"><i class="fa-solid fa-cloud"></i></div>
                        <div class="forecast-temps"><span class="temp-max">21°</span><span class="temp-min">10°</span></div>
                        <div class="forecast-precip"><i class="fa-solid fa-droplet"></i><span>20%</span></div>
                    </div>
                    <div class="forecast-day">
                        <div class="forecast-day-name"><span class="day-label">Wed</span><span class="day-date">29 Jan</span></div>
                        <div class="forecast-icon"><i class="fa-solid fa-sun"></i></div>
                        <div class="forecast-temps"><span class="temp-max">22°</span><span class="temp-min">11°</span></div>
                        <div class="forecast-precip"></div>
                    </div>
                    <div class("forecast-day">
                        <div class="forecast-day-name"><span class="day-label">Thu</span><span class="day-date">30 Jan</span></div>
                        <div class="forecast-icon"><i class="fa-solid fa-sun"></i></div>
                        <div class("forecast-temps"><span class="temp-max">24°</span><span class="temp-min">12°</span></div>
                        <div class="forecast-precip"></div>
                    </div>
                    <div class("forecast-day">
                        <div class="forecast-day-name"><span class="day-label">Fri</span><span class="day-date">31 Jan</span></div>
                        <div class="forecast-icon"><i class="fa-solid fa-sun"></i></div>
                        <div class("forecast-temps"><span class="temp-max">25°</span><span class="temp-min">13°</span></div>
                        <div class="forecast-precip"></div>
                    </div>
                </div>
            </div>
        `;

    // Update header badge for fallback
    const headerBadge = document.querySelector(
      "#weather-view .current-selection-badge",
    );
    if (headerBadge) {
      headerBadge.innerHTML = `
                <img src="https://flagcdn.com/w40/${countryCode.toLowerCase()}.png" alt="${countryName}" class="selection-flag">
                <span>${countryName}</span>
                <span class="selection-city">• ${cityName}</span>
            `;
    }

    const viewHeaderContent = document.querySelector(
      "#weather-view .view-header-content p",
    );
    if (viewHeaderContent) {
      viewHeaderContent.textContent = `Check 7-day weather forecasts for ${cityName}`;
    }
  }

  function initializeWeatherView() {
    const weatherView = document.getElementById("weather-view");

    if (weatherView && weatherView.classList.contains("active")) {
      const countryCode = localStorage.getItem("selectedCountryCode") || "EG";
      const countryName =
        localStorage.getItem("selectedCountryName") || "Egypt";
      const city = localStorage.getItem("selectedCity") || "Cairo";
      const lat = localStorage.getItem("selectedLat") || "30.0444";
      const lng = localStorage.getItem("selectedLng") || "31.2357";

      loadWeatherData(lat, lng, city, countryName);
    }
  }

  const weatherNavItem = document.querySelector('[data-view="weather"]');
  if (weatherNavItem) {
    weatherNavItem.addEventListener("click", function () {
      setTimeout(initializeWeatherView, 100);
    });
  }

  if (document.getElementById("weather-view").classList.contains("active")) {
    initializeWeatherView();
  }
});

//////////////////////CURRENCY CONVERTER FUNCTIONALITY //////////////////////
function initializeCurrencyView() {
  const currencyView = document.getElementById("currency-view");
  if (!currencyView || !currencyView.classList.contains("active")) return;

  const EXCHANGE_API_KEY = "805842951e5953ad31497176";
  const BASE_API_URL = "https://v6.exchangerate-api.com/v6";

  const amountInput = document.getElementById("currency-amount");
  const fromSelect = document.getElementById("currency-from");
  const toSelect = document.getElementById("currency-to");
  const swapBtn = document.getElementById("swap-currencies-btn");
  const convertBtn = document.getElementById("convert-btn");
  const currencyResult = document.getElementById("currency-result");
  const popularCurrenciesGrid = document.getElementById("popular-currencies");

  const selectedCountryCode =
    localStorage.getItem("selectedCountryCode") || "EG";
  const selectedCountryName =
    localStorage.getItem("selectedCountryName") || "Egypt";
  const selectedCity = localStorage.getItem("selectedCity") || "Cairo";

  const countryCurrencyMap = {
    US: "USD",
    EG: "EGP",
    GB: "GBP",
    FR: "EUR",
    DE: "EUR",
    IT: "EUR",
    ES: "EUR",
    JP: "JPY",
    CA: "CAD",
    AU: "AUD",
    IN: "INR",
    CN: "CNY",
    BR: "BRL",
    RU: "RUB",
    ZA: "ZAR",
    MX: "MXN",
    KR: "KRW",
    TR: "TRY",
    SA: "SAR",
    AE: "AED",
    CH: "CHF",
    SE: "SEK",
    NO: "NOK",
    DK: "DKK",
    PL: "PLN",
    NL: "EUR",
    BE: "EUR",
    AT: "EUR",
    GR: "EUR",
    PT: "EUR",
    IE: "EUR",
  };

  const currencyDetails = {
    USD: { name: "US Dollar", flag: "us" },
    EUR: { name: "Euro", flag: "eu" },
    GBP: { name: "British Pound", flag: "gb" },
    EGP: { name: "Egyptian Pound", flag: "eg" },
    JPY: { name: "Japanese Yen", flag: "jp" },
    CAD: { name: "Canadian Dollar", flag: "ca" },
    AUD: { name: "Australian Dollar", flag: "au" },
    INR: { name: "Indian Rupee", flag: "in" },
    CNY: { name: "Chinese Yuan", flag: "cn" },
    AED: { name: "UAE Dirham", flag: "ae" },
    SAR: { name: "Saudi Riyal", flag: "sa" },
    CHF: { name: "Swiss Franc", flag: "ch" },
    RUB: { name: "Russian Ruble", flag: "ru" },
    BRL: { name: "Brazilian Real", flag: "br" },
    MXN: { name: "Mexican Peso", flag: "mx" },
    KRW: { name: "South Korean Won", flag: "kr" },
    TRY: { name: "Turkish Lira", flag: "tr" },
    ZAR: { name: "South African Rand", flag: "za" },
    SEK: { name: "Swedish Krona", flag: "se" },
    NOK: { name: "Norwegian Krone", flag: "no" },
    DKK: { name: "Danish Krone", flag: "dk" },
    PLN: { name: "Polish Zloty", flag: "pl" },
  };

  const userLocalCurrency = countryCurrencyMap[selectedCountryCode] || "USD";
  const userCurrencyName =
    currencyDetails[userLocalCurrency]?.name || "Local Currency";

  const viewHeaderContent = document.querySelector(
    "#currency-view .view-header-content p",
  );
  if (viewHeaderContent) {
    viewHeaderContent.textContent = `Convert between currencies for ${selectedCity}, ${selectedCountryName}`;
  }

  function initializeCurrencyDropdowns() {
    fromSelect.innerHTML = "";
    toSelect.innerHTML = "";

    const commonCurrencies = ["USD", "EUR", "GBP", userLocalCurrency].filter(
      (v, i, a) => a.indexOf(v) === i,
    );

    commonCurrencies.forEach((code) => {
      if (currencyDetails[code]) {
        const option1 = document.createElement("option");
        option1.value = code;
        option1.textContent = `${code} - ${currencyDetails[code].name}`;
        fromSelect.appendChild(option1);

        const option2 = document.createElement("option");
        option2.value = code;
        option2.textContent = `${code} - ${currencyDetails[code].name}`;
        toSelect.appendChild(option2);
      }
    });

    fromSelect.value = "USD";
    toSelect.value = userLocalCurrency;

    const currencyCodes = Object.keys(currencyDetails);
    for (let i = 0; i < currencyCodes.length; i++) {
      const code = currencyCodes[i];
      if (!commonCurrencies.includes(code)) {
        const option = document.createElement("option");
        option.value = code;
        option.textContent = `${code} - ${currencyDetails[code].name}`;
        fromSelect.appendChild(option);
      }
    }
  }

  async function fetchExchangeRates(baseCurrency = "USD") {
    try {
      const response = await fetch(
        `${BASE_API_URL}/${EXCHANGE_API_KEY}/latest/${baseCurrency}`,
      );

      if (!response.ok) {
        throw new Error(`API request failed: ${response.status}`);
      }

      const data = await response.json();

      if (data.result !== "success") {
        throw new Error(`API returned error: ${data.result}`);
      }

      return data;
    } catch (error) {
      console.error("Error fetching exchange rates:", error);
      return null;
    }
  }

  async function convertCurrency() {
    const amount = parseFloat(amountInput.value) || 100;
    const fromCurrency = fromSelect.value;
    const toCurrency = toSelect.value;

    if (!amount || amount <= 0) {
      showCurrencyError("Please enter a valid amount");
      return;
    }

    if (fromCurrency === toCurrency) {
      showCurrencyResult(amount, fromCurrency, amount, toCurrency, 1);
      return;
    }

    currencyResult.innerHTML = '<div class="loading">Converting...</div>';

    try {
      const ratesData = await fetchExchangeRates(fromCurrency);

      if (!ratesData || !ratesData.conversion_rates) {
        throw new Error("Failed to fetch exchange rates");
      }

      const rate = ratesData.conversion_rates[toCurrency];

      if (!rate) {
        throw new Error(`Exchange rate not available for ${toCurrency}`);
      }

      const convertedAmount = amount * rate;

      showCurrencyResult(
        amount,
        fromCurrency,
        convertedAmount,
        toCurrency,
        rate,
      );

      updatePopularCurrencies(ratesData.conversion_rates);
    } catch (error) {
      console.error("Conversion error:", error);
      showCurrencyError("Failed to convert. Using fallback rates.");

      const fallbackRates = getFallbackRates();
      const rate =
        fallbackRates[`${fromCurrency}_${toCurrency}`] ||
        1 / fallbackRates[`${toCurrency}_${fromCurrency}`] ||
        getEstimatedRate(fromCurrency, toCurrency);

      const convertedAmount = amount * rate;
      showCurrencyResult(
        amount,
        fromCurrency,
        convertedAmount,
        toCurrency,
        rate,
      );
      updatePopularCurrenciesWithFallback(fromCurrency);
    }
  }

  function showCurrencyResult(
    originalAmount,
    fromCurrency,
    convertedAmount,
    toCurrency,
    rate,
  ) {
    const fromFlag =
      currencyDetails[fromCurrency]?.flag || fromCurrency.toLowerCase();
    const toFlag =
      currencyDetails[toCurrency]?.flag || toCurrency.toLowerCase();
    const now = new Date();
    const formattedDate = now.toLocaleDateString("en-US", {
      month: "long",
      day: "numeric",
      year: "numeric",
    });

    currencyResult.innerHTML = `
            <div class="conversion-display">
                <div class="conversion-from">
                    <img src="https://flagcdn.com/w40/${fromFlag}.png" alt="${fromCurrency}" class="currency-flag">
                    <span class="amount">${originalAmount.toFixed(2)}</span>
                    <span class="currency-code">${fromCurrency}</span>
                </div>
                <div class="conversion-equals"><i class="fa-solid fa-equals"></i></div>
                <div class="conversion-to">
                    <img src="https://flagcdn.com/w40/${toFlag}.png" alt="${toCurrency}" class="currency-flag">
                    <span class="amount">${convertedAmount.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                    <span class="currency-code">${toCurrency}</span>
                </div>
            </div>
            <div class="exchange-rate-info">
                <p>1 ${fromCurrency} = ${rate.toFixed(4)} ${toCurrency}</p>
                <small>Last updated: ${formattedDate}</small>
            </div>
        `;
  }

  function showCurrencyError(message) {
    currencyResult.innerHTML = `
            <div class="error">
                <i class="fa-solid fa-exclamation-triangle"></i>
                <p>${message}</p>
            </div>
        `;
  }

  function getFallbackRates() {
    return {
      USD_EUR: 0.92,
      USD_GBP: 0.79,
      USD_EGP: 30.9,
      USD_JPY: 148.5,
      USD_CAD: 1.35,
      USD_AUD: 1.52,
      USD_INR: 83.1,
      USD_CNY: 7.18,
      USD_AED: 3.6725,
      USD_SAR: 3.75,
      USD_CHF: 0.88,
      USD_RUB: 89.5,
      USD_BRL: 4.95,
      USD_MXN: 17.2,
      USD_KRW: 1330.0,
      USD_TRY: 30.25,
      USD_ZAR: 18.9,
      USD_SEK: 10.45,
      USD_NOK: 10.7,
      USD_DKK: 6.88,
      USD_PLN: 4.02,
    };
  }

  function getEstimatedRate(fromCurrency, toCurrency) {
    const fallbackRates = getFallbackRates();

    if (fromCurrency === "USD") {
      return fallbackRates[`USD_${toCurrency}`] || 1;
    }

    if (toCurrency === "USD") {
      return 1 / (fallbackRates[`USD_${fromCurrency}`] || 1);
    }

    const fromToUSD = 1 / (fallbackRates[`USD_${fromCurrency}`] || 1);
    const usdToTo = fallbackRates[`USD_${toCurrency}`] || 1;

    return fromToUSD * usdToTo;
  }

  function updatePopularCurrencies(rates) {
    if (!rates || !popularCurrenciesGrid) return;

    const baseCurrency = fromSelect.value;
    const popularCurrencies = [
      "EUR",
      "GBP",
      "EGP",
      "AED",
      "SAR",
      "JPY",
      "CAD",
      "INR",
    ];

    let html = "";

    popularCurrencies.forEach((code) => {
      if (code === baseCurrency) return;

      const rate = rates[code];
      if (!rate) return;

      const currencyDetail = currencyDetails[code];
      if (!currencyDetail) return;

      const flagCode = currencyDetail.flag || code.toLowerCase();
      const amount = parseFloat(amountInput.value) || 100;
      const convertedAmount = amount * rate;

      html += `
                <div class="popular-currency-card" data-currency="${code}" style="cursor: pointer; min-width: 280px; flex: 1 0 280px; padding: 1.5rem; border-radius: 12px; border: 1px solid #e5e7eb; transition: all 0.3s ease; display: flex; flex-direction: column; gap: 1rem;">
                    <div style="display: flex; align-items: center; gap: 1rem;">
                        <img src="https://flagcdn.com/w40/${flagCode}.png" alt="${code}" class="flag" style="width: 48px; height: 32px; border-radius: 6px; object-fit: cover;">
                        <div class="info" style="flex-grow: 1;">
                            <div class="code" style="font-weight: 700; font-size: 1.25rem; color: #111827;">${code}</div>
                            <div class="name" style="font-size: 0.9rem; color: #6b7280;">${currencyDetail.name}</div>
                        </div>
                    </div>
                    <div class="rate" style="font-size: 1.5rem; font-weight: 700; color: var(--primary-600); text-align: center; margin: 0.5rem 0;">${rate.toFixed(4)}</div>
                    <div class="quick-convert" style="font-size: 0.95rem; color: #4b5563; text-align: center; background: #f9fafb; padding: 0.75rem; border-radius: 8px;">
                        ${amount.toFixed(2)} ${baseCurrency} = ${convertedAmount.toFixed(2)} ${code}
                    </div>
                </div>
            `;
    });

    if (html) {
      popularCurrenciesGrid.innerHTML = html;

      if (!document.getElementById("currency-grid-style")) {
        const style = document.createElement("style");
        style.id = "currency-grid-style";
        style.textContent = `
                    .popular-currencies-grid {
                        display: grid !important;
                        grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)) !important;
                        gap: 1.5rem !important;
                    }
                    
                    .popular-currency-card:hover {
                        transform: translateY(-4px) !important;
                        box-shadow: 0 8px 25px rgba(0, 0, 0, 0.15) !important;
                        border-color: var(--primary-500) !important;
                    }
                `;
        document.head.appendChild(style);
      }

      document.querySelectorAll(".popular-currency-card").forEach((card) => {
        card.addEventListener("click", function () {
          const targetCurrency = this.dataset.currency;
          toSelect.value = targetCurrency;
          convertCurrency();
        });
      });
    }
  }

  function updatePopularCurrenciesWithFallback(baseCurrency) {
    const fallbackRates = getFallbackRates();
    const popularCurrencies = [
      "EUR",
      "GBP",
      "EGP",
      "AED",
      "SAR",
      "JPY",
      "CAD",
      "INR",
    ];

    let html = "";

    popularCurrencies.forEach((code) => {
      if (code === baseCurrency) return;

      let rate;
      if (baseCurrency === "USD") {
        rate = fallbackRates[`USD_${code}`] || getEstimatedRate("USD", code);
      } else if (code === "USD") {
        rate =
          1 /
          (fallbackRates[`USD_${baseCurrency}`] ||
            getEstimatedRate("USD", baseCurrency));
      } else {
        const baseToUSD =
          1 /
          (fallbackRates[`USD_${baseCurrency}`] ||
            getEstimatedRate("USD", baseCurrency));
        const usdToTarget =
          fallbackRates[`USD_${code}`] || getEstimatedRate("USD", code);
        rate = baseToUSD * usdToTarget;
      }

      const currencyDetail = currencyDetails[code];
      if (!currencyDetail) return;

      const flagCode = currencyDetail.flag || code.toLowerCase();
      const amount = parseFloat(amountInput.value) || 100;
      const convertedAmount = amount * rate;

      html += `
                <div class="popular-currency-card" data-currency="${code}" style="cursor: pointer; min-width: 280px; flex: 1 0 280px; padding: 1.5rem; border-radius: 12px; border: 1px solid #e5e7eb; transition: all 0.3s ease; display: flex; flex-direction: column; gap: 1rem;">
                    <div style="display: flex; align-items: center; gap: 1rem;">
                        <img src="https://flagcdn.com/w40/${flagCode}.png" alt="${code}" class="flag" style="width: 48px; height: 32px; border-radius: 6px; object-fit: cover;">
                        <div class="info" style="flex-grow: 1;">
                            <div class="code" style="font-weight: 700; font-size: 1.25rem; color: #111827;">${code}</div>
                            <div class="name" style="font-size: 0.9rem; color: #6b7280;">${currencyDetail.name}</div>
                        </div>
                    </div>
                    <div class="rate" style="font-size: 1.5rem; font-weight: 700; color: var(--primary-600); text-align: center; margin: 0.5rem 0;">${rate.toFixed(4)}</div>
                    <div class="quick-convert" style="font-size: 0.95rem; color: #4b5563; text-align: center; background: #f9fafb; padding: 0.75rem; border-radius: 8px;">
                        ${amount.toFixed(2)} ${baseCurrency} = ${convertedAmount.toFixed(2)} ${code}
                    </div>
                </div>
            `;
    });

    if (html) {
      popularCurrenciesGrid.innerHTML = html;

      if (!document.getElementById("currency-grid-style")) {
        const style = document.createElement("style");
        style.id = "currency-grid-style";
        style.textContent = `
                    .popular-currencies-grid {
                        display: grid !important;
                        grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)) !important;
                        gap: 1.5rem !important;
                    }
                    
                    .popular-currency-card:hover {
                        transform: translateY(-4px) !important;
                        box-shadow: 0 8px 25px rgba(0, 0, 0, 0.15) !important;
                        border-color: var(--primary-500) !important;
                    }
                `;
        document.head.appendChild(style);
      }

      document.querySelectorAll(".popular-currency-card").forEach((card) => {
        card.addEventListener("click", function () {
          const targetCurrency = this.dataset.currency;
          toSelect.value = targetCurrency;
          convertCurrency();
        });
      });
    }
  }

  function swapCurrencies() {
    const fromValue = fromSelect.value;
    const toValue = toSelect.value;

    fromSelect.value = toValue;
    toSelect.value = fromValue;

    convertCurrency();
  }

  function initializeView() {
    initializeCurrencyDropdowns();

    convertBtn.addEventListener("click", convertCurrency);
    swapBtn.addEventListener("click", swapCurrencies);
    amountInput.addEventListener("input", convertCurrency);
    fromSelect.addEventListener("change", convertCurrency);
    toSelect.addEventListener("change", convertCurrency);

    convertCurrency();

    const viewHeader = document.querySelector(
      "#currency-view .view-header-content h2",
    );
    if (viewHeader) {
      viewHeader.innerHTML = `<i class="fa-solid fa-money-bill-transfer"></i> Currency Converter for ${selectedCity}`;
    }
  }

  initializeView();
}

const currencyNavItem = document.querySelector('[data-view="currency"]');
if (currencyNavItem) {
  currencyNavItem.addEventListener("click", function () {
    setTimeout(initializeCurrencyView, 100);
  });
}

if (document.getElementById("currency-view")?.classList.contains("active")) {
  initializeCurrencyView();
}

/////////////////LONGWEEKEND/////////////
document.addEventListener("DOMContentLoaded", () => {
  loadLongWeekends();
});

document.addEventListener("dashboardSelectionChanged", () => {
  loadLongWeekends();
});

async function loadLongWeekends() {
  const lwContent = document.getElementById("lw-content");
  if (!lwContent) return;

  const countryCode = localStorage.getItem("selectedCountryCode") || "EG";
  const year = localStorage.getItem("selectedYear") || new Date().getFullYear();

  lwContent.innerHTML = `<div class="loading">Loading long weekends...</div>`;

  try {
    const res = await fetch(
      `https://date.nager.at/api/v3/LongWeekend/${year}/${countryCode}`,
    );

    if (!res.ok) throw new Error("Failed to fetch data");

    const data = await res.json();

    lwContent.innerHTML = "";

    if (!data || !data.length) {
      lwContent.innerHTML = `<div class="no-events">No long weekends found for ${getCountryName(countryCode)} ${year}.</div>`;
      return;
    }

    for (let i = 0; i < data.length; i++) {
      const lw = data[i];
      const card = document.createElement("div");
      card.className = "lw-card";
      const uniqueId = `lw-${year}-${countryCode}-${i}`;
      card.dataset.id = uniqueId;

      const startDate = new Date(lw.startDate);
      const endDate = new Date(lw.endDate);
      const dayCount =
        Math.ceil((endDate - startDate) / (1000 * 60 * 60 * 24)) + 1;

      const myPlans = JSON.parse(localStorage.getItem("myPlans") || "[]");
      let isSaved = false;
      for (let j = 0; j < myPlans.length; j++) {
        if (myPlans[j].id === uniqueId) {
          isSaved = true;
          break;
        }
      }

      card.innerHTML = `
        <div class="lw-card-header">
          <span class="lw-badge">
            <i class="fa-solid fa-calendar-days"></i> ${dayCount} Days
          </span>
          <button class="holiday-action-btn lw-save" data-id="${uniqueId}">
            <i class="${isSaved ? "fa-solid text-red-500" : "fa-regular"} fa-heart"></i>
          </button>
        </div>

        <h3>${lw.localName || `Long Weekend #${i + 1}`}</h3>

        <div class="lw-dates">
          <i class="fa-regular fa-calendar"></i>
          ${formatDate(lw.startDate)} - ${formatDate(lw.endDate)}
        </div>

        <div class="lw-info-box ${dayCount <= 4 ? "success" : "info"}">
          <i class="fa-solid ${dayCount <= 4 ? "fa-check-circle" : "fa-calendar-check"}"></i>
          ${dayCount <= 4 ? "Perfect short getaway!" : "Extended vacation opportunity!"}
        </div>
        
        ${generateDaysVisual(startDate, endDate)}
      `;

      lwContent.appendChild(card);
    }

    const saveButtons = document.querySelectorAll(".lw-save");
    for (let i = 0; i < saveButtons.length; i++) {
      const btn = saveButtons[i];
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        const id = btn.dataset.id;
        const card = btn.closest(".lw-card");
        const name = card.querySelector("h3").textContent;
        const dateText = card.querySelector(".lw-dates").textContent.trim();

        const lwData = {
          id: id,
          name: name,
          date: dateText,
          type: "longweekend",
        };

        toggleSaveLongWeekend(card, lwData, btn);
      });
    }
  } catch (err) {
    console.error("Error loading long weekends:", err);
    lwContent.innerHTML = `<div class="error">Failed to load long weekends. Showing sample data.</div>`;
    loadSampleLongWeekends();
  }
}

function formatDate(dateStr) {
  const d = new Date(dateStr);
  const monthNames = [
    "Jan",
    "Feb",
    "Mar",
    "Apr",
    "May",
    "Jun",
    "Jul",
    "Aug",
    "Sep",
    "Oct",
    "Nov",
    "Dec",
  ];
  const day = d.getDate();
  const monthIndex = d.getMonth();
  const year = d.getFullYear();
  return `${monthNames[monthIndex]} ${day}, ${year}`;
}

function generateDaysVisual(startDate, endDate) {
  let html = '<div class="lw-days-visual">';
  const currentDate = new Date(startDate);

  while (currentDate <= endDate) {
    const dayOfWeek = currentDate.getDay();
    const isWeekend = dayOfWeek === 5 || dayOfWeek === 6 || dayOfWeek === 0;

    const dayName = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"][
      dayOfWeek
    ];
    const dayNum = currentDate.getDate();

    html += `<div class="lw-day ${isWeekend ? "weekend" : ""}">
      <span class="name">${dayName}</span>
      <span class="num">${dayNum}</span>
    </div>`;

    currentDate.setDate(currentDate.getDate() + 1);
  }

  html += "</div>";
  return html;
}

function toggleSaveLongWeekend(card, lwData, btn) {
  let myPlans = JSON.parse(localStorage.getItem("myPlans") || "[]");

  let index = -1;
  for (let i = 0; i < myPlans.length; i++) {
    if (myPlans[i].id === lwData.id) {
      index = i;
      break;
    }
  }

  if (index === -1) {
    myPlans.push(lwData);
    if (btn) btn.innerHTML = `<i class="fa-solid fa-heart text-red-500"></i>`;
  } else {
    myPlans.splice(index, 1);
    if (btn) btn.innerHTML = `<i class="fa-regular fa-heart"></i>`;
  }

  localStorage.setItem("myPlans", JSON.stringify(myPlans));

  updatePlansCounter();
  if (typeof refreshMyPlans === "function") refreshMyPlans();
  if (typeof updateFilterCounts === "function") updateFilterCounts();
}

function loadSampleLongWeekends() {
  const lwContent = document.getElementById("lw-content");
  if (!lwContent) return;

  const sampleData = [
    {
      id: "sample-lw-1",
      name: "Long Weekend #1",
      startDate: "2026-01-01",
      endDate: "2026-01-04",
      dayCount: 4,
    },
    {
      id: "sample-lw-2",
      name: "Long Weekend #2",
      startDate: "2026-01-07",
      endDate: "2026-01-10",
      dayCount: 4,
    },
    {
      id: "sample-lw-3",
      name: "Long Weekend #3",
      startDate: "2026-01-23",
      endDate: "2026-01-25",
      dayCount: 3,
    },
    {
      id: "sample-lw-4",
      name: "Eid al-Fitr Celebration",
      startDate: "2026-03-28",
      endDate: "2026-04-01",
      dayCount: 5,
    },
  ];

  lwContent.innerHTML = "";
  const myPlans = JSON.parse(localStorage.getItem("myPlans") || "[]");

  for (let i = 0; i < sampleData.length; i++) {
    const lw = sampleData[i];
    const uniqueId = lw.id;
    let isSaved = false;
    for (let j = 0; j < myPlans.length; j++) {
      if (myPlans[j].id === uniqueId) {
        isSaved = true;
        break;
      }
    }
    const startDate = new Date(lw.startDate);
    const endDate = new Date(lw.endDate);

    const card = document.createElement("div");
    card.className = "lw-card";
    card.dataset.id = uniqueId;

    card.innerHTML = `
      <div class="lw-card-header">
        <span class="lw-badge">
          <i class="fa-solid fa-calendar-days"></i> ${lw.dayCount} Days
        </span>
        <button class="holiday-action-btn lw-save" data-id="${uniqueId}">
          <i class="${isSaved ? "fa-solid text-red-500" : "fa-regular"} fa-heart"></i>
        </button>
      </div>

      <h3>${lw.name}</h3>

      <div class="lw-dates">
        <i class="fa-regular fa-calendar"></i>
        ${formatDate(lw.startDate)} - ${formatDate(lw.endDate)}
      </div>

      <div class="lw-info-box ${lw.dayCount <= 4 ? "success" : "info"}">
        <i class="fa-solid ${lw.dayCount <= 4 ? "fa-check-circle" : "fa-calendar-check"}"></i>
        ${lw.dayCount <= 4 ? "Perfect short getaway!" : "Extended vacation opportunity!"}
      </div>

      ${generateDaysVisual(startDate, endDate)}
    `;

    lwContent.appendChild(card);
  }

  const saveButtons = document.querySelectorAll(".lw-save");
  for (let i = 0; i < saveButtons.length; i++) {
    const btn = saveButtons[i];
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      const id = btn.dataset.id;
      const card = btn.closest(".lw-card");
      const name = card.querySelector("h3").textContent;
      const dateText = card.querySelector(".lw-dates").textContent.trim();

      const lwData = { id, name, date: dateText, type: "longweekend" };
      toggleSaveLongWeekend(card, lwData, btn);
    });
  }
}

function getCountryName(countryCode) {
  const countries = {
    EG: "Egypt",
    GB: "United Kingdom",
    US: "United States",
    FR: "France",
    DE: "Germany",
    IT: "Italy",
    ES: "Spain",
    AE: "UAE",
    SA: "Saudi Arabia",
  };
  return countries[countryCode] || countryCode;
}

//CLEAR ALL WITH SWEETALERT
document.getElementById("clear-all-plans-btn").addEventListener("click", function () {
    const myPlans = JSON.parse(localStorage.getItem("myPlans") || "[]");
    
    if (myPlans.length === 0) {
        Swal.fire({
            title: "Empty",
            text: "There are no plans to clear.",
            icon: "info",
            confirmButtonText: "OK"
        });
        return;
    }
    
    Swal.fire({
        title: `Clear ${myPlans.length} Plans?`,
        text: "This will permanently delete all your saved plans.",
        icon: "warning",
        showCancelButton: true,
        confirmButtonText: "Yes, Clear All",
        cancelButtonText: "Cancel"
    }).then((result) => {
        if (result.isConfirmed) {
            localStorage.setItem("myPlans", JSON.stringify([]));
            refreshMyPlans();
            refreshEventCardHearts();
            refreshHolidayCardHearts();
            refreshLongWeekendCardHearts();
            updatePlansCounter();
            Swal.fire("Cleared!", "All plans have been removed.", "success");
        }
    });
});

document
    .getElementById("start-exploring-btn")
    .addEventListener("click", function () {
      Swal.fire({
        title: "Explore Dashboard",
        text: "You will be taken to the main dashboard to select a country and explore events.",
        icon: "info",
        showCancelButton: true,
        confirmButtonText: "Go to Dashboard",
        cancelButtonText: "Cancel",
        confirmButtonColor: "#3b82f6",
        cancelButtonColor: "#6b7280",
        reverseButtons: true,
        background: "#1f2937",
        color: "#f9fafb",
      }).then((result) => {
        if (result.isConfirmed) {
          const dashboardView = document.getElementById("dashboard-view");

          if (dashboardView) {
            document.querySelectorAll(".view").forEach((view) => {
              view.classList.remove("active");
            });
            dashboardView.classList.add("active");

            dashboardView.scrollIntoView({
              behavior: "smooth",
              block: "start",
            });

            setTimeout(() => {
              const countrySelect = document.getElementById("global-country");
              if (countrySelect) {
                countrySelect.focus();
              }
            }, 500);
          }
        }
      });
    });


////////////////////////////// ALTERNATIVE SIMPLE FIX //////////////////////////////

function fixExistingMapLinks() {
  window.updateGoogleMapsLink = function() {
    const countryName = localStorage.getItem("selectedCountryName") || "Egypt";
    const cityName = localStorage.getItem("selectedCity") || "Cairo";
    
    const query = encodeURIComponent(
      cityName !== "Select City" && cityName !== "City" 
        ? `${cityName}, ${countryName}` 
        : countryName
    );
    
    const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${query}`;
    
    const mapLinks = document.querySelectorAll(".btn-map-link");
    
    for (let i = 0; i < mapLinks.length; i++) {
      const link = mapLinks[i];
      link.href = mapsUrl;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      
      link.onclick = null;
      link.addEventListener("click", function(e) {
        console.log("Opening:", mapsUrl);
      });
    }
    
    console.log("Fixed! URL:", mapsUrl);
    return mapsUrl;
  };
  
  const exploreBtn = document.getElementById("global-search-btn");
  if (exploreBtn) {
    const originalClick = exploreBtn.onclick;
    exploreBtn.onclick = function(e) {
      if (originalClick) originalClick.call(this, e);
      setTimeout(window.updateGoogleMapsLink, 300);
    };
  }
  
  console.log("Map links fixed!");
}

fixExistingMapLinks();