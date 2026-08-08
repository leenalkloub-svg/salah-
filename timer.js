// timer.js - fetch and display prayer times for a given city
const DEFAULT_COUNTRY = 'Jordan';

function setDateDisplay() {
  const now = new Date();
  const dateEl = document.getElementById('dateDisplay');
  if (!dateEl) return;
  const weekdayAr = now.toLocaleDateString('ar-EG', { weekday: 'long' });
  const dateLatin = now.toLocaleDateString('en-GB', { day: 'numeric', month: 'numeric', year: 'numeric' });
  dateEl.textContent = `${weekdayAr} ${dateLatin}`;
}

async function fetchTimings(city) {
  if (!city) {
    console.warn('No city provided to fetchTimings');
    return;
  }

  const now = new Date();
  const month = now.getMonth() + 1;
  const year = now.getFullYear();
  const dayIndex = now.getDate() - 1;

  const params = {
    city,
    country: DEFAULT_COUNTRY,
    method: 2,
    month,
    year
  };

  try {
    const response = await axios.get('https://api.aladhan.com/v1/calendarByCity', { params });
    if (!response || !response.data) {
      console.error('Empty response', response);
      return;
    }

    const monthData = response.data.data;
    if (!Array.isArray(monthData) || monthData.length === 0) {
      console.error('No calendar data', response.data);
      return;
    }

    const todayEntry = monthData[dayIndex] || monthData[0];
    if (!todayEntry || !todayEntry.timings) {
      console.error('No timings for today', todayEntry);
      return;
    }

    const timings = todayEntry.timings;

    const map = {
      Fajr: 'fajertim',
      Sunrise: 'sanrais',
      Dhuhr: 'dhor',
      Asr: 'aser',
      Maghrib: 'makreb',
      Isha: 'ishah'
    };

    Object.entries(map).forEach(([key, id]) => {
      const el = document.getElementById(id);
      if (el) el.textContent = timings[key] || '';
    });

    console.log('Today timings for', city, timings);
  } catch (err) {
    console.error('Failed to fetch timings', err);
  }
}

// Wire UI: set date, initial fetch, and button handlers
setDateDisplay();
// initial default show
fetchTimings('Amman');

const searchBtn = document.getElementById('but');
const searchInput = document.getElementById('inp');
const cityNameEl = document.getElementById('cityName');

if (searchBtn && searchInput) {
  searchBtn.addEventListener('click', () => {
    const city = searchInput.value.trim();
    if (!city) return alert('الرجاء إدخال اسم المدينة');
    if (cityNameEl) cityNameEl.textContent = city;
    fetchTimings(city);
  });

  // allow Enter to trigger search
  searchInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') searchBtn.click();
  });
}

 