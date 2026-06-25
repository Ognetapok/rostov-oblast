(function (global) {
  function local(file, alt) {
    const path = "images/gallery/" + file;
    return { src: path, full: path, alt: alt };
  }

  global.GALLERY_PLACES = [
    {
      id: "rostov",
      title: "Ростов-на-Дону",
      tag: "Город · Дон",
      cover: "images/hero-rostov.png",
      fact:
        "Ростов-на-Дону — крупнейший город юга России и «ворота на Кавказ»: здесь пересекаются федеральные трассы, железная дорога и речной порт на Дону.",
      photos: [
        { src: "images/hero-rostov.png", full: "images/hero-rostov.png", alt: "Мосты через Дон и центр Ростова-на-Дону" },
        local("rostov-1.jpg", "Большая Садовая вечером, Ростов-на-Дону"),
        local("rostov-2.jpg", "Кафедральный собор Рождества Пресвятой Богородицы, Ростов-на-Дону"),
        local("rostov-3.jpg", "Панорама центра Ростова-на-Дону"),
      ],
    },
    {
      id: "taganrog",
      title: "Таганрог",
      tag: "Море · Чехов",
      cover: "images/gallery/taganrog-1.jpg",
      fact:
        "Таганрог — один из старейших городов России на берегу Азовского моря и родина Антона Чехова; здесь сохранилась застройка XIX века и музеи писателя.",
      photos: [
        local("taganrog-1.jpg", "Пушкинская набережная и Таганрогский залив"),
        local("taganrog-4.jpg", "Дом-музей «Рождение А. П. Чехова», Таганрог"),
        local("taganrog-3.jpg", "Исторический собор, Таганрог"),
        local("taganrog-2.jpg", "Памятник Антону Чехову, Таганрог"),
      ],
    },
    {
      id: "azov",
      title: "Азов",
      tag: "Крепость · история",
      cover: "images/gallery/azov-1.jpg",
      fact:
        "Азовская крепость — один из древнейших форпостов на Дону; город неоднократно осаждали турки и русские войска, а ныне здесь действует военно-исторический музей.",
      photos: [
        local("azov-1.jpg", "Азовская крепость, общий вид"),
        local("azov-2.jpg", "Крепостная стена, Азов"),
        local("azov-3.jpg", "Алексеевские ворота, Азовская крепость"),
        local("azov-4.jpg", "Орудие на стене Азовской крепости"),
      ],
    },
    {
      id: "starocherkassk",
      title: "Старочеркасская",
      tag: "Казачество · собор",
      cover: "images/gallery/staro-1.jpg",
      fact:
        "Старочеркасская была столицей Донского казачьего войска до переноса центра в Новочеркасск; Войсковой Воскресенский собор — символ казачьей истории.",
      photos: [
        local("staro-1.jpg", "Войсковой Воскресенский собор, Старочеркасская"),
        local("staro-2.jpg", "Казачья изба в музее-заповеднике, Старочеркасская"),
        local("staro-3.jpg", "Атаманское кладбище, Старочеркасская"),
        local("staro-4.jpg", "Улицы и храмы Старочеркасской"),
      ],
    },
    {
      id: "novocherkassk",
      title: "Новочеркасск",
      tag: "Храм · столица казаков",
      cover: "images/gallery/novo-1.jpg",
      fact:
        "Вознесенский войсковой всеказачий патриарший собор в Новочеркасске — один из крупнейших храмов России; его высота превышает 70 метров.",
      photos: [
        local("novo-1.jpg", "Вознесенский войсковой всеказачий патриарший собор, Новочеркасск"),
        local("novo-2.jpg", "Вознесенский собор, фасад — Новочеркасск"),
        local("novo-3.jpg", "Атаманский дворец, Новочеркасск"),
        local("novo-4.jpg", "Купола Вознесенского собора, Новочеркасск"),
      ],
    },
    {
      id: "veshenskaya",
      title: "Вёшинская",
      tag: "Шолохов · Дон",
      cover: "images/gallery/vesh-1.jpg",
      fact:
        "Станица Вёшинская — родина Михаила Шолохова; здесь находится музей-заповедник писателя и живописные пейзажи, вдохновившие «Тихий Дон».",
      photos: [
        local("vesh-1.jpg", "Дом-музей М. А. Шолохова, станица Вёшинская"),
        local("vesh-2.jpg", "Троицкая церковь, станица Вёшинская"),
        local("vesh-4.jpg", "Дон у станицы Вёшинской"),
      ],
    },
  ];

  // Ключ для интерактивной карты маршрута: https://developer.tech.yandex.ru/ → JavaScript API
  global.YANDEX_MAPS_API_KEY = "";

  global.ROUTE_STOPS = [
    {
      id: "rostov",
      name: "Ростов-на-Дону",
      short: "Ростов",
      days: 1,
      note: "Базовый город, набережная и музеи",
      lat: 47.2221,
      lng: 39.7203,
      region: "центр",
    },
    {
      id: "taganrog",
      name: "Таганрог",
      short: "Таганрог",
      days: 1,
      note: "Море и чеховские места",
      lat: 47.2362,
      lng: 38.8969,
      region: "запад",
    },
    {
      id: "azov",
      name: "Азов",
      short: "Азов",
      days: 0.5,
      note: "Крепость и археология",
      lat: 47.1121,
      lng: 39.4233,
      region: "запад",
    },
    {
      id: "starocherkassk",
      name: "Старочеркасская",
      short: "Старочеркасская",
      days: 0.5,
      note: "Казачья история",
      lat: 47.2406,
      lng: 40.0422,
      region: "восток",
    },
    {
      id: "novocherkassk",
      name: "Новочеркасск",
      short: "Новочеркасск",
      days: 0.5,
      note: "Главный казачий собор",
      lat: 47.4119,
      lng: 40.1036,
      region: "восток",
    },
    {
      id: "veshenskaya",
      name: "Вёшинская",
      short: "Вёшинская",
      days: 1,
      note: "Шолохов и природа Дона",
      lat: 49.6553,
      lng: 41.7244,
      region: "север",
    },
  ];

  global.ROUTE_PRESETS = [
    {
      id: "azov-ring",
      title: "Приазовское кольцо",
      hint: "Ростов → Азов → Таганрог",
      stops: ["rostov", "azov", "taganrog"],
    },
    {
      id: "cossack",
      title: "Казачий Дон",
      hint: "Ростов → Старочеркасская → Новочеркасск",
      stops: ["rostov", "starocherkassk", "novocherkassk"],
    },
    {
      id: "literary",
      title: "Литературный след",
      hint: "Ростов → Таганрог → Вёшинская",
      stops: ["rostov", "taganrog", "veshenskaya"],
    },
    {
      id: "full",
      title: "Большой круг",
      hint: "Все 6 направлений",
      stops: ["rostov", "azov", "taganrog", "starocherkassk", "novocherkassk", "veshenskaya"],
    },
  ];
})(window);
