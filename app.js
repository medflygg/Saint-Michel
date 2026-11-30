'use strict';

const shots = [
  { file: 'scene-day', text: 'День: фонтан и фасады площади с уровня улицы', alt: 'Дневной кадр площади Сен-Мишель с фонтаном и фасадами' },
  { file: 'scene-night', text: 'Ночь: тот же ракурс площади с фонарями и отражениями', alt: 'Ночной кадр площади Сен-Мишель с фонтаном и фасадами' },
  { file: 'facade', text: 'Угловой фасад ресторана и метро у площади', alt: 'Угловой парижский фасад с рестораном, велопарковкой и входом в метро' },
  { file: 'interior', text: 'Интерьер с видом на фонтан Сен-Мишель', alt: 'Гостиная с видом из окна на фонтан Сен-Мишель' },
];
const gallery = document.querySelector('[data-gallery]');
const galleryImage = document.querySelector('#gallery-image');
const galleryCaption = document.querySelector('#gallery-caption');
const galleryButtons = [...gallery.querySelectorAll('[data-shot]')];

gallery.addEventListener('click', (event) => {
  const button = event.target.closest('[data-shot]');
  if (!button) return;
  const shot = shots[Number(button.dataset.shot)];
  galleryImage.src = 'assets/' + shot.file + '.webp';
  galleryImage.alt = shot.alt;
  galleryImage.dataset.shot = shot.file;
  galleryCaption.textContent = shot.text;
  for (const item of galleryButtons) item.setAttribute('aria-pressed', String(item === button));
});

const footprint = document.querySelector('#footprint');
const moduleImage = document.querySelector('#module-image');
const stageCaption = document.querySelector('#stage-caption');
const stageDetail = document.querySelector('#stage-detail');
const stageButtons = [...document.querySelectorAll('[data-stage]')];
const information = {
  source: {
    caption: 'Вид сверху · IGN BD TOPO · Север вверху',
    detail: 'Исходная высота до карниза — 19,1 м. Идентификатор здания связывает адреса и геометрию при обновлении данных.',
  },
  modules: {
    caption: 'Модульная сборка · слева исходная GIS-геометрия, справа модульное здание',
    detail: 'В пилоте контур задаёт длину и направление фасадных участков. Первый этаж, повторяющиеся секции и кровля собираются из существующих модулей.',
    file: 'generator-compare',
    alt: 'Сравнение исходной GIS-геометрии и модульного здания в генераторе',
  },
  editor: {
    caption: 'Карточка в редакторе · выбранное здание и атрибуты GIS',
    detail: 'В редакторе видны привязанные адреса, контур, размеры, высота и данные источника.',
    file: 'gis-card',
    alt: 'Карточка здания в редакторе Building Generator с атрибутами GIS',
  },
};

for (const button of stageButtons) {
  button.addEventListener('click', () => {
    const stage = information[button.dataset.stage];
    for (const item of stageButtons) item.setAttribute('aria-pressed', String(item === button));
    footprint.hidden = Boolean(stage.file);
    moduleImage.hidden = !stage.file;
    if (stage.file) {
      moduleImage.src = 'assets/' + stage.file + '.webp';
      moduleImage.alt = stage.alt;
    }
    stageCaption.textContent = stage.caption;
    stageDetail.textContent = stage.detail;
  });
}

function drawFootprint(canvas, geometry) {
  const context = canvas.getContext('2d');
  const {width, height} = canvas;
  const points = geometry.flat(2);
  const minX = Math.min(...points.map(([x]) => x));
  const minY = Math.min(...points.map(([, y]) => y));
  const maxX = Math.max(...points.map(([x]) => x));
  const maxY = Math.max(...points.map(([, y]) => y));
  const metresToPixels = Math.min((width - 200) / (maxX - minX), (height - 165) / (maxY - minY));
  const project = ([x, y]) => [
    width / 2 + (x - (minX + maxX) / 2) * metresToPixels,
    height / 2 - (y - (minY + maxY) / 2) * metresToPixels,
  ];

  context.fillStyle = '#202820';
  context.fillRect(0, 0, width, height);
  context.strokeStyle = '#343f34';
  context.lineWidth = 1;
  const gridSize = 5 * metresToPixels;
  context.beginPath();
  for (let x = (width / 2) % gridSize; x < width; x += gridSize) {
    context.moveTo(x, 0);
    context.lineTo(x, height);
  }
  for (let y = (height / 2) % gridSize; y < height; y += gridSize) {
    context.moveTo(0, y);
    context.lineTo(width, y);
  }
  context.stroke();

  context.beginPath();
  for (const polygon of geometry) {
    for (const ring of polygon) {
      context.moveTo(...project(ring[0]));
      for (const point of ring.slice(1)) context.lineTo(...project(point));
      context.closePath();
    }
  }
  context.fillStyle = '#59624b';
  context.fill('evenodd');
  context.strokeStyle = '#efad80';
  context.lineWidth = 3;
  context.stroke();

  context.fillStyle = '#dfe4d4';
  context.strokeStyle = '#dfe4d4';
  context.font = '23px system-ui';
  context.fillText('N', width - 58, 43);
  context.fillText('10 м', 35, height - 40);
  context.lineWidth = 2;
  context.beginPath();
  context.moveTo(width - 50, 83);
  context.lineTo(width - 50, 55);
  context.moveTo(width - 56, 63);
  context.lineTo(width - 50, 55);
  context.lineTo(width - 44, 63);
  context.moveTo(35, height - 26);
  context.lineTo(35 + metresToPixels * 10, height - 26);
  context.stroke();
}

