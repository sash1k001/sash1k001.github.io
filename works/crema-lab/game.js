(() => {
  'use strict';

  const model = window.EspressoModel;
  const get = id => document.getElementById(id);
  const climateButton = get('change-climate');
  const bean = get('bean');
  const ring = get('grind-ring');
  const timerDown = get('timer-down');
  const timerUp = get('timer-up');
  const autoGrind = get('auto-grind');
  const manualGrind = get('manual-grind');
  const discard = get('discard');
  const grinderHolder = get('grinder-holder');
  const machineHolder = get('machine-holder');
  const prepArea = get('prep-area');
  const prepStatus = get('prep-status');
  const tamp = get('tamp');
  const hopperButton = get('hopper-button');
  const hopperMass = get('hopper-mass');
  const hopperFill = get('hopper-fill');
  const brew = get('brew');
  const machinePhoto = get('machine-photo');
  const grinderPhoto = get('grinder-photo');
  const cup = get('espresso-cup');
  const stream = get('espresso-stream');
  const report = get('shot-report');
  const number = new Intl.NumberFormat('ru', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  const hopperCapacity = 54;
  const basketCapacity = 24;
  const timerMinimum = 2;
  const timerMaximum = 15;
  const grindMinimum = Number(ring.min);
  const grindMaximum = Number(ring.max);
  const narrowScreen = window.matchMedia('(max-width: 770px)');
  const prepPhases = {
    knock: { milliseconds: 680, label: 'Выбиваем кофе из корзины' },
    wipe: { milliseconds: 620, label: 'Протираем корзину' },
    tamp: { milliseconds: 750, label: 'Темперуем кофе' },
    transfer: { milliseconds: 380, label: 'Переносим холдер' }
  };
  const cupWaitLabels = {
    prep: 'Дождись подготовки холдера',
    grind: 'Дождись окончания помола',
    drip: 'Дождись последних капель',
    rinse: 'Идёт промывка группы'
  };
  const state = {
    climate: model.randomClimate(), bean: model.beans[0].id, grind: 5.5, timer: 8,
    stock: hopperCapacity, dose: 0, grindTotal: 0, location: 'machine', tamped: false,
    spent: false, needsRinse: false, action: null
  };
  let stopPump = null;

  function setReport(title, note, tone = 'neutral') {
    get('shot-title').textContent = title;
    get('shot-notes').textContent = note;
    report.dataset.tone = tone;
  }

  function showClimate() {
    const climate = state.climate;
    document.documentElement.dataset.climate = climate.tone;
    get('climate-name').textContent = climate.name;
    get('temperature').textContent = `${climate.temperature} °C`;
    get('humidity').textContent = `${climate.humidity} %`;
  }

  function showGrind() {
    ring.value = state.grind;
    ring.setAttribute('aria-valuetext', number.format(state.grind));
    get('grind-value').textContent = number.format(state.grind);
    const position = (state.grind - grindMinimum) / (grindMaximum - grindMinimum);
    grinderPhoto.style.setProperty('--dial-position', `${32 + 32 * position}%`);
  }

  function showDose(dose) {
    get('dose-value').textContent = `${number.format(dose)} г`;
  }

  function showHopper(stock) {
    const displayed = number.format(stock);
    hopperMass.textContent = `${displayed} г`;
    hopperFill.style.setProperty('--bean-fill', `${stock / hopperCapacity * 100}%`);
    hopperButton.dataset.empty = String(stock <= 0.0001);
    hopperButton.setAttribute('aria-label', `Досыпать зерно. В бункере ${displayed} г из ${hopperCapacity} г.`);
  }

  function renderControls() {
    const idle = state.action === null;
    const atGrinder = state.location === 'grinder';
    const atMachine = state.location === 'machine';
    const canGrind = idle && atGrinder;
    const basketHasSpace = state.dose < basketCapacity - 0.01;
    const readyToGrind = canGrind && basketHasSpace && state.stock > 0.0001;
    climateButton.disabled = !idle || state.dose > 0;
    bean.disabled = climateButton.disabled;
    ring.disabled = !canGrind;
    timerDown.disabled = !canGrind || state.timer <= timerMinimum;
    timerUp.disabled = !canGrind || state.timer >= timerMaximum;
    autoGrind.disabled = !readyToGrind;
    manualGrind.disabled = !readyToGrind;
    discard.disabled = !canGrind || state.dose <= 0;
    tamp.disabled = !canGrind || state.dose <= 0 || state.tamped;
    hopperButton.disabled = !idle || state.stock >= hopperCapacity;
    grinderHolder.disabled = !canGrind || !state.tamped || state.needsRinse;
    machineHolder.disabled = !idle || !atMachine;
    grinderHolder.hidden = !atGrinder;
    grinderHolder.dataset.tamped = String(state.tamped);
    machineHolder.hidden = !atMachine;

    const pumping = state.action === 'brew';
    const canRinse = idle && atGrinder;
    const canPour = idle && atMachine && state.tamped && !state.spent && !state.needsRinse;
    brew.disabled = !(pumping || canRinse || canPour);
    let mode = 'pour';
    let cupLabel = 'Приготовь холдер с кофе';
    if (pumping) {
      mode = 'stop';
      cupLabel = 'Остановить пролив';
    } else if (canRinse) {
      mode = 'rinse';
      cupLabel = 'Промыть группу';
    } else if (canPour) {
      cupLabel = 'Приготовить эспрессо';
    } else if (!idle) {
      if (state.action === 'rinse') mode = 'rinsing';
      cupLabel = cupWaitLabels[state.action];
    } else if (state.spent) {
      cupLabel = 'Сними использованный холдер';
    }
    brew.dataset.mode = mode;
    brew.setAttribute('aria-label', cupLabel);
    brew.title = cupLabel;

    let grinderStatus = 'Холдер в машине';
    if (state.action === 'grind') grinderStatus = 'Мелет кофе';
    else if (state.action === 'prep') grinderStatus = 'Подготовка холдера';
    else if (atGrinder) grinderStatus = state.stock <= 0.0001 ? 'Бункер пуст' : 'Готова';
    get('grinder-status').textContent = grinderStatus;
    let machineStatus = 'Ждёт холдер';
    if (pumping) machineStatus = 'Идёт пролив';
    else if (state.action === 'drip') machineStatus = 'Докапывает';
    else if (state.action === 'rinse') machineStatus = 'Промывает группу';
    else if (state.spent) machineStatus = 'Сними холдер';
    else if (state.needsRinse) machineStatus = 'Требуется промывка';
    else if (atMachine) machineStatus = state.tamped ? 'Холдер установлен' : 'Холдер пуст';
    get('machine-status').textContent = machineStatus;
    get('timer-value').textContent = `${number.format(state.timer)} с`;
    showGrind();
    showDose(state.dose);
    showHopper(state.stock);
  }

  function animate(seconds, millisecondsPerSecond, update, finish) {
    const start = performance.now();
    function frame(now) {
      const elapsed = Math.min(seconds, Math.max(0, now - start) / millisecondsPerSecond);
      update(elapsed);
      if (elapsed < seconds) requestAnimationFrame(frame);
      else finish();
    }
    update(0);
    requestAnimationFrame(frame);
  }

  function weighDose() {
    const difference = model.recipe.dose - state.dose;
    const emptyHopper = state.stock <= 0.0001;
    if (state.dose <= 0) {
      setReport('Холдер пуст', emptyHopper ? 'Нажми на бункер, чтобы засыпать зерно.' : 'Смели двойную дозу.');
      return;
    }
    if (difference >= 0.05) {
      const topUp = emptyHopper ? 'Нажми на бункер, затем добавь кофе ручным помолом.' : 'Добавь кофе ручным помолом.';
      setReport('Добавь кофе', `До ${model.recipe.dose} г не хватает ${number.format(difference)} г. ${topUp}`);
    } else if (difference < -0.65) {
      setReport('Кофе с избытком', 'Выбей дозу в нок-бокс и сократи время автоматического помола.', 'warn');
    } else if (!state.tamped) {
      setReport('Двойная доза готова', 'Нажми на темпер, чтобы уплотнить кофе в холдере.');
    } else {
      setReport('Кофе утрамбован', state.needsRinse ? 'Нажми кнопку с чашкой для промывки, затем вставь холдер.' : 'Нажми на холдер, чтобы вставить его в кофемашину.');
    }
  }

  function grindFor(seconds, doseLimit = basketCapacity) {
    const rate = model.grindRate(state.bean, state.climate, state.grind);
    const startingDose = state.dose;
    const startingStock = state.stock;
    const grindSetting = state.grind;
    const added = Math.min(seconds * rate, doseLimit - startingDose, startingStock);
    if (added <= 0) return;
    const duration = added / rate;
    state.tamped = false;
    state.action = 'grind';
    grinderPhoto.classList.add('is-grinding');
    renderControls();
    animate(duration, Math.max(160, 155 / duration), elapsed => {
      const ground = Math.min(added, elapsed * rate);
      showDose(startingDose + ground);
      showHopper(startingStock - ground);
    }, () => {
      state.dose = startingDose + added;
      state.stock = startingStock - added;
      state.grindTotal += added * grindSetting;
      state.action = null;
      grinderPhoto.classList.remove('is-grinding');
      renderControls();
      weighDose();
    });
  }

  function emptyBasket() {
    state.dose = 0;
    state.grindTotal = 0;
    state.tamped = false;
  }

  function prepare(phases, finish) {
    state.action = 'prep';
    renderControls();
    function run(index) {
      const phase = phases[index];
      prepArea.dataset.phase = phase ?? 'idle';
      if (prepStatus) prepStatus.textContent = phase ? prepPhases[phase].label : '';
      if (phase) {
        window.setTimeout(() => run(index + 1), prepPhases[phase].milliseconds);
        return;
      }
      state.action = null;
      finish();
      renderControls();
    }
    run(0);
  }

  function removeHolder() {
    const wasSpent = state.spent;
    const wasEmpty = state.dose <= 0;
    state.location = 'transit';
    if (wasSpent) {
      state.spent = false;
      state.needsRinse = true;
      emptyBasket();
    }
    const phases = wasSpent ? ['knock', 'wipe', 'transfer'] : wasEmpty ? ['wipe', 'transfer'] : ['transfer'];
    if (narrowScreen.matches) prepArea.scrollIntoView({ block: 'center', behavior: 'instant' });
    prepare(phases, () => {
      state.location = 'grinder';
      if (wasSpent) setReport('Корзина чистая', 'Нажми кнопку с чашкой, чтобы промыть группу кофемашины.');
      else weighDose();
    });
  }

  function installHolder() {
    state.location = 'transit';
    prepare(['transfer'], () => {
      state.location = 'machine';
      setReport('Холдер установлен', 'Нажми кнопку с чашкой и следи за струёй и весом.');
      if (narrowScreen.matches) machinePhoto.parentElement.scrollIntoView({ block: 'center', behavior: 'instant' });
    });
  }

  function tampDose() {
    prepare(['tamp'], () => {
      state.tamped = true;
      setReport('Кофе утрамбован', state.needsRinse ? 'Нажми кнопку с чашкой для промывки, затем вставь холдер.' : 'Нажми на холдер, чтобы вставить его в кофемашину.');
    });
  }

  function discardDose() {
    prepare(['knock'], () => {
      emptyBasket();
      weighDose();
    });
  }

  function showShot(grams, seconds) {
    const ratio = grams / model.recipe.maxYield;
    get('shot-weight').textContent = `${number.format(grams)} г`;
    get('shot-time').textContent = `${number.format(seconds)} с`;
    get('shot-progress').style.width = `${Math.min(1, ratio) * 100}%`;
    cup.style.setProperty('--cup-fill', Math.min(1, ratio * 2.8));
  }

  function brewEspresso() {
    const shot = model.makeShot({
      beanId: state.bean, climate: state.climate, grind: state.grindTotal / state.dose, dose: state.dose
    });
    const started = performance.now();
    let frameId;
    state.action = 'brew';
    cup.hidden = false;
    stream.classList.toggle('is-dripping', shot.flowRatio < 0.9);
    stream.style.setProperty('--flow-width', `${Math.min(11, 3.8 * shot.flowRatio)}px`);
    setReport('Идёт пролив', 'Нажми кнопку с чашкой ещё раз, чтобы остановить помпу. После выключения в чашку докапают ещё 2–3 г.');
    renderControls();
    showShot(0, 0);

    function pump(now) {
      const elapsed = Math.max(0, now - started) / 1000;
      stream.classList.toggle('is-active', elapsed > shot.firstDrops);
      showShot(model.massAt(shot, elapsed), elapsed);
      frameId = requestAnimationFrame(pump);
    }
    frameId = requestAnimationFrame(pump);

    stopPump = () => {
      cancelAnimationFrame(frameId);
      stopPump = null;
      const pumpSeconds = (performance.now() - started) / 1000;
      const pumpedMass = model.massAt(shot, pumpSeconds);
      finishWithDrops(shot, pumpSeconds, pumpedMass);
    };
  }

  function finishWithDrops(shot, pumpSeconds, pumpedMass) {
    state.action = 'drip';
    stream.style.setProperty('--flow-width', '3px');
    stream.classList.add('is-active', 'is-dripping');
    renderControls();
    setReport('Помпа остановлена', 'Дождись последних капель, чтобы увидеть итоговый вес.');
    const drops = 3;
    const finalMass = pumpedMass + shot.drainMass;
    animate(drops, 590, elapsed => {
      const drainedMass = shot.drainMass * Math.floor(elapsed) / drops;
      showShot(pumpedMass + drainedMass, pumpSeconds);
    }, () => {
      stream.classList.remove('is-active', 'is-dripping');
      state.action = null;
      state.spent = true;
      renderControls();
      const result = model.assessShot(shot, pumpSeconds, finalMass);
      setReport(result.title, result.note, result.tone);
    });
  }

  function rinseGroup() {
    state.action = 'rinse';
    cup.hidden = true;
    stream.classList.add('is-active', 'is-water');
    renderControls();
    window.setTimeout(() => {
      stream.classList.remove('is-active', 'is-water');
      state.action = null;
      state.needsRinse = false;
      renderControls();
      if (state.dose > 0) weighDose();
      else setReport('Группа чистая', 'Можно смолоть новую дозу или сменить окружение для следующей попытки.');
    }, 1400);
  }

  function adjustGrind(value) {
    state.grind = Math.min(grindMaximum, Math.max(grindMinimum, Math.round(value * 10) / 10));
    renderControls();
  }

  function adjustTimer(delta) {
    state.timer = Math.min(timerMaximum, Math.max(timerMinimum, state.timer + delta));
    renderControls();
  }

  for (const profile of model.beans) bean.add(new Option(profile.name, profile.id));
  bean.addEventListener('change', () => {
    if (bean.value === state.bean) return;
    state.bean = bean.value;
    state.stock = 0;
    renderControls();
    setReport('Партия зерна сменилась', 'Бункер освобождён. Нажми на него, чтобы засыпать новое зерно.');
  });
  hopperButton.addEventListener('click', () => {
    state.stock = hopperCapacity;
    renderControls();
    if (state.location === 'grinder') weighDose();
    else setReport('Зерно засыпано', 'Сними холдер с кофемашины, чтобы начать подготовку.');
  });
  climateButton.addEventListener('click', () => {
    state.climate = model.randomClimate(state.climate);
    showClimate();
    const note = state.location === 'machine'
      ? 'Сними холдер и смели дозу, чтобы проверить прежнюю настройку помола.'
      : 'Смели новую дозу и посмотри, как она проливается при прежней настройке помола.';
    setReport('Условия изменились', note);
  });
  ring.addEventListener('input', () => adjustGrind(ring.valueAsNumber));
  timerDown.addEventListener('click', () => adjustTimer(-0.5));
  timerUp.addEventListener('click', () => adjustTimer(0.5));
  autoGrind.addEventListener('click', () => grindFor(state.timer));
  manualGrind.addEventListener('click', () => {
    const limit = state.dose < model.recipe.dose ? model.recipe.dose : basketCapacity;
    grindFor(0.18, limit);
  });
  discard.addEventListener('click', discardDose);
  tamp.addEventListener('click', tampDose);
  machineHolder.addEventListener('click', removeHolder);
  grinderHolder.addEventListener('click', installHolder);
  brew.addEventListener('click', () => {
    if (stopPump) stopPump();
    else if (state.location === 'grinder') rinseGroup();
    else brewEspresso();
  });

  prepArea.dataset.phase = 'idle';
  setReport('Сними холдер', 'Нажми на ручку холдера под кофемашиной, чтобы снять его и протереть корзину.');
  showClimate();
  renderControls();
})();
