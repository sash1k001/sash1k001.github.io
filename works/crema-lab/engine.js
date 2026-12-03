(() => {
  'use strict';

  const recipe = Object.freeze({ dose: 18, minYield: 36, maxYield: 38, seconds: 23 });
  const profiles = {
    cocoa: {
      name: 'Какао и орех',
      notes: 'Какао, жареный орех',
      reference: 5.5,
      heatSensitivity: 0.12,
      staticSensitivity: 0.95,
      gramsPerSecond: 2.12
    },
    berry: {
      name: 'Ягоды и карамель',
      notes: 'Красные ягоды, карамель',
      reference: 7,
      heatSensitivity: 0.17,
      staticSensitivity: 1.15,
      gramsPerSecond: 1.96
    }
  };
  const beans = Object.freeze(Object.entries(profiles).map(([id, profile]) => (
    Object.freeze({ id, name: profile.name, notes: profile.notes })
  )));
  const climates = [
    { id: 'sun', name: 'Жаркий полдень', tone: 'warm', temperature: [27, 31], humidity: [30, 42] },
    { id: 'rain', name: 'Дождливый день', tone: 'cool', temperature: [19, 23], humidity: [65, 78] },
    { id: 'morning', name: 'Прохладное утро', tone: 'cool', temperature: [16, 19], humidity: [46, 60] },
    { id: 'mild', name: 'Тихий день', tone: 'neutral', temperature: [21, 24], humidity: [44, 58] }
  ];
  const nominalFirstDrops = 3.5;
  const nominalDrainMass = 2.5;
  const nominalPumpYield = (recipe.minYield + recipe.maxYield) / 2 - nominalDrainMass;

  function clamp(value, lower, upper) {
    return Math.max(lower, Math.min(upper, value));
  }

  function randomClimate(previous = null, random = Math.random) {
    const choices = climates.filter(climate => climate.id !== previous?.id);
    const pick = (low, high) => low + Math.min(high - low, Math.floor(random() * (high - low + 1)));
    const climate = choices[pick(0, choices.length - 1)];
    return {
      id: climate.id,
      name: climate.name,
      temperature: pick(...climate.temperature),
      humidity: pick(...climate.humidity),
      tone: climate.tone
    };
  }

  function grindRate(beanId, climate, grind) {
    const bean = profiles[beanId];
    const coarseAdjustment = (grind - bean.reference) * 0.018;
    const heatAdjustment = (climate.temperature - 22) * 0.003;
    const staticRetention = (50 - climate.humidity) * bean.staticSensitivity * 0.0013;
    return bean.gramsPerSecond * (1 + coarseAdjustment + heatAdjustment - staticRetention);
  }

  function assessShot(shot, pumpSeconds, finalMass) {
    const weight = Math.round(finalMass * 10) / 10;
    if (weight < recipe.minYield) {
      return {
        title: 'Мало эспрессо в чашке',
        note: `В следующий раз останови помпу позже, чтобы после капель получилось ${recipe.minYield}–${recipe.maxYield} г.`,
        tone: 'warn'
      };
    }
    if (weight > recipe.maxYield) {
      return {
        title: 'Перелив',
        note: 'Останови помпу раньше. После выключения в чашку докапывают ещё 2–3 г.',
        tone: 'warn'
      };
    }
    if (shot.dose < recipe.dose - 0.65) {
      return {
        title: 'Мало кофе в холдере',
        note: `Доведи дозу до ${recipe.dose} г коротким ручным помолом, затем сравни струю.`,
        tone: 'warn'
      };
    }
    if (shot.dose > recipe.dose + 0.65) {
      return {
        title: 'Слишком большая доза',
        note: `Для следующего шота сократи время помола и попробуй набрать ${recipe.dose} г.`,
        tone: 'warn'
      };
    }
    if (pumpSeconds < recipe.seconds - 2) {
      return {
        title: 'Быстрый пролив',
        note: 'Водянистая чашка с резкой кислотностью. Сделай помол мельче.',
        tone: 'warn'
      };
    }
    if (pumpSeconds > recipe.seconds + 2) {
      return {
        title: 'Медленный пролив',
        note: 'Горечь и сухое послевкусие. Сделай помол крупнее.',
        tone: 'warn'
      };
    }
    return {
      title: 'Сбалансированный эспрессо',
      note: `${profiles[shot.beanId].notes}.`,
      tone: 'good'
    };
  }

  function makeShot({ beanId, climate, grind, dose }) {
    const bean = profiles[beanId];
    const heatShift = (climate.temperature - 22) * bean.heatSensitivity;
    const staticShift = (50 - climate.humidity) * bean.staticSensitivity * 0.026;
    const coarseness = grind + heatShift + staticShift - bean.reference;
    const extraDose = dose - recipe.dose;
    const flowRatio = Math.exp(coarseness * 0.23 - extraDose * 0.09);
    const firstDrops = clamp(nominalFirstDrops - 0.65 * Math.log(flowRatio), 1.7, 6);
    return {
      beanId,
      dose,
      flowRatio,
      firstDrops,
      gramsPerSecond: flowRatio * nominalPumpYield / (recipe.seconds - nominalFirstDrops),
      drainMass: Math.round((2 + clamp(flowRatio - 0.5, 0, 1)) * 10) / 10
    };
  }

  function massAt(shot, elapsed) {
    return Math.max(0, elapsed - shot.firstDrops) * shot.gramsPerSecond;
  }

  const model = Object.freeze({ beans, recipe, randomClimate, grindRate, makeShot, massAt, assessShot });
  if (typeof window !== 'undefined') window.EspressoModel = model;
  if (typeof module !== 'undefined' && module.exports) module.exports = model;
})();