drawFootprint(footprint, saintMichelFootprint);

const weatherShowcase = document.querySelector('[data-weather-showcase]');
const weatherVideo = weatherShowcase.querySelector('video');
const weatherPlaceholder = weatherShowcase.querySelector('.weather-placeholder');
const weatherLabel = weatherShowcase.querySelector('[data-weather-label]');
const weatherNames = {
  sunny: 'Ясно',
  cloudy: 'Облачно',
  rain: 'Дождь',
  snow: 'Снег',
};
const weatherVideos = {
  day: {
    sunny: 'assets/videos/day-clear.mp4',
    cloudy: 'assets/videos/day-cloudy.mp4',
    rain: 'assets/videos/day-rain.mp4',
    snow: 'assets/videos/day-snow.mp4',
  },
  night: {
    sunny: 'assets/videos/night-clear.mp4',
    cloudy: '',
    rain: 'assets/videos/night-rain.mp4',
    snow: 'assets/videos/night-snow.mp4',
  },
};
let selectedTime = 'day';
let selectedWeather = 'sunny';

function syncWeatherAvailability() {
  for (const button of weatherShowcase.querySelectorAll('[data-weather]')) {
    const available = Boolean(weatherVideos[selectedTime][button.dataset.weather]);
    button.disabled = !available;
    button.hidden = !available;
    if (!available && button.getAttribute('aria-pressed') === 'true') {
      const fallback = weatherShowcase.querySelector('[data-weather="sunny"]');
      selectedWeather = 'sunny';
      for (const item of weatherShowcase.querySelectorAll('[data-weather]')) {
        item.setAttribute('aria-pressed', String(item === fallback));
      }
    }
  }
}

function updateWeatherVideo() {
  syncWeatherAvailability();
  const source = weatherVideos[selectedTime][selectedWeather];
  weatherLabel.textContent = (selectedTime === 'day' ? 'День' : 'Ночь') + ' · ' + weatherNames[selectedWeather];
  weatherVideo.pause();
  weatherVideo.hidden = !source;
  weatherPlaceholder.hidden = Boolean(source);
  if (source) {
    weatherVideo.src = source;
  } else {
    weatherVideo.removeAttribute('src');
  }
  weatherVideo.load();
}

weatherShowcase.addEventListener('click', (event) => {
  const button = event.target.closest('button[data-time], button[data-weather]');
  if (!button || button.disabled) return;
  const attribute = button.hasAttribute('data-time') ? 'time' : 'weather';
  if (attribute === 'time') selectedTime = button.dataset.time;
  else selectedWeather = button.dataset.weather;
  for (const item of weatherShowcase.querySelectorAll('[data-' + attribute + ']')) {
    item.setAttribute('aria-pressed', String(item === button));
  }
  updateWeatherVideo();
});

updateWeatherVideo();


const photoSets = document.querySelectorAll('[data-photo-set]');
for (const set of photoSets) {
  const frame = set.querySelector('img');
  const caption = set.querySelector('[aria-live]');
  const buttons = set.querySelectorAll('[data-image]');
  for (const button of buttons) {
    button.addEventListener('click', () => {
      frame.src = 'assets/' + button.dataset.image + '.webp';
      frame.alt = button.dataset.alt;
      caption.textContent = button.dataset.caption;
      for (const item of buttons) item.setAttribute('aria-pressed', String(item === button));
    });
  }
}

for (const comparison of document.querySelectorAll('[data-compare]')) {
  const media = comparison.querySelector('.comparison-media');
  const slider = comparison.querySelector('input[type="range"]');
  slider.addEventListener('input', () => {
    media.style.setProperty('--split', slider.value + '%');
    slider.setAttribute('aria-valuetext', slider.value + '% изображения слева');
  });
}
