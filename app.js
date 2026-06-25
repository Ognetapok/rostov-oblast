(function () {
  const tabButtons = document.querySelectorAll("[data-tab]");
  const panels = document.querySelectorAll(".tab-panel");

  function activateTab(id) {
    tabButtons.forEach((btn) => {
      const sel = btn.getAttribute("data-tab") === id;
      btn.setAttribute("aria-selected", String(sel));
    });
    panels.forEach((panel) => {
      panel.classList.toggle("is-active", panel.id === "panel-" + id);
    });
    try {
      history.replaceState(null, "", "#" + id);
    } catch (_) {}

    if (id === "gallery") {
      requestAnimationFrame(() => {
        document.querySelectorAll("#gallery-cards img").forEach((img) => {
          if (typeof img.decode === "function") img.decode().catch(() => {});
        });
      });
    }

    if (id === "contacts") {
      syncOrderRouteSelect();
    }

    if (id === "journey") {
      requestAnimationFrame(() => {
        if (typeof window.__refreshRouteMap === "function") window.__refreshRouteMap();
      });
    }
  }

  tabButtons.forEach((btn) => {
    btn.addEventListener("click", () => activateTab(btn.getAttribute("data-tab")));
  });

  function syncFromHash() {
    const h = location.hash.replace("#", "");
    if (h && document.getElementById("panel-" + h)) activateTab(h);
    else activateTab("home");
  }
  syncFromHash();
  window.addEventListener("hashchange", syncFromHash);

  const toast = document.getElementById("toast");
  function showToast(text) {
    if (!toast) return;
    toast.textContent = text;
    toast.classList.add("is-visible");
    clearTimeout(showToast._t);
    showToast._t = setTimeout(() => toast.classList.remove("is-visible"), 4200);
  }

  const form = document.getElementById("order-form");
  if (form) {
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      showToast("Это учебный макет: форма не отправляет данные на сервер.");
    });
  }

  const lightbox = document.getElementById("lightbox");
  const lightboxImg = lightbox ? lightbox.querySelector("img") : null;
  const lightboxCaption = document.getElementById("lightbox-caption");
  const lightboxClose = document.getElementById("lightbox-close");
  const lightboxPrev = document.getElementById("lightbox-prev");
  const lightboxNext = document.getElementById("lightbox-next");
  let lightboxGen = 0;
  let lightboxPhotos = [];
  let lightboxIndex = 0;

  function openLightbox(photos, index) {
    if (!lightbox || !lightboxImg || !photos.length) return;
    lightboxPhotos = photos;
    lightboxIndex = index;
    showLightboxSlide();
    lightbox.classList.add("is-open");
  }

  function showLightboxSlide() {
    const photo = lightboxPhotos[lightboxIndex];
    if (!photo) return;
    const gen = ++lightboxGen;
    lightboxImg.alt = photo.alt || "";
    if (lightboxCaption) lightboxCaption.textContent = photo.alt || "";
    lightboxImg.src = photo.src || photo.full;
    if (photo.full && photo.full !== lightboxImg.src) {
      const loader = new Image();
      loader.onload = () => {
        if (gen !== lightboxGen) return;
        lightboxImg.src = photo.full;
      };
      loader.src = photo.full;
    }
    if (lightboxPrev) lightboxPrev.disabled = lightboxPhotos.length <= 1;
    if (lightboxNext) lightboxNext.disabled = lightboxPhotos.length <= 1;
  }

  function closeLightbox() {
    if (!lightbox) return;
    lightboxGen += 1;
    lightbox.classList.remove("is-open");
    lightboxPhotos = [];
    if (lightboxImg) lightboxImg.removeAttribute("src");
    if (lightboxCaption) lightboxCaption.textContent = "";
  }

  function stepLightbox(delta) {
    if (lightboxPhotos.length <= 1) return;
    lightboxIndex = (lightboxIndex + delta + lightboxPhotos.length) % lightboxPhotos.length;
    showLightboxSlide();
  }

  if (lightboxClose) lightboxClose.addEventListener("click", closeLightbox);
  if (lightboxPrev) lightboxPrev.addEventListener("click", (e) => { e.stopPropagation(); stepLightbox(-1); });
  if (lightboxNext) lightboxNext.addEventListener("click", (e) => { e.stopPropagation(); stepLightbox(1); });
  if (lightbox) {
    lightbox.addEventListener("click", (e) => {
      if (e.target === lightbox) closeLightbox();
    });
    document.addEventListener("keydown", (e) => {
      if (!lightbox.classList.contains("is-open")) return;
      if (e.key === "Escape") closeLightbox();
      if (e.key === "ArrowLeft") stepLightbox(-1);
      if (e.key === "ArrowRight") stepLightbox(1);
    });
  }

  const galleryCards = document.getElementById("gallery-cards");
  const placeModal = document.getElementById("place-modal");
  const placeModalClose = document.getElementById("place-modal-close");
  const placeModalTitle = document.getElementById("place-modal-title");
  const placeModalTag = document.getElementById("place-modal-tag");
  const placeCollage = document.getElementById("place-collage");
  const placeFact = document.getElementById("place-fact");
  const places = window.GALLERY_PLACES || [];

  function imgFallback(place) {
    return place && place.cover ? place.cover : "images/hero-rostov.png";
  }

  function openPlaceModal(placeId) {
    const place = places.find((p) => p.id === placeId);
    if (!place || !placeModal) return;
    const fallback = imgFallback(place);

    if (placeModalTitle) placeModalTitle.textContent = place.title;
    if (placeModalTag) placeModalTag.textContent = place.tag;
    if (placeFact) placeFact.textContent = place.fact;

    if (placeCollage) {
      placeCollage.innerHTML = place.photos
        .map(
          (photo, i) =>
            '<button type="button" class="place-collage__item" data-photo-index="' +
            i +
            '" aria-label="Увеличить: ' +
            (photo.alt || "") +
            '"><img src="' +
            photo.src +
            '" alt="' +
            (photo.alt || "") +
            '" loading="lazy" decoding="async" onerror="this.onerror=null;this.src=\'' +
            fallback +
            '\';" /></button>'
        )
        .join("");

      placeCollage.querySelectorAll("[data-photo-index]").forEach((btn) => {
        btn.addEventListener("click", () => {
          openLightbox(place.photos, Number(btn.getAttribute("data-photo-index")));
        });
      });
    }

    placeModal.hidden = false;
    placeModal.classList.add("is-open");
    document.body.classList.add("modal-open");
  }

  function closePlaceModal() {
    if (!placeModal) return;
    placeModal.classList.remove("is-open");
    placeModal.hidden = true;
    document.body.classList.remove("modal-open");
  }

  if (galleryCards && places.length) {
    galleryCards.innerHTML = places
      .map(
        (place) =>
          '<button type="button" class="gallery-card" data-place="' +
          place.id +
          '"><span class="gallery-card__img-wrap"><img src="' +
          place.cover +
          '" alt="' +
          place.title +
          '" loading="eager" decoding="async" onerror="this.onerror=null;this.src=\'' +
          imgFallback(place) +
          '\';" /></span><span class="gallery-card__body"><span class="gallery-card__tag">' +
          place.tag +
          '</span><span class="gallery-card__title">' +
          place.title +
          '</span><span class="gallery-card__cta">Открыть коллаж · ' +
          place.photos.length +
          " фото</span></span></button>"
      )
      .join("");

    galleryCards.querySelectorAll("[data-place]").forEach((btn) => {
      btn.addEventListener("click", () => openPlaceModal(btn.getAttribute("data-place")));
    });
  }

  if (placeModalClose) placeModalClose.addEventListener("click", closePlaceModal);
  document.querySelectorAll("[data-close-place]").forEach((el) => {
    el.addEventListener("click", closePlaceModal);
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && placeModal && placeModal.classList.contains("is-open")) closePlaceModal();
  });

  const routeList = document.getElementById("route-list");
  const routeDays = document.getElementById("route-days");
  const routeText = document.getElementById("route-text");
  const routeBadge = document.getElementById("route-badge");
  const routeSave = document.getElementById("route-save");
  const routeReset = document.getElementById("route-reset");
  const routeGallery = document.getElementById("route-gallery");
  const routeOrder = document.getElementById("route-order");
  const routeMap = document.getElementById("route-map");
  const routeMapCaption = document.getElementById("route-map-caption");
  const routePathList = document.getElementById("route-path-list");
  const routeTimeline = document.getElementById("route-timeline");
  const routePresets = document.getElementById("route-presets");
  const orderRouteSelect = document.getElementById("order-route");
  const orderRouteCustom = document.getElementById("order-route-custom");
  const orderRoutePreview = document.getElementById("order-route-preview");
  const orderRoutePreviewText = document.getElementById("order-route-preview-text");
  const stops = window.ROUTE_STOPS || [];
  const presets = window.ROUTE_PRESETS || [];
  const ROUTE_KEY = "rostovRoute";
  const YANDEX_MAPS_API_KEY = window.YANDEX_MAPS_API_KEY || "";
  let routeState = stops.map((s) => ({ ...s, active: false }));
  let routeYmap = null;
  let routePlacemarks = {};
  let routePolyline = null;
  let routeMapLoading = false;
  let pendingRouteActive = null;

  function isJourneyTabActive() {
    const panel = document.getElementById("panel-journey");
    return panel && panel.classList.contains("is-active");
  }

  function stopCoords(stop) {
    return [stop.lat, stop.lng];
  }

  function loadYmapsApi() {
    if (window.ymaps) return Promise.resolve(window.ymaps);
    if (loadYmapsApi._promise) return loadYmapsApi._promise;

    loadYmapsApi._promise = new Promise((resolve, reject) => {
      const script = document.createElement("script");
      let src = "https://api-maps.yandex.ru/2.1/?lang=ru_RU";
      if (YANDEX_MAPS_API_KEY) src += "&apikey=" + encodeURIComponent(YANDEX_MAPS_API_KEY);
      script.src = src;
      script.async = true;
      script.onload = () => {
        if (window.ymaps) window.ymaps.ready(() => resolve(window.ymaps));
        else reject(new Error("ymaps-missing"));
      };
      script.onerror = () => reject(new Error("load-failed"));
      document.head.appendChild(script);
    });

    return loadYmapsApi._promise;
  }

  function showRouteMapMessage(html) {
    if (!routeMap) return;
    routeMap.innerHTML = '<p class="route-map__fallback">' + html + "</p>";
  }

  function ensureRouteMapShell() {
    if (!routeMap) return false;
    if (routeMap.querySelector("#route-yandex-map")) return true;
    routeMap.innerHTML =
      '<div class="route-map__viewport">' +
      '<div id="route-yandex-map" class="route-map__ymap"></div>' +
      '<p class="route-map__hint">Клик по метке — выбор города · колёсико и кнопки — масштаб</p>' +
      "</div>";
    return true;
  }

  function applyRouteMapState(active) {
    if (!routeYmap || !window.ymaps) return;

    const activeOrder = new Map(active.map((s, i) => [s.id, i + 1]));

    stops.forEach((stop) => {
      const placemark = routePlacemarks[stop.id];
      if (!placemark) return;
      const order = activeOrder.get(stop.id);
      if (order) {
        placemark.options.set({
          preset: "islands#redCircleIcon",
          iconColor: "#e35234",
        });
        placemark.properties.set("iconContent", String(order));
      } else {
        placemark.options.set({
          preset: "islands#grayCircleDotIcon",
          iconColor: "#8a9099",
        });
        placemark.properties.set("iconContent", "");
      }
    });

    if (routePolyline) {
      routeYmap.geoObjects.remove(routePolyline);
      routePolyline = null;
    }

    if (active.length > 1) {
      routePolyline = new ymaps.Polyline(
        active.map(stopCoords),
        {},
        {
          strokeColor: "#f04a2a",
          strokeWidth: 4,
          strokeOpacity: 0.9,
          strokeStyle: "shortdash",
        }
      );
      routeYmap.geoObjects.add(routePolyline);
    }

    if (active.length === 1) {
      routeYmap.setCenter(stopCoords(active[0]), 9, { duration: 200 });
    } else if (active.length > 1) {
      routeYmap.setBounds(ymaps.util.bounds.fromPoints(active.map(stopCoords)), {
        checkZoomRange: true,
        zoomMargin: 50,
        duration: 200,
      });
    } else {
      routeYmap.setBounds(ymaps.util.bounds.fromPoints(stops.map(stopCoords)), {
        checkZoomRange: true,
        zoomMargin: 30,
      });
    }
  }

  function ensureRouteMap() {
    if (!routeMap || routeYmap || routeMapLoading) return;
    if (!isJourneyTabActive()) return;
    if (!ensureRouteMapShell()) return;

    routeMapLoading = true;
    loadYmapsApi()
      .then(() => {
        routeYmap = new ymaps.Map(
          "route-yandex-map",
          {
            center: [47.9, 40.15],
            zoom: 7,
            controls: ["zoomControl", "typeSelector", "fullscreenControl"],
          },
          { suppressMapOpenBlock: true }
        );

        stops.forEach((stop) => {
          const placemark = new ymaps.Placemark(
            stopCoords(stop),
            {
              balloonContentHeader: stop.name,
              balloonContentBody: stop.note,
              hintContent: stop.name,
            },
            {
              preset: "islands#grayCircleDotIcon",
              iconColor: "#8a9099",
            }
          );
          placemark.events.add("click", (e) => {
            e.preventDefault();
            toggleStopById(stop.id);
          });
          routePlacemarks[stop.id] = placemark;
          routeYmap.geoObjects.add(placemark);
        });

        routeMapLoading = false;
        const active = pendingRouteActive || activeStops();
        pendingRouteActive = null;
        applyRouteMapState(active);
        routeYmap.container.fitToViewport();
      })
      .catch(() => {
        routeMapLoading = false;
        showRouteMapMessage(
          "Не удалось загрузить Яндекс.Карты. Проверьте интернет" +
            (YANDEX_MAPS_API_KEY
              ? " и правильность ключа API."
              : ' или укажите ключ в <code>gallery-data.js</code> (<code>YANDEX_MAPS_API_KEY</code>). Бесплатный ключ: <a href="https://developer.tech.yandex.ru/" target="_blank" rel="noopener noreferrer">developer.tech.yandex.ru</a>')
        );
      });
  }

  function toggleStopById(stopId) {
    const index = routeState.findIndex((s) => s.id === stopId);
    if (index < 0) return;
    routeState[index].active = !routeState[index].active;
    renderRouteList();
  }

  window.__refreshRouteMap = function () {
    if (routeYmap && routeYmap.container) {
      routeYmap.container.fitToViewport();
      applyRouteMapState(activeStops());
    } else if (isJourneyTabActive()) {
      ensureRouteMap();
    }
  };

  function activeStops() {
    return routeState.filter((s) => s.active);
  }

  function routeLabel(active) {
    return active.map((s) => s.short || s.name).join(" → ");
  }

  function routeDaysTotal(active) {
    const sum = active.reduce((acc, s) => acc + s.days, 0);
    return active.length ? Math.max(1, Math.ceil(sum)) : 0;
  }

  function readSavedRoute() {
    try {
      const raw = localStorage.getItem(ROUTE_KEY);
      if (!raw) return null;
      const data = JSON.parse(raw);
      if (Array.isArray(data)) {
        return { stops: data, label: data.map((s) => s.name).join(" → ") };
      }
      if (data && Array.isArray(data.stops)) return data;
    } catch (_) {}
    return null;
  }

  function writeSavedRoute(active) {
    const payload = {
      stops: active.map((s) => ({ id: s.id, name: s.name, short: s.short, days: s.days, note: s.note })),
      label: routeLabel(active),
      days: routeDaysTotal(active),
      savedAt: new Date().toISOString(),
    };
    localStorage.setItem(ROUTE_KEY, JSON.stringify(payload));
    return payload;
  }

  function loadRouteState() {
    const saved = readSavedRoute();
    if (!saved || !saved.stops.length) return;
    const orderMap = new Map(saved.stops.map((item, idx) => [item.id, { active: true, order: idx }]));
    routeState = stops.map((s) => {
      const hit = orderMap.get(s.id);
      return hit ? { ...s, active: true, _order: hit.order } : { ...s, active: false };
    });
    routeState.sort((a, b) => {
      if (a.active && b.active) return a._order - b._order;
      if (a.active) return -1;
      if (b.active) return 1;
      return 0;
    });
  }

  function applyPreset(stopIds) {
    const orderMap = new Map(stopIds.map((id, idx) => [id, idx]));
    routeState = stops
      .map((s) => ({ ...s, active: orderMap.has(s.id), _order: orderMap.get(s.id) }))
      .sort((a, b) => {
        if (a.active && b.active) return a._order - b._order;
        if (a.active) return -1;
        if (b.active) return 1;
        return 0;
      });
    renderRouteList();
    showToast("Маршрут загружен — при необходимости сохраните его для заявки.");
  }

  function renderRouteMap(active) {
    if (routeMapCaption) {
      routeMapCaption.textContent = active.length
        ? "Маршрут: " + routeLabel(active) + " · ~" + routeDaysTotal(active) + " дн."
        : "Отметьте города на карте или в списке справа — линия покажет порядок поездки.";
    }

    if (!routeMap) return;

    if (!routeYmap) {
      pendingRouteActive = active;
      if (isJourneyTabActive()) ensureRouteMap();
      return;
    }

    applyRouteMapState(active);
  }

  function renderRoutePathList(active) {
    if (!routePathList) return;
    if (!active.length) {
      routePathList.innerHTML = '<li class="route-path-list__empty">Пока нет остановок</li>';
      return;
    }
    routePathList.innerHTML = active
      .map(
        (s, i) =>
          '<li><span class="route-path-list__num">' +
          (i + 1) +
          '</span><span class="route-path-list__name">' +
          s.name +
          '</span><span class="route-path-list__note">' +
          s.note +
          "</span></li>"
      )
      .join("");
  }

  function renderRouteTimeline(active) {
    if (!routeTimeline) return;
    if (!active.length) {
      routeTimeline.innerHTML = '<p class="route-timeline__empty">Выберите города — здесь появится расписание по дням.</p>';
      return;
    }

    const schedule = [];
    let dayNum = 1;
    active.forEach((stop) => {
      const span = Math.max(1, Math.ceil(stop.days));
      for (let i = 0; i < span; i += 1) {
        schedule.push({
          day: dayNum,
          name: stop.name,
          note: stop.note,
          part: span > 1 ? i + 1 : 0,
          parts: span,
        });
        dayNum += 1;
      }
    });

    const grouped = [];
    schedule.forEach((entry) => {
      const bucket = grouped.find((g) => g.day === entry.day);
      if (bucket) bucket.items.push(entry);
      else grouped.push({ day: entry.day, items: [entry] });
    });

    routeTimeline.innerHTML = grouped
      .map((group) => {
        const labels = group.items
          .map((item) => {
            const suffix = item.parts > 1 ? " · часть " + item.part + " из " + item.parts : "";
            return item.name + suffix;
          })
          .join(", ");
        const note = group.items.map((item) => item.note).filter(Boolean)[0] || "";
        return (
          '<article class="route-timeline__day"><span class="route-timeline__badge">День ' +
          group.day +
          '</span><p class="route-timeline__places">' +
          labels +
          '</p><p class="route-timeline__note">' +
          note +
          "</p></article>"
        );
      })
      .join("");
  }

  function savedRouteDays(savedStops) {
    return savedStops.reduce((sum, item) => {
      const full = stops.find((s) => s.id === item.id);
      return sum + (full ? full.days : item.days || 1);
    }, 0);
  }

  function syncOrderRouteSelect(selectCustom) {
    const saved = readSavedRoute();
    if (!orderRouteSelect) return;

    if (saved && saved.stops && saved.stops.length) {
      const label = "Мой маршрут: " + (saved.label || saved.stops.map((s) => s.name).join(" → "));
      if (orderRouteCustom) {
        orderRouteCustom.hidden = false;
        orderRouteCustom.textContent = label;
        orderRouteCustom.value = "custom";
      }
      if (orderRoutePreview && orderRoutePreviewText) {
        orderRoutePreview.hidden = false;
        orderRoutePreviewText.textContent =
          label.replace("Мой маршрут: ", "") +
          " · ~" +
          Math.max(1, Math.ceil(saved.days || savedRouteDays(saved.stops))) +
          " дн.";
      }
      if (selectCustom) {
        orderRouteSelect.value = "custom";
      }
    } else {
      if (orderRouteCustom) orderRouteCustom.hidden = true;
      if (orderRoutePreview) orderRoutePreview.hidden = true;
      if (orderRouteSelect.value === "custom") orderRouteSelect.value = "";
    }
  }

  function updateRouteSummary() {
    const active = activeStops();
    const days = routeDaysTotal(active);

    if (routeDays) routeDays.textContent = String(days);
    if (routeBadge) routeBadge.textContent = active.length ? active.length + " остановок" : "Выберите города";
    if (routeText) {
      routeText.textContent = active.length ? routeLabel(active) : "Добавьте хотя бы одну остановку";
    }

    renderRouteMap(active);
    renderRoutePathList(active);
    renderRouteTimeline(active);
  }

  function renderRouteList() {
    if (!routeList) return;
    routeList.innerHTML = routeState
      .map(
        (stop, index) =>
          '<li class="route-item' +
          (stop.active ? " is-active" : "") +
          '" data-index="' +
          index +
          '"><label class="route-item__check"><input type="checkbox"' +
          (stop.active ? " checked" : "") +
          ' /><span class="route-item__name">' +
          stop.name +
          '</span></label><span class="route-item__note">' +
          stop.note +
          '</span><span class="route-item__days">' +
          stop.days +
          " д.</span>" +
          '<div class="route-item__move">' +
          '<button type="button" class="route-item__btn" data-move="up" aria-label="Выше">↑</button>' +
          '<button type="button" class="route-item__btn" data-move="down" aria-label="Ниже">↓</button>' +
          "</div></li>"
      )
      .join("");

    routeList.querySelectorAll(".route-item").forEach((row) => {
      const index = Number(row.getAttribute("data-index"));
      const checkbox = row.querySelector('input[type="checkbox"]');
      if (checkbox) {
        checkbox.addEventListener("change", () => {
          routeState[index].active = checkbox.checked;
          updateRouteSummary();
          row.classList.toggle("is-active", checkbox.checked);
        });
      }
      row.querySelectorAll("[data-move]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const dir = btn.getAttribute("data-move") === "up" ? -1 : 1;
          const next = index + dir;
          if (next < 0 || next >= routeState.length) return;
          const tmp = routeState[index];
          routeState[index] = routeState[next];
          routeState[next] = tmp;
          renderRouteList();
        });
      });
    });

    updateRouteSummary();
  }

  if (routePresets && presets.length) {
    routePresets.innerHTML = presets
      .map(
        (preset) =>
          '<button type="button" class="route-preset" data-preset="' +
          preset.id +
          '"><span class="route-preset__title">' +
          preset.title +
          '</span><span class="route-preset__hint">' +
          preset.hint +
          "</span></button>"
      )
      .join("");

    routePresets.querySelectorAll("[data-preset]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const preset = presets.find((p) => p.id === btn.getAttribute("data-preset"));
        if (preset) applyPreset(preset.stops);
      });
    });
  }

  if (orderRouteSelect) {
    orderRouteSelect.addEventListener("change", () => {
      const isCustom = orderRouteSelect.value === "custom";
      if (orderRoutePreview) orderRoutePreview.hidden = !isCustom;
    });
  }

  loadRouteState();
  renderRouteList();
  syncOrderRouteSelect(false);

  if (routeSave) {
    routeSave.addEventListener("click", () => {
      const active = activeStops();
      if (!active.length) {
        showToast("Отметьте хотя бы один город в маршруте.");
        return;
      }
      try {
        writeSavedRoute(active);
        syncOrderRouteSelect(true);
        showToast("Маршрут сохранён и добавлен в форму заказа на вкладке «Контакты».");
      } catch (_) {
        showToast("Не удалось сохранить маршрут в браузере.");
      }
    });
  }

  if (routeReset) {
    routeReset.addEventListener("click", () => {
      routeState = stops.map((s) => ({ ...s, active: false }));
      try {
        localStorage.removeItem(ROUTE_KEY);
      } catch (_) {}
      renderRouteList();
      syncOrderRouteSelect(false);
      showToast("Маршрут сброшен.");
    });
  }

  if (routeGallery) {
    routeGallery.addEventListener("click", () => {
      activateTab("gallery");
    });
  }

  if (routeOrder) {
    routeOrder.addEventListener("click", () => {
      const active = activeStops();
      if (!active.length) {
        showToast("Сначала выберите города маршрута.");
        return;
      }
      try {
        writeSavedRoute(active);
        syncOrderRouteSelect(true);
      } catch (_) {}
      activateTab("contacts");
      showToast("Маршрут передан в форму заказа — заполните контакты.");
    });
  }
})();
