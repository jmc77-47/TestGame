"use strict";

/* ===== BALANCING FORMULAS (single section) ===== */
const BASE_TICK_MS = 10000;
const SPEED_OPTIONS = [1, 2, 5, 10, 25];
const SAVE_VERSION = 3;
const AUTOSAVE_EVERY_TICKS = 1;
const MAX_REPORTS = 250;
const MANAGER_UNLOCK_VILLAGES = 3;
const MAP_ZOOM_LEVELS = [
  { label: "Far", tile: 18 },
  { label: "Mid", tile: 26 },
  { label: "Near", tile: 36 },
  { label: "Close", tile: 46 },
];

// Tune world density here.
const WORLD_CONFIG = {
  minCoord: 0,
  maxCoord: 999,
  villageChance: 0.0048,
  banditChance: 0.0022,
  poiChance: 0.0016,
  rivalBaseChance: 0.13,
  homeSafeRadius: 10,
};

// Tune AI aggressiveness here.
const AI_CONFIG = {
  baseTensionGain: 0.3,
  rivalAttackInterval: { Easy: 26, Normal: 19, Hard: 13 },
  rivalExpansionInterval: { Easy: 38, Normal: 30, Hard: 22 },
  banditRaidInterval: { Easy: 22, Normal: 16, Hard: 11 },
  waveCooldown: { Easy: 42, Normal: 30, Hard: 22 },
  baseIncomingPower: { Easy: 250, Normal: 360, Hard: 470 },
};

// Tune template priorities here.
const TEMPLATE_PRESETS = {
  balanced: {
    id: "balanced",
    name: "Balanced Growth",
    priorities: [
      { targetType: "field", key: "lumber", maxLevel: 14 },
      { targetType: "field", key: "quarry", maxLevel: 14 },
      { targetType: "field", key: "ironMine", maxLevel: 14 },
      { targetType: "field", key: "farm", maxLevel: 15 },
      { targetType: "building", key: "warehouse", maxLevel: 11 },
      { targetType: "building", key: "granary", maxLevel: 11 },
      { targetType: "building", key: "hq", maxLevel: 9 },
      { targetType: "building", key: "barracks", maxLevel: 8 },
      { targetType: "building", key: "wall", maxLevel: 7 },
      { targetType: "building", key: "watchtower", maxLevel: 5 },
    ],
  },
  foodHub: {
    id: "foodHub",
    name: "Food Hub",
    priorities: [
      { targetType: "field", key: "farm", maxLevel: 18 },
      { targetType: "field", key: "lumber", maxLevel: 12 },
      { targetType: "field", key: "quarry", maxLevel: 12 },
      { targetType: "building", key: "granary", maxLevel: 13 },
      { targetType: "building", key: "warehouse", maxLevel: 10 },
      { targetType: "building", key: "hq", maxLevel: 8 },
      { targetType: "building", key: "wall", maxLevel: 6 },
    ],
  },
  ironworks: {
    id: "ironworks",
    name: "Ironworks",
    priorities: [
      { targetType: "field", key: "ironMine", maxLevel: 18 },
      { targetType: "field", key: "quarry", maxLevel: 15 },
      { targetType: "field", key: "lumber", maxLevel: 12 },
      { targetType: "field", key: "farm", maxLevel: 13 },
      { targetType: "building", key: "warehouse", maxLevel: 12 },
      { targetType: "building", key: "hq", maxLevel: 9 },
      { targetType: "building", key: "barracks", maxLevel: 10 },
    ],
  },
  frontline: {
    id: "frontline",
    name: "Frontline",
    priorities: [
      { targetType: "building", key: "wall", maxLevel: 15 },
      { targetType: "building", key: "barracks", maxLevel: 14 },
      { targetType: "building", key: "watchtower", maxLevel: 10 },
      { targetType: "building", key: "hq", maxLevel: 10 },
      { targetType: "field", key: "farm", maxLevel: 16 },
      { targetType: "building", key: "warehouse", maxLevel: 12 },
      { targetType: "building", key: "granary", maxLevel: 12 },
    ],
  },
};

const VILLAGE_ROLES = ["Capital", "Food", "Ironworks", "Barracks", "Forward Base"];

const HELP_TOPICS = {
  production: {
    title: "Production Per Tick",
    text: [
      "Every village gains wood, stone, iron, and food each tick from its field levels.",
      "Higher field levels increase output using scaling formulas. Troops consume food each tick as upkeep.",
    ],
  },
  buildQueue: {
    title: "Build Queue",
    text: [
      "Queue upgrades to fields and buildings. Jobs consume resources/population up front and finish over several ticks.",
      "HQ level 5 unlocks a second queue slot.",
    ],
  },
  training: {
    title: "Training Troops",
    text: [
      "Train one troop type at a time per village. Barracks level unlocks stronger units.",
      "Training speed improves with higher Barracks level.",
    ],
  },
  missions: {
    title: "Missions",
    text: [
      "Scout reveals intel, Raid steals resources quickly, Attack is for decisive battles, and Capture takes villages after winning an attack.",
      "Travel time is based on world distance in ticks.",
    ],
  },
  mapViewport: {
    title: "World Map",
    text: [
      "Drag to pan and use zoom controls to inspect nearby and distant regions.",
      "Only visible map area is rendered for performance on large worlds.",
    ],
  },
  mapOverlays: {
    title: "Map Overlays",
    text: [
      "Owners colors nodes by faction. Loot Heatmap highlights rich zones. Threat Heatmap shows raid pressure. Distance Rings help with travel timing.",
      "Use overlays together to pick efficient expansion targets.",
    ],
  },
  nodeIntel: {
    title: "Node Intel",
    text: [
      "Most defense and loot values are hidden until you scout.",
      "Scouted intel lets you send better-sized forces and avoid bad fights.",
    ],
  },
  cityView: {
    title: "City View",
    text: [
      "Your settlement visual grows with field and building levels.",
      "Higher walls, HQ, barracks, and watchtowers become more elaborate and defensive-looking.",
    ],
  },
  manager: {
    title: "Village Manager",
    text: [
      "Bulk tools apply roles, templates, and autopilot across multiple villages to reduce micromanagement.",
      `Automation unlocks at ${MANAGER_UNLOCK_VILLAGES} owned villages.`,
    ],
  },
  templates: {
    title: "Build Templates & Autopilot",
    text: [
      "Templates define ordered upgrade priorities.",
      "Autopilot queues the next valid upgrade when a village queue is idle and resources allow it.",
    ],
  },
  shipments: {
    title: "Resource Shipments",
    text: [
      "Send resources between owned villages. ETA depends on village-to-village distance.",
      "Use manual sends or presets to redistribute economy from rich backline villages to frontline targets.",
    ],
  },
  aiThreat: {
    title: "Enemy Pressure",
    text: [
      "Rivals expand and launch attacks over time. Bandits also raid if ignored.",
      "Watchtower levels and scout presence improve early warning.",
    ],
  },
  peaceMode: {
    title: "Peace Mode",
    text: [
      "Peace Mode disables enemy attacks and expansion so you can test economy, templates, and UI flows safely.",
      "Turning it on also clears incoming enemy commands.",
    ],
  },
  saves: {
    title: "Saves / Export / Import",
    text: [
      "Autosave stores progress continuously. Named save slots let you keep multiple campaigns.",
      "Export and import JSON to back up or transfer game states.",
    ],
  },
};

const TUTORIAL_STEPS = [
  {
    title: "Welcome Commander",
    body: "Border Villages runs in real ticks. Build economy first, then project power. This tutorial walks the core loop in under a minute.",
    tab: "overview",
  },
  {
    title: "Read Your Village",
    body: "On Overview, check net food, build queue, training, and incoming threats. If food goes negative, troops desert over time.",
    tab: "overview",
  },
  {
    title: "Grow Economy",
    body: "In Fields & Buildings, queue Lumber, Quarry, Iron Mine, Farm, then Warehouse/Granary. Keep queue busy every tick.",
    tab: "fields",
  },
  {
    title: "Raise Troops",
    body: "In Barracks, train Spear/Sword early. Better units unlock with Barracks level. Troops cost resources now and upkeep every tick.",
    tab: "barracks",
  },
  {
    title: "Use The Big Map",
    body: "In Map, drag, zoom, scout targets, then raid/attack. Scout first to reveal defense and loot so you avoid bad engagements.",
    tab: "map",
  },
  {
    title: "Expand & Automate",
    body: `Capture villages to reach ${MANAGER_UNLOCK_VILLAGES}+ owned villages, then unlock Village Manager automation (roles/templates/autopilot). Shipments are available immediately.`,
    tab: "manager",
  },
  {
    title: "Threat Controls",
    body: "In Settings, tune speed, difficulty, and threat level. Use Peace Mode and debug ticks for fast simulation tests.",
    tab: "settings",
  },
];

const BALANCE = {
  fieldLevelExponent: 1.2,
  upgradeCostExponent: 1.35,
  hqBuildTimeReductionPerLevel: 0.02,
  hqBuildTimeReductionCap: 0.3,
  wallDefensePerLevel: 0.05,
  starvationDesertionFactor: 40,
  moralePenaltyMultiplier: 0.82,
  combatRandomMin: 0.92,
  combatRandomSpan: 0.16,
  trainBarracksReductionPerLevel: 0.025,
  trainBarracksReductionCap: 0.35,
  upgradePopGrowthPerLevel: 0.18,
};

function calcFieldProduction(baseProduction, level) {
  return Math.floor(baseProduction * Math.pow(Math.max(1, level), BALANCE.fieldLevelExponent));
}

function calcUpgradeCost(baseCost, targetLevel) {
  const factor = Math.pow(BALANCE.upgradeCostExponent, Math.max(0, targetLevel - 1));
  return {
    wood: Math.floor(baseCost.wood * factor),
    stone: Math.floor(baseCost.stone * factor),
    iron: Math.floor(baseCost.iron * factor),
    food: Math.floor(baseCost.food * factor),
  };
}

function calcUpgradeTicks(baseTicks, targetLevel, hqLevel) {
  const raw = baseTicks + targetLevel;
  const reduction = Math.min(BALANCE.hqBuildTimeReductionCap, hqLevel * BALANCE.hqBuildTimeReductionPerLevel);
  return Math.max(1, Math.ceil(raw * (1 - reduction)));
}

function calcUpgradePopulation(basePopCost, targetLevel) {
  const factor = 1 + Math.max(0, targetLevel - 1) * BALANCE.upgradePopGrowthPerLevel;
  return Math.max(1, Math.ceil(basePopCost * factor));
}

function calcWarehouseCap(level) {
  return Math.floor(850 + 500 * Math.pow(level, 1.15));
}

function calcGranaryCap(level) {
  return Math.floor(780 + 430 * Math.pow(level, 1.15));
}

function calcPopulationCap(farmLevel) {
  return Math.floor(85 + 35 * Math.pow(farmLevel, 1.24));
}

function calcTrainTicks(baseTrainTicks, barracksLevel) {
  const reduction = Math.min(
    BALANCE.trainBarracksReductionCap,
    barracksLevel * BALANCE.trainBarracksReductionPerLevel
  );
  return Math.max(1, Math.ceil(baseTrainTicks * (1 - reduction)));
}

function calcWallMultiplier(wallLevel) {
  return 1 + wallLevel * BALANCE.wallDefensePerLevel;
}

function calcMoraleMultiplier(village) {
  return village.resources.food < 0 ? BALANCE.moralePenaltyMultiplier : 1;
}

/* ===== END BALANCING FORMULAS ===== */

const STORAGE_KEYS = {
  autosave: "borderVillages:autosave",
  saves: "borderVillages:saves",
};

const RESOURCE_KEYS = ["wood", "stone", "iron", "food"];
const TROOP_KEYS = ["spear", "sword", "archer", "lightCav"];

const FIELD_DEFS = {
  lumber: {
    key: "lumber",
    name: "Lumber Camp",
    icon: "wood",
    baseProduction: 13,
    baseCost: { wood: 60, stone: 45, iron: 30, food: 0 },
    baseTicks: 2,
    basePop: 2,
  },
  quarry: {
    key: "quarry",
    name: "Quarry",
    icon: "stone",
    baseProduction: 12,
    baseCost: { wood: 55, stone: 50, iron: 25, food: 0 },
    baseTicks: 2,
    basePop: 2,
  },
  ironMine: {
    key: "ironMine",
    name: "Iron Mine",
    icon: "iron",
    baseProduction: 11,
    baseCost: { wood: 50, stone: 40, iron: 45, food: 0 },
    baseTicks: 2,
    basePop: 2,
  },
  farm: {
    key: "farm",
    name: "Farm",
    icon: "food",
    baseProduction: 16,
    baseCost: { wood: 55, stone: 35, iron: 25, food: 0 },
    baseTicks: 2,
    basePop: 1,
  },
};

const BUILDING_DEFS = {
  hq: {
    key: "hq",
    name: "Headquarters",
    icon: "hq",
    baseCost: { wood: 90, stone: 80, iron: 60, food: 0 },
    baseTicks: 3,
    basePop: 3,
  },
  warehouse: {
    key: "warehouse",
    name: "Warehouse",
    icon: "warehouse",
    baseCost: { wood: 80, stone: 85, iron: 50, food: 0 },
    baseTicks: 3,
    basePop: 2,
  },
  granary: {
    key: "granary",
    name: "Granary",
    icon: "granary",
    baseCost: { wood: 75, stone: 60, iron: 45, food: 0 },
    baseTicks: 3,
    basePop: 2,
  },
  barracks: {
    key: "barracks",
    name: "Barracks",
    icon: "barracks",
    baseCost: { wood: 110, stone: 75, iron: 90, food: 0 },
    baseTicks: 4,
    basePop: 3,
  },
  wall: {
    key: "wall",
    name: "Wall",
    icon: "wall",
    baseCost: { wood: 65, stone: 120, iron: 55, food: 0 },
    baseTicks: 3,
    basePop: 1,
  },
  watchtower: {
    key: "watchtower",
    name: "Watchtower",
    icon: "watchtower",
    baseCost: { wood: 85, stone: 95, iron: 70, food: 0 },
    baseTicks: 4,
    basePop: 2,
  },
};

const TROOP_DEFS = {
  spear: {
    key: "spear",
    name: "Spear",
    icon: "spear",
    unlockBarracks: 1,
    attack: 18,
    defense: 24,
    carry: 20,
    upkeep: 1,
    popCost: 1,
    baseTrainTicks: 2,
    cost: { wood: 45, stone: 35, iron: 20, food: 0 },
  },
  sword: {
    key: "sword",
    name: "Sword",
    icon: "sword",
    unlockBarracks: 2,
    attack: 14,
    defense: 38,
    carry: 15,
    upkeep: 1,
    popCost: 1,
    baseTrainTicks: 3,
    cost: { wood: 30, stone: 50, iron: 45, food: 0 },
  },
  archer: {
    key: "archer",
    name: "Archer",
    icon: "archer",
    unlockBarracks: 3,
    attack: 30,
    defense: 22,
    carry: 18,
    upkeep: 1,
    popCost: 1,
    baseTrainTicks: 3,
    cost: { wood: 55, stone: 30, iron: 40, food: 0 },
  },
  lightCav: {
    key: "lightCav",
    name: "Light Cavalry",
    icon: "lightCav",
    unlockBarracks: 4,
    attack: 54,
    defense: 30,
    carry: 65,
    upkeep: 3,
    popCost: 4,
    baseTrainTicks: 5,
    cost: { wood: 105, stone: 80, iron: 125, food: 0 },
  },
};

const FIELD_KEYS = Object.keys(FIELD_DEFS);
const BUILDING_KEYS = Object.keys(BUILDING_DEFS);

const NODE_LAYOUT = {
  "node-home": { x: 50, y: 52 },
  "node-neutral-1": { x: 33, y: 40 },
  "node-neutral-2": { x: 66, y: 36 },
  "node-neutral-3": { x: 76, y: 56 },
  "node-neutral-4": { x: 28, y: 68 },
  "node-neutral-5": { x: 58, y: 78 },
  "node-bandit-1": { x: 18, y: 28 },
  "node-bandit-2": { x: 84, y: 22 },
  "node-rival-1": { x: 88, y: 82 },
};

let gameState = null;
let tickTimerId = null;
let countdownTimerId = null;
let nextTickAt = Date.now();
let gameLoopRunning = false;

const uiState = {
  activeTab: "overview",
  selectedSaveSlotId: "",
  selectedStartSlotId: "",
  saveNameDraft: "",
  exportDraft: "",
  importDraft: "",
  mapTroopDraft: {},
  mapSearchDraft: "",
  managerSelectedVillageIds: {},
  managerTemplateDraft: "balanced",
  managerRoleDraft: "Capital",
  managerShipmentDraft: {},
  tutorialStepIndex: 0,
  mapDrag: {
    active: false,
    lastClientX: 0,
    lastClientY: 0,
  },
};

const els = {};

document.addEventListener("DOMContentLoaded", init);

function init() {
  cacheElements();
  bindStaticEvents();

  gameState = createInitialState();
  addReport("system", "A new frontier awaits. Your first village is ready.");
  renderAll();

  const autosave = loadAutosavePayload();
  if (autosave && validateGameStateShape(autosave.state).ok) {
    openStartModal();
  } else {
    beginLoop();
    saveAutosave();
  }
}

function cacheElements() {
  els.villageSelect = document.getElementById("villageSelect");
  els.resourceBar = document.getElementById("resourceBar");
  els.tickNumber = document.getElementById("tickNumber");
  els.tickCountdown = document.getElementById("tickCountdown");
  els.speedBadge = document.getElementById("speedBadge");
  els.populationBadge = document.getElementById("populationBadge");

  els.overviewContent = document.getElementById("overviewContent");
  els.fieldsContent = document.getElementById("fieldsContent");
  els.barracksContent = document.getElementById("barracksContent");
  els.mapContent = document.getElementById("mapContent");
  els.managerContent = document.getElementById("managerContent");
  els.reportsContent = document.getElementById("reportsContent");
  els.settingsContent = document.getElementById("settingsContent");

  els.startModal = document.getElementById("startModal");
  els.startSlotSelect = document.getElementById("startSlotSelect");

  els.combatModal = document.getElementById("combatModal");
  els.combatModalBody = document.getElementById("combatModalBody");
  els.infoModal = document.getElementById("infoModal");
  els.infoModalTitle = document.getElementById("infoModalTitle");
  els.infoModalBody = document.getElementById("infoModalBody");
  els.tutorialModal = document.getElementById("tutorialModal");
  els.tutorialTitle = document.getElementById("tutorialTitle");
  els.tutorialBody = document.getElementById("tutorialBody");
  els.tutorialStepBadge = document.getElementById("tutorialStepBadge");

  els.toast = document.getElementById("toast");
}

function bindStaticEvents() {
  document.querySelectorAll(".tab-button").forEach((button) => {
    button.addEventListener("click", () => setActiveTab(button.dataset.tab));
  });

  document.addEventListener("click", handleActionClick);
  document.addEventListener("input", handleInputChange);
  document.addEventListener("change", handleSelectChange);
  document.addEventListener("mousedown", handleMouseDown);
  window.addEventListener("mousemove", handleMouseMove);
  window.addEventListener("mouseup", handleMouseUp);
}

function handleActionClick(event) {
  if (event.target?.id === "infoModal") {
    closeInfoModal();
    return;
  }
  if (event.target?.id === "tutorialModal") {
    closeTutorialModal(false);
    return;
  }

  const button = event.target.closest("button[data-action]");
  if (!button) return;

  const action = button.dataset.action;

  if (action === "start-continue-autosave") {
    const autosave = loadAutosavePayload();
    if (!autosave || !validateGameStateShape(autosave.state).ok) {
      showToast("Autosave is missing or invalid.");
      return;
    }
    loadState(autosave.state);
    closeStartModal();
    showToast("Autosave loaded.");
    return;
  }

  if (action === "start-load-slot") {
    if (!uiState.selectedStartSlotId) {
      showToast("Select a slot first.");
      return;
    }
    const slot = getNamedSaves().find((s) => s.id === uiState.selectedStartSlotId);
    if (!slot) {
      showToast("Slot not found.");
      return;
    }
    const check = validateGameStateShape(slot.state);
    if (!check.ok) {
      showToast("Slot data is invalid.");
      return;
    }
    loadState(slot.state);
    closeStartModal();
    showToast(`Loaded slot: ${slot.name}`);
    return;
  }

  if (action === "start-new-game") {
    if (!window.confirm("Start a new game? This replaces the current in-memory state.")) {
      return;
    }
    gameState = createInitialState();
    addReport("system", "Fresh campaign started.");
    saveAutosave();
    closeStartModal();
    beginLoop();
    renderAll();
    return;
  }

  if (action === "close-combat-modal") {
    els.combatModal.classList.add("hidden");
    return;
  }

  if (action === "open-help") {
    openInfoModal(button.dataset.topic);
    return;
  }

  if (action === "close-info-modal") {
    closeInfoModal();
    return;
  }

  if (action === "start-tutorial" || action === "tutorial-start") {
    startTutorial(0);
    return;
  }

  if (action === "tutorial-prev") {
    advanceTutorial(-1);
    return;
  }

  if (action === "tutorial-next") {
    advanceTutorial(1);
    return;
  }

  if (action === "tutorial-close") {
    closeTutorialModal(false);
    return;
  }

  if (action === "tutorial-dismiss") {
    closeTutorialModal(true);
    return;
  }

  if (action === "enqueue-upgrade") {
    enqueueUpgrade(button.dataset.targetType, button.dataset.key);
    return;
  }

  if (action === "train-troop") {
    startTraining(button.dataset.troop);
    return;
  }

  if (action === "cancel-train") {
    cancelTraining();
    return;
  }

  if (action === "map-select-node") {
    gameState.selectedMapNodeId = button.dataset.nodeId;
    const node = findNodeById(gameState.selectedMapNodeId);
    if (node) {
      gameState.mapView.centerX = node.x;
      gameState.mapView.centerY = node.y;
    }
    renderActiveTab();
    return;
  }

  if (action === "map-scout") {
    dispatchMission("scout", gameState.selectedMapNodeId, createEmptyTroops());
    return;
  }

  if (action === "map-raid") {
    const troops = readMapTroopDraftForSelection();
    dispatchMission("raid", gameState.selectedMapNodeId, troops);
    return;
  }

  if (action === "map-attack") {
    const troops = readMapTroopDraftForSelection();
    dispatchMission("attack", gameState.selectedMapNodeId, troops);
    return;
  }

  if (action === "map-capture") {
    captureNode(gameState.selectedMapNodeId);
    return;
  }

  if (action === "map-explore-poi") {
    dispatchMission("explore", gameState.selectedMapNodeId, createEmptyTroops());
    return;
  }

  if (action === "map-zoom-in") {
    setMapZoom((gameState.mapView?.zoomIndex || 1) + 1);
    return;
  }

  if (action === "map-zoom-out") {
    setMapZoom((gameState.mapView?.zoomIndex || 1) - 1);
    return;
  }

  if (action === "map-toggle-overlay") {
    const key = button.dataset.overlay;
    toggleMapOverlay(key);
    return;
  }

  if (action === "map-center-home") {
    const home = findVillageById(gameState.homeVillageId);
    if (home?.worldCoord) {
      gameState.mapView.centerX = home.worldCoord.x;
      gameState.mapView.centerY = home.worldCoord.y;
      renderActiveTab();
    }
    return;
  }

  if (action === "map-jump-search") {
    jumpMapToQuery(uiState.mapSearchDraft);
    return;
  }

  if (action === "manager-select-all") {
    if (!isManagerUnlocked()) {
      showToast(`Village Manager unlocks at ${MANAGER_UNLOCK_VILLAGES} villages.`);
      return;
    }
    setManagerSelectionForAll(true);
    renderActiveTab();
    return;
  }

  if (action === "manager-clear-selection") {
    uiState.managerSelectedVillageIds = {};
    renderActiveTab();
    return;
  }

  if (action === "manager-apply-role") {
    applyRoleToSelectedVillages();
    return;
  }

  if (action === "manager-apply-template") {
    applyTemplateToSelectedVillages();
    return;
  }

  if (action === "manager-toggle-autopilot") {
    toggleAutopilotForSelectedVillages(button.dataset.mode === "on");
    return;
  }

  if (action === "manager-focus-village") {
    const village = findVillageById(button.dataset.villageId);
    if (!village) return;
    gameState.selectedVillageId = village.id;
    if (village.worldCoord) {
      gameState.mapView.centerX = village.worldCoord.x;
      gameState.mapView.centerY = village.worldCoord.y;
    }
    setActiveTab("map");
    return;
  }

  if (action === "shipment-send-manual") {
    sendManualShipment();
    return;
  }

  if (action === "shipment-send-surplus") {
    sendShipmentByPreset("surplus80");
    return;
  }

  if (action === "shipment-send-reserve") {
    sendShipmentByPreset("keepReserve");
    return;
  }

  if (action === "speed-set") {
    setSpeed(Number(button.dataset.speed));
    return;
  }

  if (action === "manual-tick") {
    runSingleTick(true);
    scheduleNextTick();
    return;
  }

  if (action === "debug-sim-ticks") {
    const amount = clampInt(button.dataset.amount, 1, 10000);
    simulateTicks(amount);
    scheduleNextTick();
    return;
  }

  if (action === "save-new-slot") {
    saveAsNewSlot();
    return;
  }

  if (action === "save-overwrite-slot") {
    overwriteSlot();
    return;
  }

  if (action === "save-load-slot") {
    loadSelectedSlot();
    return;
  }

  if (action === "save-delete-slot") {
    deleteSelectedSlot();
    return;
  }

  if (action === "save-export-slot") {
    exportSelectedSlot();
    return;
  }

  if (action === "save-export-autosave") {
    exportAutosave();
    return;
  }

  if (action === "copy-export") {
    copyExportText();
    return;
  }

  if (action === "import-load") {
    importFromText();
    return;
  }

  if (action === "settings-new-game") {
    if (!window.confirm("Start new game and keep named save slots?")) return;
    gameState = createInitialState();
    addReport("system", "New game started from Settings.");
    saveAutosave();
    beginLoop();
    renderAll();
    return;
  }

  if (action === "settings-reset-all") {
    if (!window.confirm("Delete autosave and all named save slots?")) return;
    localStorage.removeItem(STORAGE_KEYS.autosave);
    localStorage.removeItem(STORAGE_KEYS.saves);
    uiState.selectedSaveSlotId = "";
    uiState.exportDraft = "";
    uiState.importDraft = "";
    gameState = createInitialState();
    addReport("system", "All saves reset. Fresh game created.");
    saveAutosave();
    beginLoop();
    renderAll();
    showToast("All saves cleared.");
  }
}

function handleInputChange(event) {
  const target = event.target;

  if (target.id === "saveNameInput") {
    uiState.saveNameDraft = target.value;
    return;
  }

  if (target.id === "exportArea") {
    uiState.exportDraft = target.value;
    return;
  }

  if (target.id === "importArea") {
    uiState.importDraft = target.value;
    return;
  }

  if (target.id === "mapSearchInput") {
    uiState.mapSearchDraft = target.value;
    return;
  }

  if (target.classList.contains("manager-village-check")) {
    const villageId = target.dataset.villageId;
    if (villageId) {
      uiState.managerSelectedVillageIds[villageId] = Boolean(target.checked);
    }
    return;
  }

  if (target.id === "threatSlider") {
    gameState.settings.threatLevel = clampInt(target.value, 0, 100);
    const valueEl = document.getElementById("threatSliderValue");
    if (valueEl) valueEl.textContent = String(gameState.settings.threatLevel);
    saveAutosave();
    return;
  }

  if (target.classList.contains("map-send-input")) {
    const troopKey = target.dataset.troop;
    setMapDraftValue(getMapDraftKey(), troopKey, target.value);
  }
}

function handleSelectChange(event) {
  const target = event.target;

  if (target.id === "villageSelect") {
    gameState.selectedVillageId = target.value;
    renderAll();
    return;
  }

  if (target.id === "saveSlotSelect") {
    uiState.selectedSaveSlotId = target.value;
    return;
  }

  if (target.id === "startSlotSelect") {
    uiState.selectedStartSlotId = target.value;
    return;
  }

  if (target.id === "difficultySelect") {
    gameState.settings.difficulty = ["Easy", "Normal", "Hard"].includes(target.value) ? target.value : "Normal";
    saveAutosave();
    renderActiveTab();
    return;
  }

  if (target.id === "managerTemplateSelect") {
    uiState.managerTemplateDraft = target.value;
    return;
  }

  if (target.id === "managerRoleSelect") {
    uiState.managerRoleDraft = target.value;
    return;
  }

  if (target.id === "peaceModeToggle") {
    const enabled = Boolean(target.checked);
    gameState.settings.peaceMode = enabled;

    if (enabled && Array.isArray(gameState.enemyCommands) && gameState.enemyCommands.length) {
      const cleared = gameState.enemyCommands.length;
      gameState.enemyCommands = [];
      addReport(
        "system",
        `Peace Mode enabled. ${cleared} incoming enemy command${cleared === 1 ? "" : "s"} cancelled.`
      );
    } else {
      addReport("system", `Peace Mode ${enabled ? "enabled" : "disabled"}.`);
    }

    saveAutosave();
    renderAll();
    return;
  }

  if (target.id === "disableEventsToggle") {
    gameState.settings.disableRandomEvents = Boolean(target.checked);
    saveAutosave();
    return;
  }

  if (target.id === "shipmentFromSelect" || target.id === "shipmentToSelect") {
    uiState.managerShipmentDraft = {
      ...(uiState.managerShipmentDraft || {}),
      [target.id]: target.value,
    };
    return;
  }
}

function setActiveTab(tab) {
  if (!tab || uiState.activeTab === tab) return;
  uiState.activeTab = tab;

  document.querySelectorAll(".tab-button").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.tab === tab);
  });
  document.querySelectorAll(".tab-panel").forEach((panel) => {
    panel.classList.toggle("active", panel.id === `tab-${tab}`);
  });

  renderActiveTab();
}

function handleMouseDown(event) {
  const viewport = event.target.closest("#worldMapViewport");
  if (!viewport) return;
  if (event.target.closest(".world-node")) return;

  uiState.mapDrag.active = true;
  uiState.mapDrag.lastClientX = event.clientX;
  uiState.mapDrag.lastClientY = event.clientY;
  viewport.classList.add("dragging");
  event.preventDefault();
}

function handleMouseMove(event) {
  if (!uiState.mapDrag.active) return;
  if (!gameState?.mapView) return;

  const level = MAP_ZOOM_LEVELS[gameState.mapView.zoomIndex] || MAP_ZOOM_LEVELS[1];
  const dx = event.clientX - uiState.mapDrag.lastClientX;
  const dy = event.clientY - uiState.mapDrag.lastClientY;

  uiState.mapDrag.lastClientX = event.clientX;
  uiState.mapDrag.lastClientY = event.clientY;

  gameState.mapView.centerX = clamp(gameState.mapView.centerX - dx / level.tile, WORLD_CONFIG.minCoord, WORLD_CONFIG.maxCoord);
  gameState.mapView.centerY = clamp(gameState.mapView.centerY - dy / level.tile, WORLD_CONFIG.minCoord, WORLD_CONFIG.maxCoord);

  if (uiState.activeTab === "map") {
    renderMapViewportLayers();
  }
}

function handleMouseUp() {
  if (!uiState.mapDrag.active) return;
  uiState.mapDrag.active = false;
  const viewport = document.getElementById("worldMapViewport");
  if (viewport) viewport.classList.remove("dragging");
  if (gameState) saveAutosave();
}

function beginLoop() {
  gameLoopRunning = true;
  scheduleNextTick();
  if (countdownTimerId) clearInterval(countdownTimerId);
  countdownTimerId = setInterval(updateTickCountdown, 250);
  updateTickCountdown();
}

function stopLoop() {
  gameLoopRunning = false;
  if (tickTimerId) {
    clearTimeout(tickTimerId);
    tickTimerId = null;
  }
  if (countdownTimerId) {
    clearInterval(countdownTimerId);
    countdownTimerId = null;
  }
  els.tickCountdown.textContent = "--";
}

function scheduleNextTick() {
  if (!gameLoopRunning) return;
  if (tickTimerId) clearTimeout(tickTimerId);

  const interval = getTickIntervalMs();
  nextTickAt = Date.now() + interval;
  tickTimerId = setTimeout(() => {
    runSingleTick(false);
    scheduleNextTick();
  }, interval);
}

function updateTickCountdown() {
  if (!gameLoopRunning) {
    els.tickCountdown.textContent = "--";
    return;
  }
  const ms = Math.max(0, nextTickAt - Date.now());
  els.tickCountdown.textContent = `${(ms / 1000).toFixed(1)}s`;
}

function getTickIntervalMs() {
  const speed = gameState?.settings?.speedMultiplier || 1;
  return Math.round(BASE_TICK_MS / speed);
}

function setSpeed(speed) {
  if (!SPEED_OPTIONS.includes(speed)) return;
  gameState.settings.speedMultiplier = speed;
  scheduleNextTick();
  renderAll();
  saveAutosave();
}

function runSingleTick(isManualTick, options = {}) {
  if (!gameState) return;
  const skipRender = Boolean(options.skipRender);
  const skipSave = Boolean(options.skipSave);

  gameState.tickNumber += 1;

  for (const village of gameState.villages) {
    refreshVillageDerived(village);
    applyVillageProduction(village);
    processBuildQueue(village);
    processTemplateAutopilot(village);
    processTrainingQueue(village);
    processStarvation(village);
  }

  processMissions();
  processShipments();
  processEnemyCommands();
  processEnemyAI();

  if (!skipSave && gameState.tickNumber % AUTOSAVE_EVERY_TICKS === 0) {
    saveAutosave();
  }

  if (!skipRender) {
    renderAll();
  }

  if (isManualTick) {
    showToast("Manual tick executed.");
  }
}

function simulateTicks(amount) {
  const ticks = clampInt(amount, 1, 10000);
  for (let i = 0; i < ticks; i += 1) {
    runSingleTick(false, { skipRender: true, skipSave: true });
  }
  saveAutosave();
  renderAll();
  showToast(`Simulated ${ticks} tick${ticks === 1 ? "" : "s"}.`);
}

function applyVillageProduction(village) {
  const production = getVillageProductionPerTick(village);
  village.resources.wood += production.wood;
  village.resources.stone += production.stone;
  village.resources.iron += production.iron;

  const upkeep = getTroopUpkeep(village.troops);
  village.resources.food += production.food - upkeep;

  clampResourcesToCaps(village);
}

function processBuildQueue(village) {
  if (!village.buildQueue.length) return;

  const active = village.buildQueue[0];
  active.remainingTicks -= 1;
  if (active.remainingTicks > 0) return;

  if (active.targetType === "field") {
    village.fields[active.key] = Math.max(village.fields[active.key], active.targetLevel);
  } else {
    village.buildings[active.key] = Math.max(village.buildings[active.key], active.targetLevel);
  }

  village.buildQueue.shift();
  refreshVillageDerived(village);
  addReport(
    "build",
    `${village.name}: ${getUpgradeDisplayName(active.targetType, active.key)} reached level ${active.targetLevel}.`
  );
}

function processTrainingQueue(village) {
  const job = village.trainQueue;
  if (!job) return;

  job.progressTicks -= 1;
  if (job.progressTicks > 0) return;

  village.troops[job.troopType] += 1;
  job.amountRemaining -= 1;

  if (job.amountRemaining <= 0) {
    addReport("train", `${village.name}: Training completed (${TROOP_DEFS[job.troopType].name} x${job.amountTotal}).`);
    village.trainQueue = null;
  } else {
    job.progressTicks = job.ticksPerUnit;
  }
}

function processStarvation(village) {
  if (village.resources.food >= 0) return;

  let deserters = Math.max(1, Math.ceil(Math.abs(village.resources.food) / BALANCE.starvationDesertionFactor));
  const troopOrder = TROOP_KEYS.slice().sort((a, b) => TROOP_DEFS[b].upkeep - TROOP_DEFS[a].upkeep);

  const lost = createEmptyTroops();
  for (const troop of troopOrder) {
    if (deserters <= 0) break;
    const available = village.troops[troop];
    if (!available) continue;

    const lose = Math.min(available, deserters);
    village.troops[troop] -= lose;
    lost[troop] += lose;
    village.populationUsed = Math.max(0, village.populationUsed - lose * TROOP_DEFS[troop].popCost);
    deserters -= lose;
  }

  const lostTotal = TROOP_KEYS.reduce((sum, key) => sum + lost[key], 0);
  if (lostTotal > 0) {
    village.resources.food = Math.min(0, village.resources.food + lostTotal * 10);
    addReport(
      "morale",
      `${village.name}: Starvation caused desertion (${formatTroops(lost)}).`
    );
  }
}

function processTemplateAutopilot(village) {
  if (!isManagerUnlocked()) return;
  if (!village.templateAutopilot) return;
  if (!village.templateId) return;
  if (village.buildQueue.length) return;

  const template = TEMPLATE_PRESETS[village.templateId];
  if (!template) return;

  for (const step of template.priorities) {
    const group = step.targetType === "field" ? village.fields : village.buildings;
    const currentLevel = group[step.key] || 0;
    const queuedCount = village.buildQueue.filter((job) => job.targetType === step.targetType && job.key === step.key).length;
    const effectiveLevel = currentLevel + queuedCount;

    if (step.maxLevel !== undefined && effectiveLevel >= step.maxLevel) continue;

    const result = queueUpgradeForVillage(village, step.targetType, step.key, {
      silent: true,
      source: "autopilot",
    });
    if (result.ok) {
      return;
    }
  }
}

function processShipments() {
  if (!Array.isArray(gameState.shipments)) return;

  for (let i = gameState.shipments.length - 1; i >= 0; i -= 1) {
    const shipment = gameState.shipments[i];
    shipment.remainingTicks -= 1;
    if (shipment.remainingTicks > 0) continue;

    const targetVillage = findVillageById(shipment.toVillageId);
    if (targetVillage) {
      for (const resource of RESOURCE_KEYS) {
        targetVillage.resources[resource] += shipment.resources[resource] || 0;
      }
      clampResourcesToCaps(targetVillage);
      addReport(
        "shipment",
        `Shipment arrived at ${targetVillage.name}: ${formatResources(shipment.resources)}.`
      );
    }

    gameState.shipments.splice(i, 1);
  }
}

function processEnemyCommands() {
  if (!Array.isArray(gameState.enemyCommands)) return;
  if (gameState.settings.peaceMode) {
    if (gameState.enemyCommands.length) {
      gameState.enemyCommands = [];
    }
    return;
  }

  for (let i = gameState.enemyCommands.length - 1; i >= 0; i -= 1) {
    const command = gameState.enemyCommands[i];
    command.remainingTicks -= 1;
    if (command.remainingTicks > 0) continue;

    resolveEnemyCommand(command);
    gameState.enemyCommands.splice(i, 1);
  }
}

function processEnemyAI() {
  if (!gameState.ai) return;

  const settings = gameState.settings;
  if (settings.peaceMode) return;

  const ai = gameState.ai;
  const threatScale = 0.5 + (settings.threatLevel || 50) / 100;
  ai.tension = clamp(
    ai.tension + AI_CONFIG.baseTensionGain * threatScale + (ai.banditPressure || 0) * 0.003,
    0,
    300
  );

  const difficulty = settings.difficulty || "Normal";
  const rivalInterval = Math.max(5, Math.floor(AI_CONFIG.rivalAttackInterval[difficulty] / threatScale));
  const expansionInterval = Math.max(8, Math.floor(AI_CONFIG.rivalExpansionInterval[difficulty] / threatScale));
  const banditInterval = Math.max(6, Math.floor(AI_CONFIG.banditRaidInterval[difficulty] / threatScale));
  const waveInterval = Math.max(12, Math.floor(AI_CONFIG.waveCooldown[difficulty] / threatScale));

  if (gameState.tickNumber - ai.lastRivalAttackTick >= rivalInterval) {
    scheduleRivalAttack(false);
    ai.lastRivalAttackTick = gameState.tickNumber;
  }

  if (gameState.tickNumber - ai.lastExpansionTick >= expansionInterval) {
    scheduleRivalExpansion();
    ai.lastExpansionTick = gameState.tickNumber;
  }

  if (gameState.tickNumber - ai.lastBanditRaidTick >= banditInterval) {
    scheduleBanditRaid();
    ai.lastBanditRaidTick = gameState.tickNumber;
  }

  if (!settings.disableRandomEvents && ai.tension > 65 && gameState.tickNumber - ai.lastWaveTick >= waveInterval) {
    const spawned = scheduleRivalAttack(true);
    if (spawned) {
      ai.lastWaveTick = gameState.tickNumber;
      addReport("warning", "Enemy wave detected: multiple rival attacks are incoming.");
    }
  }
}

function processMissions() {
  for (let i = gameState.missions.length - 1; i >= 0; i -= 1) {
    const mission = gameState.missions[i];
    mission.remainingTicks -= 1;

    if (mission.remainingTicks > 0) continue;

    if (mission.phase === "outbound") {
      resolveOutboundMission(mission);
    } else {
      resolveReturnMission(mission, i);
    }
  }
}

function resolveOutboundMission(mission) {
  const village = findVillageById(mission.fromVillageId);
  const node = findNodeById(mission.nodeId);
  if (!village || !node) {
    mission.phase = "return";
    mission.remainingTicks = 0;
    return;
  }

  if (mission.actionType === "scout") {
    gameState.discoveredIntel[node.id] = {
      scoutedAtTick: gameState.tickNumber,
      defenseBase: node.defenseBase,
      lootProfile: deepClone(node.lootProfile),
      owner: node.owner,
      type: node.type,
    };
    addReport("scout", `${village.name}: Scouts revealed intel for ${node.name}.`);

    mission.phase = "return";
    mission.remainingTicks = mission.distance;
    return;
  }

  if (mission.actionType === "explore") {
    const result = resolvePoiExplore(village, node);
    mission.loot = result.loot;
    mission.phase = "return";
    mission.remainingTicks = mission.distance;
    return;
  }

  const combat = resolveCombat(village, node, mission.actionType, mission.sentTroops);

  mission.combat = combat;
  mission.returningTroops = combat.survivors;
  mission.loot = combat.loot;
  mission.phase = "return";
  mission.remainingTicks = mission.distance;

  if (mission.actionType === "attack") {
    if (combat.won) {
      gameState.lastAttackWins[node.id] = {
        tick: gameState.tickNumber,
        fromVillageId: village.id,
      };
    } else {
      delete gameState.lastAttackWins[node.id];
    }
  }

  addReport(
    "combat",
    `${village.name}: ${capitalize(mission.actionType)} on ${node.name} ${combat.won ? "succeeded" : "failed"}.`
  );

  openCombatModal({
    actionType: mission.actionType,
    nodeName: node.name,
    won: combat.won,
    casualties: combat.casualties,
    loot: combat.loot,
    captureAvailable: mission.actionType === "attack" && combat.won && canCaptureNode(node.id),
  });
}

function resolveReturnMission(mission, missionIndex) {
  const village = findVillageById(mission.fromVillageId);
  if (!village) {
    gameState.missions.splice(missionIndex, 1);
    return;
  }

  for (const troop of TROOP_KEYS) {
    village.troops[troop] += mission.returningTroops[troop] || 0;
  }

  if (mission.loot) {
    for (const resource of RESOURCE_KEYS) {
      village.resources[resource] += mission.loot[resource] || 0;
    }
    clampResourcesToCaps(village);
  }

  const node = findNodeById(mission.nodeId);
  if (mission.actionType === "scout") {
    addReport("scout", `${village.name}: Scouts returned from ${node ? node.name : "unknown destination"}.`);
  } else {
    const lootText = mission.loot ? formatResources(mission.loot) : "none";
    addReport(
      "mission",
      `${village.name}: Troops returned from ${node ? node.name : "battle"}. Loot: ${lootText}.`
    );
  }

  gameState.missions.splice(missionIndex, 1);
}

function resolvePoiExplore(village, node) {
  const loot = createEmptyResources();
  const alreadyVisited = Boolean(node.poiVisited);
  if (alreadyVisited) {
    addReport("poi", `${village.name}: ${node.name} had already been explored.`);
    return { loot };
  }

  const base = Math.max(80, Math.floor(node.defenseBase * 2.4));
  loot.wood = base + Math.floor(seededRandom(hashString(node.id) + gameState.tickNumber) * 80);
  loot.stone = base + Math.floor(seededRandom(hashString(node.id) + gameState.tickNumber + 9) * 80);
  loot.iron = base + Math.floor(seededRandom(hashString(node.id) + gameState.tickNumber + 21) * 80);
  loot.food = Math.floor(base * 0.75);

  const bonusText =
    node.type === "shrine"
      ? "Morale rises; rival tension drops slightly."
      : "Ancient stores recovered for your villages.";

  if (node.type === "shrine") {
    gameState.ai.tension = Math.max(0, gameState.ai.tension - 8);
  }

  setWorldNodeOverride(node.id, {
    poiVisited: true,
    owner: node.owner,
  });

  addReport(
    "poi",
    `${village.name}: Explored ${node.name} at (${node.x}|${node.y}). ${bonusText} Loot found: ${formatResources(loot)}.`
  );
  return { loot };
}

function resolveCombat(village, node, actionType, sentTroops) {
  const morale = calcMoraleMultiplier(village);
  const defenderGarrison = deriveNodeGarrison(node);

  let attackerPower = 0;
  let defenderPower = node.defenseBase;

  for (const troop of TROOP_KEYS) {
    attackerPower += (sentTroops[troop] || 0) * TROOP_DEFS[troop].attack;
    defenderPower += (defenderGarrison[troop] || 0) * TROOP_DEFS[troop].defense;
  }

  if (node.type === "village") {
    defenderPower *= calcWallMultiplier(node.wallLevel || 0);
  }

  const seedBase = gameState.tickNumber + hashString(node.id);
  const randomnessEnabled = !gameState.settings.disableRandomEvents;
  const attackerRand = randomnessEnabled
    ? BALANCE.combatRandomMin + seededRandom(seedBase + 13) * BALANCE.combatRandomSpan
    : 1;
  const defenderRand = randomnessEnabled
    ? BALANCE.combatRandomMin + seededRandom(seedBase + 97) * BALANCE.combatRandomSpan
    : 1;

  attackerPower = attackerPower * attackerRand * morale;
  defenderPower = defenderPower * defenderRand;

  const won = attackerPower >= defenderPower;
  const ratio = defenderPower / Math.max(1, attackerPower + defenderPower);

  let casualtyFactor;
  if (won) {
    casualtyFactor = clamp(ratio * (actionType === "raid" ? 0.7 : 0.9), 0.05, 0.9);
  } else {
    casualtyFactor = clamp(0.58 + ratio * 0.35, 0.4, 1);
  }

  const casualties = createEmptyTroops();
  const survivors = createEmptyTroops();

  for (const troop of TROOP_KEYS) {
    const count = sentTroops[troop] || 0;
    if (!count) continue;

    const variance = randomnessEnabled ? 0.9 + seededRandom(seedBase + hashString(troop)) * 0.2 : 1;
    const dead = Math.min(count, Math.floor(count * casualtyFactor * variance));

    casualties[troop] = dead;
    survivors[troop] = count - dead;
    village.populationUsed = Math.max(0, village.populationUsed - dead * TROOP_DEFS[troop].popCost);
  }

  const loot = won ? calculateLoot(node, survivors, actionType) : createEmptyResources();

  if (won && node.owner === "bandit" && gameState.ai) {
    gameState.ai.banditPressure = Math.max(0, gameState.ai.banditPressure - 5);
    gameState.ai.lastBanditClearedTick = gameState.tickNumber;
  }

  return {
    won,
    casualties,
    survivors,
    loot,
  };
}

function calculateLoot(node, survivors, actionType) {
  const loot = createEmptyResources();

  let carry = 0;
  for (const troop of TROOP_KEYS) {
    carry += (survivors[troop] || 0) * TROOP_DEFS[troop].carry;
  }
  if (carry <= 0) return loot;

  // Raids are intentionally faster but less efficient than full attacks.
  if (actionType === "raid") {
    carry = Math.floor(carry * 0.85);
  }

  const profile = node.lootProfile;
  const totalProfile = RESOURCE_KEYS.reduce((sum, key) => sum + profile[key], 0);
  if (!totalProfile) return loot;

  let remainingCarry = carry;
  for (const resource of RESOURCE_KEYS) {
    const desired = Math.floor((profile[resource] / totalProfile) * carry);
    const take = Math.min(profile[resource], desired, remainingCarry);
    loot[resource] = Math.max(0, take);
    remainingCarry -= take;
  }

  for (const resource of RESOURCE_KEYS) {
    if (remainingCarry <= 0) break;
    const extra = Math.min(profile[resource] - loot[resource], remainingCarry);
    if (extra > 0) {
      loot[resource] += extra;
      remainingCarry -= extra;
    }
  }

  return loot;
}

function deriveNodeGarrison(node) {
  const scale = Math.max(1, Math.floor(node.defenseBase / 28));

  if (node.type === "ruins" || node.type === "shrine") {
    return {
      spear: scale * 2,
      sword: scale,
      archer: scale * 2,
      lightCav: 0,
    };
  }

  if (node.type === "banditCamp") {
    return {
      spear: scale * 5,
      sword: scale * 2,
      archer: scale * 3,
      lightCav: Math.floor(scale * 0.5),
    };
  }

  if (node.owner === "rival") {
    return {
      spear: scale * 7,
      sword: scale * 5,
      archer: scale * 5,
      lightCav: Math.floor(scale * 1.1),
    };
  }

  if (node.owner === "neutral") {
    return {
      spear: scale * 4,
      sword: scale * 3,
      archer: scale * 2,
      lightCav: Math.floor(scale * 0.4),
    };
  }

  return createEmptyTroops();
}

function enqueueUpgrade(targetType, key) {
  const village = getSelectedVillage();
  if (!village) return;

  const result = queueUpgradeForVillage(village, targetType, key);
  if (!result.ok) {
    showToast(result.message || "Cannot queue that upgrade.");
    return;
  }

  saveAutosave();
  renderAll();
}

function queueUpgradeForVillage(village, targetType, key, options = {}) {
  const silent = Boolean(options.silent);
  const source = options.source || "manual";
  const queueLimit = getBuildQueueLimit(village);
  if (village.buildQueue.length >= queueLimit) {
    return { ok: false, message: `Build queue full (${queueLimit} slot${queueLimit > 1 ? "s" : ""}).` };
  }

  const defs = targetType === "field" ? FIELD_DEFS : BUILDING_DEFS;
  const group = targetType === "field" ? village.fields : village.buildings;
  const def = defs[key];
  if (!def) {
    return { ok: false, message: "Unknown upgrade target." };
  }

  const queuedSame = village.buildQueue.filter((j) => j.targetType === targetType && j.key === key).length;
  const targetLevel = (group[key] || 0) + queuedSame + 1;

  const cost = calcUpgradeCost(def.baseCost, targetLevel);
  const ticks = calcUpgradeTicks(def.baseTicks, targetLevel, village.buildings.hq);
  const pop = calcUpgradePopulation(def.basePop, targetLevel);

  if (!canAfford(village.resources, cost)) {
    return { ok: false, message: "Not enough resources." };
  }

  if (village.populationUsed + pop > village.populationCap) {
    return { ok: false, message: "Population cap reached. Upgrade Farm first." };
  }

  spendResources(village.resources, cost);
  village.populationUsed += pop;

  village.buildQueue.push({
    id: createId("build"),
    targetType,
    key,
    targetLevel,
    remainingTicks: ticks,
    totalTicks: ticks,
    popReserved: pop,
  });

  if (!silent) {
    addReport(
      "build",
      `${village.name}: Queued ${def.name} level ${targetLevel} (${ticks} ticks).`
    );
  } else if (source === "autopilot") {
    addReport("build", `${village.name}: Autopilot queued ${def.name} level ${targetLevel}.`);
  }

  return { ok: true };
}

function startTraining(troopKey) {
  const village = getSelectedVillage();
  if (!village) return;

  const troopDef = TROOP_DEFS[troopKey];
  if (!troopDef) return;

  if (village.trainQueue) {
    showToast("Training queue already active.");
    return;
  }

  if (village.buildings.barracks < troopDef.unlockBarracks) {
    showToast(`${troopDef.name} unlocks at Barracks level ${troopDef.unlockBarracks}.`);
    return;
  }

  const input = document.getElementById(`trainAmount-${troopKey}`);
  const amount = clampInt(input ? input.value : 0, 0, 100000);
  if (amount <= 0) {
    showToast("Enter a training amount greater than 0.");
    return;
  }

  const totalCost = multiplyResourceCost(troopDef.cost, amount);
  const totalPop = troopDef.popCost * amount;

  if (!canAfford(village.resources, totalCost)) {
    showToast("Not enough resources.");
    return;
  }
  if (village.populationUsed + totalPop > village.populationCap) {
    showToast("Not enough population capacity.");
    return;
  }

  spendResources(village.resources, totalCost);
  village.populationUsed += totalPop;

  const ticksPerUnit = calcTrainTicks(troopDef.baseTrainTicks, village.buildings.barracks);
  village.trainQueue = {
    id: createId("train"),
    troopType: troopKey,
    amountTotal: amount,
    amountRemaining: amount,
    ticksPerUnit,
    progressTicks: ticksPerUnit,
  };

  addReport("train", `${village.name}: Training queued (${troopDef.name} x${amount}).`);
  saveAutosave();
  renderAll();
}

function cancelTraining() {
  const village = getSelectedVillage();
  if (!village || !village.trainQueue) return;

  const job = village.trainQueue;
  const troopDef = TROOP_DEFS[job.troopType];
  const refundFactor = 0.75;

  const refund = multiplyResourceCost(troopDef.cost, Math.floor(job.amountRemaining * refundFactor));
  for (const resource of RESOURCE_KEYS) {
    village.resources[resource] += refund[resource];
  }
  village.populationUsed = Math.max(0, village.populationUsed - troopDef.popCost * job.amountRemaining);
  village.trainQueue = null;

  clampResourcesToCaps(village);
  addReport("train", `${village.name}: Training cancelled. Partial refund granted.`);
  saveAutosave();
  renderAll();
}

function dispatchMission(actionType, nodeId, troops) {
  const village = getSelectedVillage();
  const node = findNodeById(nodeId);
  if (!village || !node) return;

  if (node.owner === "player" && actionType !== "scout") {
    showToast("You already own this village.");
    return;
  }

  if (node.type === "ruins" || node.type === "shrine") {
    if (actionType !== "explore" && actionType !== "scout") {
      showToast("This special POI can only be Scouted or Explored.");
      return;
    }
  }

  if (actionType === "explore" && !(node.type === "ruins" || node.type === "shrine")) {
    showToast("Explore can only target Ruins or Shrines.");
    return;
  }

  if (actionType === "raid" || actionType === "attack") {
    const totalSent = TROOP_KEYS.reduce((sum, key) => sum + (troops[key] || 0), 0);
    if (totalSent <= 0) {
      showToast("Select troops to send.");
      return;
    }

    for (const troop of TROOP_KEYS) {
      if (troops[troop] > village.troops[troop]) {
        showToast("Cannot send more troops than stationed.");
        return;
      }
    }

    for (const troop of TROOP_KEYS) {
      village.troops[troop] -= troops[troop] || 0;
    }
  }

  const fromCoord = village.worldCoord || { x: 500, y: 500 };
  const toCoord = { x: node.x, y: node.y };
  const distance = calcDistanceTicksBetweenCoords(fromCoord, toCoord);
  const sent = actionType === "scout" || actionType === "explore" ? createEmptyTroops() : deepClone(troops);

  const mission = {
    id: createId("mission"),
    actionType,
    nodeId: node.id,
    fromVillageId: village.id,
    sentTroops: sent,
    returningTroops: createEmptyTroops(),
    loot: createEmptyResources(),
    phase: "outbound",
    distance,
    remainingTicks: distance,
    launchedAtTick: gameState.tickNumber,
  };

  gameState.missions.push(mission);

  const launchText =
    actionType === "scout"
      ? `${village.name}: Scouts sent to ${node.name} (${node.x}|${node.y}) (${distance} ticks).`
      : actionType === "explore"
        ? `${village.name}: Expedition sent to explore ${node.name} (${distance} ticks).`
        : `${village.name}: ${capitalize(actionType)} force sent to ${node.name} (${node.x}|${node.y}) (${distance} ticks).`;
  addReport("mission", launchText);

  saveAutosave();
  renderAll();
}

function captureNode(nodeId) {
  const node = findNodeById(nodeId);
  if (!node) return;

  if (!canCaptureNode(nodeId)) {
    showToast("Capture unavailable. Win an attack here and ensure HQ >= 3.");
    return;
  }

  const newVillageId = createId("village");
  const villageCountBefore = gameState.villages.length;
  const newVillage = createCapturedVillage(newVillageId, node.name);
  newVillage.worldCoord = { x: node.x, y: node.y };
  newVillage.role = "Forward Base";
  newVillage.templateId = "frontline";
  newVillage.templateAutopilot = false;

  gameState.villages.push(newVillage);
  setWorldNodeOverride(node.id, {
    owner: "player",
    linkedVillageId: newVillageId,
    wallLevel: Math.max(1, node.wallLevel || 1),
    name: node.name,
  });

  gameState.selectedVillageId = newVillageId;
  delete gameState.lastAttackWins[nodeId];

  addReport("capture", `${node.name} has been captured and now flies your banner.`);
  if (villageCountBefore < MANAGER_UNLOCK_VILLAGES && gameState.villages.length >= MANAGER_UNLOCK_VILLAGES) {
    addReport("system", "Village Manager automation unlocked.");
    showToast("Village Manager automation unlocked.");
  }
  saveAutosave();
  renderAll();
  showToast(`${node.name} captured.`);
}

function canCaptureNode(nodeId) {
  const node = findNodeById(nodeId);
  if (!node || node.type !== "village" || node.owner === "player") return false;

  const lastWin = gameState.lastAttackWins[nodeId];
  if (!lastWin) return false;

  const home = findVillageById(gameState.homeVillageId);
  if (!home) return false;

  return home.buildings.hq >= 3;
}

function openCombatModal(result) {
  const lootText = formatResources(result.loot);
  const casualtiesText = formatTroops(result.casualties);

  els.combatModalBody.innerHTML = `
    <div class="kpi">
      <small>Target</small>
      <strong>${escapeHtml(result.nodeName)}</strong>
    </div>
    <div class="kpi">
      <small>Action</small>
      <strong>${capitalize(result.actionType)}</strong>
    </div>
    <div class="kpi">
      <small>Outcome</small>
      <strong>${result.won ? "Victory" : "Defeat"}</strong>
    </div>
    <div class="kpi">
      <small>Casualties</small>
      <strong>${escapeHtml(casualtiesText)}</strong>
    </div>
    <div class="kpi">
      <small>Loot</small>
      <strong>${escapeHtml(lootText)}</strong>
    </div>
    <div class="kpi">
      <small>Capture</small>
      <strong>${result.captureAvailable ? "Capture Available" : "Not Available"}</strong>
    </div>
  `;

  els.combatModal.classList.remove("hidden");
}

function openStartModal() {
  stopLoop();
  refreshStartSlotSelect();
  els.startModal.classList.remove("hidden");
}

function closeStartModal() {
  els.startModal.classList.add("hidden");
}

function helpButton(topicKey, label = "Info") {
  if (!topicKey) return "";
  return `<button type="button" class="info-btn" data-action="open-help" data-topic="${escapeHtmlAttr(
    topicKey
  )}" title="${escapeHtmlAttr(label)}" aria-label="${escapeHtmlAttr(label)}">i</button>`;
}

function openInfoModal(topicKey) {
  const topic = HELP_TOPICS[topicKey] || {
    title: "Feature Info",
    text: ["No details are available for this feature yet."],
  };
  els.infoModalTitle.textContent = topic.title;
  els.infoModalBody.innerHTML = topic.text.map((line) => `<p>${escapeHtml(line)}</p>`).join("");
  els.infoModal.classList.remove("hidden");
}

function closeInfoModal() {
  els.infoModal.classList.add("hidden");
}

function startTutorial(startIndex = 0) {
  uiState.tutorialStepIndex = clampInt(startIndex, 0, TUTORIAL_STEPS.length - 1);
  els.tutorialModal.classList.remove("hidden");
  renderTutorialStep();
}

function advanceTutorial(delta) {
  const next = clampInt(uiState.tutorialStepIndex + delta, 0, TUTORIAL_STEPS.length - 1);
  const atEnd = uiState.tutorialStepIndex === TUTORIAL_STEPS.length - 1 && delta > 0;
  if (atEnd) {
    closeTutorialModal(true);
    return;
  }
  uiState.tutorialStepIndex = next;
  renderTutorialStep();
}

function renderTutorialStep() {
  const step = TUTORIAL_STEPS[uiState.tutorialStepIndex];
  if (!step) return;

  if (step.tab && uiState.activeTab !== step.tab) {
    setActiveTab(step.tab);
  }

  els.tutorialTitle.textContent = step.title;
  els.tutorialStepBadge.textContent = `Step ${uiState.tutorialStepIndex + 1} / ${TUTORIAL_STEPS.length}`;

  els.tutorialBody.innerHTML = `
    <p>${escapeHtml(step.body)}</p>
    <p class="meta">Tip: click the small "i" buttons across the interface for contextual explanations.</p>
  `;

  const prevButton = els.tutorialModal.querySelector('button[data-action="tutorial-prev"]');
  const nextButton = els.tutorialModal.querySelector('button[data-action="tutorial-next"]');
  if (prevButton) prevButton.disabled = uiState.tutorialStepIndex <= 0;
  if (nextButton) {
    nextButton.textContent = uiState.tutorialStepIndex >= TUTORIAL_STEPS.length - 1 ? "Finish" : "Next";
  }
}

function closeTutorialModal(markComplete) {
  els.tutorialModal.classList.add("hidden");
  if (!gameState.tutorial || typeof gameState.tutorial !== "object") {
    gameState.tutorial = {};
  }
  if (markComplete) {
    gameState.tutorial.completed = true;
  }
  gameState.tutorial.lastSeenAtTick = gameState.tickNumber;
  saveAutosave();
  renderAll();
}

function refreshStartSlotSelect() {
  const slots = getNamedSaves();
  els.startSlotSelect.innerHTML = "";

  if (!slots.length) {
    const option = document.createElement("option");
    option.value = "";
    option.textContent = "No named slots";
    els.startSlotSelect.appendChild(option);
    uiState.selectedStartSlotId = "";
    return;
  }

  slots.forEach((slot) => {
    const option = document.createElement("option");
    option.value = slot.id;
    option.textContent = `${slot.name} (Tick ${slot.tickNumber})`;
    els.startSlotSelect.appendChild(option);
  });

  uiState.selectedStartSlotId = slots[0].id;
  els.startSlotSelect.value = uiState.selectedStartSlotId;
}

function renderAll() {
  ensureSelectedVillageExists();
  renderTopBar();
  renderActiveTab();
}

function renderActiveTab() {
  if (!gameState) return;

  if (uiState.activeTab === "overview") {
    renderOverview();
  } else if (uiState.activeTab === "fields") {
    renderFieldsAndBuildings();
  } else if (uiState.activeTab === "barracks") {
    renderBarracks();
  } else if (uiState.activeTab === "map") {
    renderMap();
  } else if (uiState.activeTab === "manager") {
    renderVillageManager();
  } else if (uiState.activeTab === "reports") {
    renderReports();
  } else if (uiState.activeTab === "settings") {
    renderSettings();
  }
}

function renderTopBar() {
  const village = getSelectedVillage();
  if (!village) return;

  renderVillageSelect();

  els.resourceBar.innerHTML = RESOURCE_KEYS.map((resource) => {
    const amount = Math.floor(village.resources[resource]);
    const cap = resource === "food" ? village.caps.granaryCap : village.caps.warehouseCap;
    return `
      <div class="resource-pill">
        ${icon(resource)}
        <strong>${capitalize(resource)}</strong>
        <span>${formatNum(amount)} / ${formatNum(cap)}</span>
      </div>
    `;
  }).join("");

  els.tickNumber.textContent = String(gameState.tickNumber);
  els.speedBadge.textContent = `${gameState.settings.speedMultiplier}x`;
  els.populationBadge.textContent = `${formatNum(village.populationUsed)} / ${formatNum(village.populationCap)}`;
}

function renderVillageSelect() {
  const current = gameState.selectedVillageId;
  const currentOptions = new Set(Array.from(els.villageSelect.options).map((o) => o.value));
  const shouldRebuild =
    gameState.villages.length !== els.villageSelect.options.length ||
    gameState.villages.some((v) => !currentOptions.has(v.id));

  if (shouldRebuild) {
    els.villageSelect.innerHTML = "";
    gameState.villages.forEach((village) => {
      const option = document.createElement("option");
      option.value = village.id;
      option.textContent = village.name;
      els.villageSelect.appendChild(option);
    });
  }

  els.villageSelect.value = current;
}

function renderOverview() {
  const village = getSelectedVillage();
  if (!village) return;

  const prod = getVillageProductionPerTick(village);
  const upkeep = getTroopUpkeep(village.troops);
  const foodNet = prod.food - upkeep;

  const buildQueue = village.buildQueue.length
    ? `<ol class="queue-list">${village.buildQueue
        .map(
          (job) =>
            `<li>${escapeHtml(getUpgradeDisplayName(job.targetType, job.key))} -> L${job.targetLevel} (${job.remainingTicks} ticks)</li>`
        )
        .join("")}</ol>`
    : "<p class=\"muted\">No build jobs queued.</p>";

  const trainQueue = village.trainQueue
    ? `<p>${escapeHtml(TROOP_DEFS[village.trainQueue.troopType].name)} x${village.trainQueue.amountRemaining} remaining (next in ${village.trainQueue.progressTicks} ticks)</p>`
    : "<p class=\"muted\">No troop training active.</p>";

  const missions = gameState.missions.filter((m) => m.fromVillageId === village.id);
  const missionHtml = missions.length
    ? `<ul class="mission-list">${missions
        .map(
          (m) =>
            `<li>${capitalize(m.actionType)} -> ${escapeHtml(findNodeName(m.nodeId))} (${m.phase}, ${m.remainingTicks} ticks)</li>`
        )
        .join("")}</ul>`
    : "<p class=\"muted\">No active missions.</p>";

  const incoming = (gameState.enemyCommands || []).filter((cmd) => cmd.toVillageId === village.id);
  const incomingHtml = incoming.length
    ? `<ul class="mission-list">${incoming
        .map(
          (cmd) =>
            `<li>${escapeHtml(capitalize(cmd.faction))} ${escapeHtml(cmd.type || "attack")} ETA ${cmd.remainingTicks} (${formatNum(
              cmd.power
            )} power)</li>`
        )
        .join("")}</ul>`
    : "<p class=\"muted\">No incoming enemy attacks.</p>";

  const tutorialPrompt = gameState.tutorial?.completed
    ? ""
    : `
      <article class="card tutorial-callout">
        <h3>${icon("overview")} Quick Start ${helpButton("production", "How the core loop works")}</h3>
        <p>New to Border Villages? Run the 7-step tutorial to learn economy, combat, map control, and expansion flow.</p>
        <div class="controls-row" style="margin-top:8px">
          <button data-action="tutorial-start" class="primary">Start Tutorial</button>
          <button data-action="tutorial-dismiss">Dismiss</button>
        </div>
      </article>
    `;

  els.overviewContent.innerHTML = `
    ${tutorialPrompt}

    ${renderCityScene(village)}

    <div class="panel-grid" style="margin-top:12px">
      <article class="card">
        <h3>${icon("overview")} Village Output ${helpButton("production", "Production and upkeep details")}</h3>
        <div class="stat-row"><span>Wood / tick</span><strong>${formatNum(prod.wood)}</strong></div>
        <div class="stat-row"><span>Stone / tick</span><strong>${formatNum(prod.stone)}</strong></div>
        <div class="stat-row"><span>Iron / tick</span><strong>${formatNum(prod.iron)}</strong></div>
        <div class="stat-row"><span>Food / tick</span><strong>${formatNum(prod.food)}</strong></div>
        <div class="stat-row"><span>Troop upkeep</span><strong>${formatNum(upkeep)}</strong></div>
        <div class="stat-row"><span>Net food</span><strong>${foodNet >= 0 ? "+" : ""}${formatNum(foodNet)}</strong></div>
      </article>

      <article class="card">
        <h3>${icon("hq")} Build Queue ${helpButton("buildQueue", "Queue mechanics")}</h3>
        ${buildQueue}
      </article>

      <article class="card">
        <h3>${icon("barracks")} Training Queue ${helpButton("training", "Troop training details")}</h3>
        ${trainQueue}
      </article>

      <article class="card">
        <h3>${icon("attack")} Active Missions ${helpButton("missions", "Mission types and outcomes")}</h3>
        ${missionHtml}
      </article>

      <article class="card">
        <h3>${icon("warning")} Incoming Threats ${helpButton("aiThreat", "Enemy pressure system")}</h3>
        ${incomingHtml}
      </article>
    </div>

    <article class="card" style="margin-top:12px">
      <h3>${icon("spear")} Stationed Troops</h3>
      ${renderTroopTable(village.troops)}
    </article>
  `;
}

function renderFieldsAndBuildings() {
  const village = getSelectedVillage();
  if (!village) return;

  const queueLimit = getBuildQueueLimit(village);

  const fieldsHtml = FIELD_KEYS.map((key) => {
    const def = FIELD_DEFS[key];
    const level = village.fields[key];
    const queued = village.buildQueue.filter((q) => q.targetType === "field" && q.key === key);
    const targetLevel = level + queued.length + 1;
    const cost = calcUpgradeCost(def.baseCost, targetLevel);
    const ticks = calcUpgradeTicks(def.baseTicks, targetLevel, village.buildings.hq);
    const pop = calcUpgradePopulation(def.basePop, targetLevel);

    const blocked = village.buildQueue.length >= queueLimit;
    const affordable = canAfford(village.resources, cost) && village.populationUsed + pop <= village.populationCap;

    return `
      <article class="card">
        <h4>${icon(def.icon)} ${escapeHtml(def.name)}</h4>
        <div class="stat-row"><span>Level</span><strong>${level}</strong></div>
        <div class="stat-row"><span>Next Cost</span><small>${escapeHtml(formatResources(cost))}</small></div>
        <div class="stat-row"><span>Time</span><small>${ticks} ticks</small></div>
        <div class="stat-row"><span>Population</span><small>${pop}</small></div>
        <div class="stat-row"><span>Queued</span><small>${queued.length ? `Position ${village.buildQueue.indexOf(queued[0]) + 1}` : "-"}</small></div>
        <button
          data-action="enqueue-upgrade"
          data-target-type="field"
          data-key="${key}"
          ${blocked || !affordable ? "disabled" : ""}
        >Queue Upgrade</button>
      </article>
    `;
  }).join("");

  const buildingsHtml = BUILDING_KEYS.map((key) => {
    const def = BUILDING_DEFS[key];
    const level = village.buildings[key];
    const queued = village.buildQueue.filter((q) => q.targetType === "building" && q.key === key);
    const targetLevel = level + queued.length + 1;
    const cost = calcUpgradeCost(def.baseCost, targetLevel);
    const ticks = calcUpgradeTicks(def.baseTicks, targetLevel, village.buildings.hq);
    const pop = calcUpgradePopulation(def.basePop, targetLevel);

    const blocked = village.buildQueue.length >= queueLimit;
    const affordable = canAfford(village.resources, cost) && village.populationUsed + pop <= village.populationCap;

    return `
      <article class="card">
        <h4>${icon(def.icon)} ${escapeHtml(def.name)}</h4>
        <div class="stat-row"><span>Level</span><strong>${level}</strong></div>
        <div class="stat-row"><span>Next Cost</span><small>${escapeHtml(formatResources(cost))}</small></div>
        <div class="stat-row"><span>Time</span><small>${ticks} ticks</small></div>
        <div class="stat-row"><span>Population</span><small>${pop}</small></div>
        <div class="stat-row"><span>Queued</span><small>${queued.length ? `Position ${village.buildQueue.indexOf(queued[0]) + 1}` : "-"}</small></div>
        <button
          data-action="enqueue-upgrade"
          data-target-type="building"
          data-key="${key}"
          ${blocked || !affordable ? "disabled" : ""}
        >Queue Upgrade</button>
      </article>
    `;
  }).join("");

  const queueSummary = village.buildQueue.length
    ? `<ol class="queue-list">${village.buildQueue
        .map(
          (job, idx) =>
            `<li>#${idx + 1} ${escapeHtml(getUpgradeDisplayName(job.targetType, job.key))} -> L${job.targetLevel} (${job.remainingTicks} ticks)</li>`
        )
        .join("")}</ol>`
    : "<p class=\"muted\">Queue empty.</p>";

  els.fieldsContent.innerHTML = `
    <article class="card" style="margin-bottom:12px">
      <h3>${icon("hq")} Queue Status ${helpButton("buildQueue", "Build queue rules")}</h3>
      <p>HQ level ${village.buildings.hq} gives ${queueLimit} build queue slot${queueLimit > 1 ? "s" : ""}.</p>
      ${queueSummary}
    </article>

    <h3 style="margin: 2px 0 8px 0">Fields</h3>
    <div class="panel-grid">${fieldsHtml}</div>

    <h3 style="margin: 14px 0 8px 0">Buildings</h3>
    <div class="panel-grid">${buildingsHtml}</div>
  `;
}

function renderBarracks() {
  const village = getSelectedVillage();
  if (!village) return;

  const troopCards = TROOP_KEYS.map((troopKey) => {
    const def = TROOP_DEFS[troopKey];
    const unlocked = village.buildings.barracks >= def.unlockBarracks;

    return `
      <article class="card">
        <h4>${icon(def.icon)} ${escapeHtml(def.name)}</h4>
        <div class="stat-row"><span>Owned</span><strong>${formatNum(village.troops[troopKey])}</strong></div>
        <div class="stat-row"><span>Attack / Defense</span><small>${def.attack} / ${def.defense}</small></div>
        <div class="stat-row"><span>Carry / Upkeep</span><small>${def.carry} / ${def.upkeep}</small></div>
        <div class="stat-row"><span>Cost</span><small>${escapeHtml(formatResources(def.cost))}</small></div>
        <div class="controls-row">
          <input id="trainAmount-${troopKey}" class="troop-input" type="number" min="0" step="1" value="1" ${unlocked ? "" : "disabled"} />
          <button data-action="train-troop" data-troop="${troopKey}" ${unlocked ? "" : "disabled"}>Train</button>
        </div>
        ${unlocked ? "" : `<p class=\"muted\">Unlocks at Barracks L${def.unlockBarracks}</p>`}
      </article>
    `;
  }).join("");

  const queueHtml = village.trainQueue
    ? `
      <div class="stat-row"><span>Unit</span><strong>${escapeHtml(TROOP_DEFS[village.trainQueue.troopType].name)}</strong></div>
      <div class="stat-row"><span>Remaining</span><strong>${village.trainQueue.amountRemaining}</strong></div>
      <div class="stat-row"><span>Next unit in</span><strong>${village.trainQueue.progressTicks} ticks</strong></div>
      <button data-action="cancel-train" class="danger">Cancel Queue</button>
    `
    : "<p class=\"muted\">No active training queue.</p>";

  els.barracksContent.innerHTML = `
    <article class="card" style="margin-bottom:12px">
      <h3>${icon("barracks")} Training Queue ${helpButton("training", "Training speed and unlocks")}</h3>
      <p class="meta">Barracks level ${village.buildings.barracks}</p>
      ${queueHtml}
    </article>
    <div class="panel-grid">${troopCards}</div>
  `;
}

function renderMap() {
  const village = getSelectedVillage();
  if (!village) return;

  ensureMapViewDefaults(village);

  if (!findNodeById(gameState.selectedMapNodeId)) {
    const fallback = findAnyNodeNear(gameState.mapView.centerX, gameState.mapView.centerY, 14);
    gameState.selectedMapNodeId = fallback ? fallback.id : "";
  }

  const selectedNode = findNodeById(gameState.selectedMapNodeId);
  const overlays = gameState.mapView.overlays;
  const zoom = MAP_ZOOM_LEVELS[gameState.mapView.zoomIndex] || MAP_ZOOM_LEVELS[1];

  els.mapContent.innerHTML = `
    <div class="map-layout map-layout-big">
      <article class="card map-shell">
        <h3>${icon("map")} World Map ${helpButton("mapViewport", "Map movement, zoom, and rendering")}</h3>
        <div class="map-toolbar">
          <div class="controls-row">
            <button data-action="map-zoom-out">-</button>
            <button data-action="map-zoom-in">+</button>
            <span class="badge">Zoom: ${zoom.label}</span>
            <button data-action="map-center-home">Center Home</button>
          </div>
          <div class="controls-row">
            <input id="mapSearchInput" type="text" placeholder="Jump to (x|y) or village name" value="${escapeHtmlAttr(
              uiState.mapSearchDraft
            )}" />
            <button data-action="map-jump-search">Jump</button>
          </div>
          <div class="controls-row">
            ${helpButton("mapOverlays", "Overlay explanations")}
            <button data-action="map-toggle-overlay" data-overlay="owners" ${overlays.owners ? "class=\"primary\"" : ""}>Owners</button>
            <button data-action="map-toggle-overlay" data-overlay="loot" ${overlays.loot ? "class=\"primary\"" : ""}>Loot Heatmap</button>
            <button data-action="map-toggle-overlay" data-overlay="threat" ${overlays.threat ? "class=\"primary\"" : ""}>Threat Heatmap</button>
            <button data-action="map-toggle-overlay" data-overlay="rings" ${overlays.rings ? "class=\"primary\"" : ""}>Distance Rings</button>
            <span class="badge">Center ${Math.round(gameState.mapView.centerX)}|${Math.round(gameState.mapView.centerY)}</span>
          </div>
        </div>
        <div id="worldMapViewport" class="world-map-viewport parchment">
          <div class="map-vignette"></div>
          <div id="worldTileLayer" class="world-map-layer tiles"></div>
          <svg id="worldRingLayer" class="world-map-layer rings" xmlns="http://www.w3.org/2000/svg"></svg>
          <div id="worldNodeLayer" class="world-map-layer nodes"></div>
          <div class="map-compass">
            <span>N</span>
            <span>E</span>
            <span>S</span>
            <span>W</span>
          </div>
          <div class="map-frame-sigil">BV</div>
          <div class="map-coord-label top-left">${WORLD_CONFIG.minCoord}|${WORLD_CONFIG.minCoord}</div>
          <div class="map-coord-label bottom-right">${WORLD_CONFIG.maxCoord}|${WORLD_CONFIG.maxCoord}</div>
        </div>
      </article>
      <article class="card map-detail-card">
        ${selectedNode ? renderMapNodeDetail(selectedNode, village) : "<p>No node selected.</p>"}
      </article>
    </div>
  `;

  renderMapViewportLayers();
}

function renderMapNodeDetail(node, village) {
  const intel = gameState.discoveredIntel[node.id];
  const knownDefense = intel ? intel.defenseBase : "Unknown";
  const knownLoot = intel ? formatResources(intel.lootProfile) : "Unknown (scout first)";
  const points = node.points || Math.max(40, Math.floor((node.defenseBase || 0) * 1.35));
  const growthLabel = node.externalGrowth
    ? `+${node.externalGrowth.stages} growth stage${node.externalGrowth.stages === 1 ? "" : "s"}`
    : "Static";

  const captureEnabled = canCaptureNode(node.id);
  const hasAnyTroops = TROOP_KEYS.some((key) => village.troops[key] > 0);
  const distance = calcDistanceTicksBetweenCoords(village.worldCoord, { x: node.x, y: node.y });

  const draftKey = getMapDraftKey(node.id, village.id);
  const troopInputs = TROOP_KEYS.map((troop) => {
    const amount = getMapDraftValue(draftKey, troop);
    return `
      <div class="stat-row">
        <span>${icon(troop)} ${escapeHtml(TROOP_DEFS[troop].name)} (avail ${village.troops[troop]})</span>
        <input
          class="map-send-input troop-input"
          data-troop="${troop}"
          type="number"
          min="0"
          max="${village.troops[troop]}"
          step="1"
          value="${amount}"
        />
      </div>
    `;
  }).join("");

  let actionButtons = "";
  if (node.type === "ruins" || node.type === "shrine") {
    actionButtons = `
      <div class="controls-row">
        <button data-action="map-scout">${icon("scout")} Scout</button>
        <button data-action="map-explore-poi" ${node.poiVisited ? "disabled" : ""}>${icon("capture")} Explore</button>
      </div>
    `;
  } else {
    actionButtons = `
      <div class="controls-row">
        <button data-action="map-scout" ${node.owner === "player" ? "disabled" : ""}>${icon("scout")} Scout</button>
        <button data-action="map-raid" ${node.owner === "player" || !hasAnyTroops ? "disabled" : ""}>${icon("raid")} Raid</button>
        <button data-action="map-attack" ${node.owner === "player" || !hasAnyTroops ? "disabled" : ""}>${icon("attack")} Attack</button>
        <button data-action="map-capture" ${captureEnabled ? "" : "disabled"}>${icon("capture")} Capture</button>
      </div>
    `;
  }

  const inbound = gameState.missions
    .filter((m) => m.nodeId === node.id)
    .map((m) => `${capitalize(m.actionType)} (${m.phase}, ${m.remainingTicks} ticks)`)
    .join(", ");

  return `
    <h3>${icon("village")} ${escapeHtml(node.name)} ${helpButton("nodeIntel", "Target intel details")}</h3>
    <p class="meta">${capitalize(node.owner)} ${capitalize(node.type)} | (${node.x}|${node.y}) | Distance ${distance} ticks</p>
    <div class="stat-row"><span>Village Points</span><strong>${formatNum(points)}</strong></div>
    <div class="stat-row"><span>Terrain</span><strong>${capitalize(node.terrain || "plains")}</strong></div>
    <div class="stat-row"><span>Defense</span><strong>${knownDefense}</strong></div>
    <div class="stat-row"><span>Growth</span><small>${escapeHtml(growthLabel)}</small></div>
    <div class="stat-row"><span>Loot Profile</span><small>${escapeHtml(knownLoot)}</small></div>
    <div class="stat-row"><span>Wall</span><small>${node.type === "village" ? node.wallLevel || 0 : "n/a"}</small></div>
    <div class="stat-row"><span>POI Bonus</span><small>${node.type === "shrine" ? "Tension reduction on Explore" : node.type === "ruins" ? "Resource cache on Explore" : "n/a"}</small></div>
    <hr />
    <h4>Dispatch Troops</h4>
    ${troopInputs}
    ${actionButtons}
    <p class="meta">Capture rule: last attack on this node must be a win and Home HQ must be level 3+.</p>
    <p class="meta">Missions on route: ${inbound || "None"}</p>
  `;
}

function renderMapViewportLayers() {
  if (uiState.activeTab !== "map") return;
  const viewport = document.getElementById("worldMapViewport");
  const tileLayer = document.getElementById("worldTileLayer");
  const nodeLayer = document.getElementById("worldNodeLayer");
  const ringLayer = document.getElementById("worldRingLayer");
  if (!viewport || !tileLayer || !nodeLayer || !ringLayer) return;

  const width = Math.max(580, viewport.clientWidth || 900);
  const height = Math.max(360, viewport.clientHeight || 560);
  const zoom = MAP_ZOOM_LEVELS[gameState.mapView.zoomIndex] || MAP_ZOOM_LEVELS[1];
  const tileSize = zoom.tile;
  const centerX = gameState.mapView.centerX;
  const centerY = gameState.mapView.centerY;

  const minX = Math.floor(centerX - width / (2 * tileSize)) - 1;
  const maxX = Math.floor(centerX + width / (2 * tileSize)) + 1;
  const minY = Math.floor(centerY - height / (2 * tileSize)) - 1;
  const maxY = Math.floor(centerY + height / (2 * tileSize)) + 1;

  const overlays = gameState.mapView.overlays;
  const threatBase = getThreatScaleFactor();
  let tileHtml = "";
  let nodeHtml = "";

  for (let y = minY; y <= maxY; y += 1) {
    for (let x = minX; x <= maxX; x += 1) {
      if (x < WORLD_CONFIG.minCoord || x > WORLD_CONFIG.maxCoord || y < WORLD_CONFIG.minCoord || y > WORLD_CONFIG.maxCoord) {
        continue;
      }

      const left = Math.round((x - centerX) * tileSize + width / 2);
      const top = Math.round((y - centerY) * tileSize + height / 2);
      const terrain = getTerrainAt(x, y);
      const node = getWorldNodeAt(x, y);

      const lootIntensity = node ? clamp(getNodeLootScore(node) / 2500, 0, 1) : 0;
      const threatIntensity = clamp(getThreatAtCoord(x, y) * threatBase, 0, 1);

      tileHtml += `
        <div
          class="world-tile terrain-${terrain} ${overlays.loot ? "overlay-loot" : ""} ${overlays.threat ? "overlay-threat" : ""}"
          style="left:${left}px;top:${top}px;width:${tileSize + 1}px;height:${tileSize + 1}px;--loot:${lootIntensity.toFixed(
            2
          )};--threat:${threatIntensity.toFixed(2)}"
        ></div>
      `;

      if (!node) continue;
      const selected = node.id === gameState.selectedMapNodeId;
      const missionCount = (gameState.missions || []).filter((m) => m.nodeId === node.id).length;

      nodeHtml += `
        <button
          data-action="map-select-node"
          data-node-id="${node.id}"
          class="world-node owner-${node.owner} type-${node.type} ${selected ? "selected" : ""} ${overlays.owners ? "owners-on" : "owners-off"}"
          style="left:${left + tileSize / 2}px;top:${top + tileSize / 2}px"
          title="${escapeHtmlAttr(`${node.name} (${node.x}|${node.y})`)}"
        >
          <span class="world-node-dot"></span>
          <span class="world-node-flag">${escapeHtml(node.name)}</span>
          <span class="world-node-meta">${formatNum(node.points || Math.floor((node.defenseBase || 0) * 1.2))}p</span>
          <span class="world-node-coord">${node.x}|${node.y}</span>
          ${missionCount ? `<span class="world-node-badge">${missionCount}</span>` : ""}
        </button>
      `;
    }
  }

  tileLayer.innerHTML = tileHtml;
  nodeLayer.innerHTML = nodeHtml;

  ringLayer.setAttribute("viewBox", `0 0 ${width} ${height}`);
  let rings = "";
  if (gameState.mapView.overlays.rings) {
    const selectedVillage = getSelectedVillage();
    if (selectedVillage?.worldCoord) {
      const cx = (selectedVillage.worldCoord.x - centerX) * tileSize + width / 2;
      const cy = (selectedVillage.worldCoord.y - centerY) * tileSize + height / 2;
      if (cx > -200 && cx < width + 200 && cy > -200 && cy < height + 200) {
        [30, 60, 120].forEach((coordRadius, idx) => {
          const tickDistance = Math.max(1, Math.ceil(coordRadius / 6));
          rings += `<circle class="map-ring" cx="${cx}" cy="${cy}" r="${coordRadius * tileSize}" />`;
          rings += `<text class="map-ring-label" x="${cx + coordRadius * tileSize + 4}" y="${cy - 4}">${tickDistance}t</text>`;
          if (idx === 0) {
            rings += `<text class="map-ring-label strong" x="${cx + 6}" y="${cy - 8}">${selectedVillage.name}</text>`;
          }
        });
      }
    }
  }
  ringLayer.innerHTML = rings;
}

function renderVillageManager() {
  const villages = gameState.villages.slice();
  const unlocked = isManagerUnlocked();
  const villagesNeeded = Math.max(0, MANAGER_UNLOCK_VILLAGES - villages.length);
  const templates = Object.values(TEMPLATE_PRESETS);
  const shipments = gameState.shipments || [];
  const incoming = gameState.enemyCommands || [];

  const rows = villages
    .map((village) => {
      const points = calculateVillagePoints(village);
      const storagePct = Math.floor(
        ((village.resources.wood + village.resources.stone + village.resources.iron) /
          Math.max(1, village.caps.warehouseCap * 3)) *
          100
      );
      const queueText = village.buildQueue.length
        ? `${getUpgradeDisplayName(village.buildQueue[0].targetType, village.buildQueue[0].key)} (${village.buildQueue[0].remainingTicks})`
        : "Idle";
      const warnings = getVillageWarnings(village).join(", ") || "-";
      const incomingCount = incoming.filter((cmd) => cmd.toVillageId === village.id).length;
      const selected = Boolean(uiState.managerSelectedVillageIds[village.id]);

      return `
        <tr>
          <td><input class="manager-village-check" data-village-id="${village.id}" type="checkbox" ${selected ? "checked" : ""} ${
            unlocked ? "" : "disabled"
          } /></td>
          <td><button data-action="manager-focus-village" data-village-id="${village.id}">${escapeHtml(village.name)}</button></td>
          <td>${village.worldCoord ? `${village.worldCoord.x}|${village.worldCoord.y}` : "-"}</td>
          <td>${points}</td>
          <td>${formatNum(village.populationUsed)} / ${formatNum(village.populationCap)}</td>
          <td>${storagePct}%</td>
          <td>${escapeHtml(queueText)}</td>
          <td>${formatNum(sumTroops(village.troops))}</td>
          <td>${incomingCount ? `<strong>${incomingCount} incoming</strong>` : "Clear"}</td>
          <td>${escapeHtml(warnings)}</td>
        </tr>
      `;
    })
    .join("");

  const templateOptions = templates
    .map(
      (tpl) => `<option value="${tpl.id}" ${uiState.managerTemplateDraft === tpl.id ? "selected" : ""}>${escapeHtml(tpl.name)}</option>`
    )
    .join("");
  const roleOptions = VILLAGE_ROLES.map(
    (role) => `<option value="${role}" ${uiState.managerRoleDraft === role ? "selected" : ""}>${role}</option>`
  ).join("");
  const defaultFromVillageId = uiState.managerShipmentDraft.shipmentFromSelect || villages[0]?.id || "";
  const defaultToVillageId =
    uiState.managerShipmentDraft.shipmentToSelect ||
    (villages[1] ? villages[1].id : villages[0]?.id || "");
  const shipmentReady = villages.length > 1;
  const villageOptionsFrom = villages
    .map(
      (v) =>
        `<option value="${v.id}" ${defaultFromVillageId === v.id ? "selected" : ""}>${escapeHtml(v.name)} (${v.worldCoord ? `${v.worldCoord.x}|${v.worldCoord.y}` : "-"})</option>`
    )
    .join("");
  const villageOptionsTo = villages
    .map(
      (v) =>
        `<option value="${v.id}" ${defaultToVillageId === v.id ? "selected" : ""}>${escapeHtml(v.name)} (${v.worldCoord ? `${v.worldCoord.x}|${v.worldCoord.y}` : "-"})</option>`
    )
    .join("");
  const managerCard = unlocked
    ? `
      <article class="card">
        <h3>${icon("settings")} Bulk Actions ${helpButton("manager", "Village Manager automation")}</h3>
        <div class="controls-row">
          <button data-action="manager-select-all">Select All</button>
          <button data-action="manager-clear-selection">Clear</button>
        </div>
        <div class="controls-row" style="margin-top:8px">
          <label>Role</label>
          <select id="managerRoleSelect">${roleOptions}</select>
          <button data-action="manager-apply-role">Apply Role</button>
        </div>
        <div class="controls-row" style="margin-top:8px">
          <label>Template</label>
          <select id="managerTemplateSelect">${templateOptions}</select>
          <button data-action="manager-apply-template">Apply Template</button>
          ${helpButton("templates", "Template autopilot details")}
        </div>
        <div class="controls-row" style="margin-top:8px">
          <button data-action="manager-toggle-autopilot" data-mode="on">Autopilot ON</button>
          <button data-action="manager-toggle-autopilot" data-mode="off">Autopilot OFF</button>
        </div>
      </article>
    `
    : `
      <article class="card manager-locked">
        <h3>${icon("settings")} Village Manager Locked ${helpButton("manager", "Unlock rules")}</h3>
        <p>Automatic construction tools unlock at <strong>${MANAGER_UNLOCK_VILLAGES}</strong> owned villages.</p>
        <p class="meta">Current villages: ${villages.length}. ${villagesNeeded > 0 ? `Capture ${villagesNeeded} more village${villagesNeeded === 1 ? "" : "s"}.` : "Unlocked."}</p>
      </article>
    `;

  const shipmentRows = shipments.length
    ? `<ul class="simple-list">${shipments
        .map(
          (s) =>
            `<li>${escapeHtml(findVillageName(s.fromVillageId))} -> ${escapeHtml(findVillageName(s.toVillageId))} (${s.remainingTicks}t): ${escapeHtml(
              formatResources(s.resources)
            )}</li>`
        )
        .join("")}</ul>`
    : "<p class=\"muted\">No active shipments.</p>";

  els.managerContent.innerHTML = `
    <div class="panel-grid manager-grid">
      ${managerCard}

      <article class="card">
        <h3>${icon("export")} Resource Shipments ${helpButton("shipments", "Send resources between villages")}</h3>
        <div class="controls-row">
          <label>From</label>
          <select id="shipmentFromSelect" ${shipmentReady ? "" : "disabled"}>${villageOptionsFrom}</select>
          <label>To</label>
          <select id="shipmentToSelect" ${shipmentReady ? "" : "disabled"}>${villageOptionsTo}</select>
        </div>
        <div class="controls-row" style="margin-top:8px">
          <input id="shipWoodInput" type="number" min="0" value="0" placeholder="Wood" ${shipmentReady ? "" : "disabled"} />
          <input id="shipStoneInput" type="number" min="0" value="0" placeholder="Stone" ${shipmentReady ? "" : "disabled"} />
          <input id="shipIronInput" type="number" min="0" value="0" placeholder="Iron" ${shipmentReady ? "" : "disabled"} />
          <input id="shipFoodInput" type="number" min="0" value="0" placeholder="Food" ${shipmentReady ? "" : "disabled"} />
        </div>
        <div class="controls-row" style="margin-top:8px">
          <button data-action="shipment-send-manual" ${shipmentReady ? "" : "disabled"}>Send Manual</button>
          <button data-action="shipment-send-surplus" ${shipmentReady ? "" : "disabled"}>Send Surplus &gt; 80%</button>
          <button data-action="shipment-send-reserve" ${shipmentReady ? "" : "disabled"}>Keep Reserve</button>
        </div>
        ${shipmentReady ? "" : `<p class="meta">Capture a second village to start shipping resources.</p>`}
        <div style="margin-top:8px">${shipmentRows}</div>
      </article>
    </div>

    <article class="card" style="margin-top:12px">
      <h3>${icon("village")} Village Roster ${helpButton("manager", "Roster columns")}</h3>
      <table class="table-like manager-table">
        <thead>
          <tr>
            <th></th>
            <th>Village</th>
            <th>Coord</th>
            <th>Points</th>
            <th>Population</th>
            <th>Storage</th>
            <th>Queue</th>
            <th>Troops</th>
            <th>Threat</th>
            <th>Warnings</th>
          </tr>
        </thead>
        <tbody>
          ${rows}
        </tbody>
      </table>
    </article>
  `;
}

function renderCityScene(village) {
  const fields = village.fields;
  const buildings = village.buildings;
  const groundY = 218;
  const dayCycle = (gameState.tickNumber % 180) / 180;
  const isNight = dayCycle > 0.58;

  const stars = isNight
    ? Array.from({ length: 14 }, (_, i) => {
        const x = 40 + (i * 51) % 700;
        const y = 20 + ((i * 29) % 86);
        return `<circle class="city-star" cx="${x}" cy="${y}" r="${i % 3 === 0 ? 1.6 : 1}" />`;
      }).join("")
    : "";

  const cloudShift = (gameState.tickNumber * 0.9) % 210;
  const clouds = Array.from({ length: 4 }, (_, i) => {
    const baseX = -80 + i * 210 + cloudShift;
    const y = 46 + (i % 2) * 18;
    return `
      <g class="city-cloud" transform="translate(${baseX}, ${y})">
        <ellipse cx="0" cy="0" rx="26" ry="10" />
        <ellipse cx="24" cy="-5" rx="19" ry="9" />
        <ellipse cx="42" cy="2" rx="22" ry="10" />
      </g>
    `;
  }).join("");

  const lumberStacks = Array.from({ length: Math.min(16, fields.lumber + 5) }, (_, i) => {
    const x = 70 + i * 8;
    const height = 10 + ((i + fields.lumber) % 5) * 3;
    return `<rect class="city-resource" x="${x}" y="${groundY - height}" width="6" height="${height}" rx="1" />`;
  }).join("");

  const quarryBlocks = Array.from({ length: Math.min(14, fields.quarry + 4) }, (_, i) => {
    const x = 620 + (i % 4) * 14;
    const y = groundY - 18 - Math.floor(i / 4) * 9;
    return `<rect class="city-stone" x="${x}" y="${y}" width="11" height="7" rx="1" />`;
  }).join("");

  const ironNuggets = Array.from({ length: Math.min(15, fields.ironMine + 4) }, (_, i) => {
    const x = 560 + (i % 5) * 10;
    const y = groundY - 14 - Math.floor(i / 5) * 8;
    return `<circle class="city-ore" cx="${x}" cy="${y}" r="${2 + (i % 2)}" />`;
  }).join("");

  const farmRows = Array.from({ length: Math.min(14, fields.farm + 5) }, (_, i) => {
    const y = 229 + i * 2;
    return `<line class="city-field-line" x1="26" y1="${y}" x2="734" y2="${y}" />`;
  }).join("");

  const hqHeight = 54 + buildings.hq * 10;
  const hqY = groundY - hqHeight;
  const hqCrenels = Array.from({ length: Math.min(14, 3 + buildings.hq) }, (_, i) => {
    const x = 356 + i * 7;
    return `<rect class="city-structure" x="${x}" y="${hqY - 8}" width="5" height="8" rx="1" />`;
  }).join("");
  const hqFlags = buildings.hq >= 3
    ? `<line class="city-detail" x1="410" y1="${hqY - 25}" x2="410" y2="${hqY - 5}" />
       <path class="city-banner" d="M410 ${hqY - 25} L432 ${hqY - 18} L410 ${hqY - 11} Z" />`
    : "";
  const hqSideTowers = buildings.hq >= 5
    ? `
      <rect class="city-structure" x="328" y="${groundY - 56}" width="18" height="56" rx="2" />
      <rect class="city-structure" x="472" y="${groundY - 56}" width="18" height="56" rx="2" />
      <path class="city-roof" d="M328 ${groundY - 56} L337 ${groundY - 67} L346 ${groundY - 56} Z" />
      <path class="city-roof" d="M472 ${groundY - 56} L481 ${groundY - 67} L490 ${groundY - 56} Z" />
    `
    : "";

  const barracksHeight = 30 + buildings.barracks * 7;
  const barracksY = groundY - barracksHeight;
  const barracksDrillFlags = buildings.barracks >= 3
    ? `
      <line class="city-detail" x1="246" y1="${groundY - 58}" x2="246" y2="${groundY - 28}" />
      <line class="city-detail" x1="304" y1="${groundY - 58}" x2="304" y2="${groundY - 28}" />
      <path class="city-banner" d="M246 ${groundY - 58} L260 ${groundY - 53} L246 ${groundY - 48} Z" />
      <path class="city-banner" d="M304 ${groundY - 58} L318 ${groundY - 53} L304 ${groundY - 48} Z" />
    `
    : "";

  const warehouseHeight = 28 + buildings.warehouse * 6;
  const warehouseY = groundY - warehouseHeight;
  const warehouseStacks = Array.from({ length: Math.min(12, buildings.warehouse + 4) }, (_, i) => {
    const x = 494 + (i % 4) * 12;
    const y = groundY - 10 - Math.floor(i / 4) * 8;
    return `<rect class="city-resource" x="${x}" y="${y}" width="8" height="6" rx="1" />`;
  }).join("");

  const granaryHeight = 32 + buildings.granary * 6;
  const granaryY = groundY - granaryHeight;

  const watchtowerHeight = 20 + (buildings.watchtower || 0) * 9;
  const watchtowerY = groundY - watchtowerHeight;
  const watchtowerFlag = (buildings.watchtower || 0) >= 2
    ? `<line class="city-detail" x1="188" y1="${watchtowerY - 18}" x2="188" y2="${watchtowerY - 4}" />
       <path class="city-banner" d="M188 ${watchtowerY - 18} L202 ${watchtowerY - 13} L188 ${watchtowerY - 8} Z" />`
    : "";
  const watchtowerLight = (buildings.watchtower || 0) >= 5
    ? `<circle class="city-watch-light" cx="188" cy="${watchtowerY + 6}" r="7" />`
    : "";

  const wallHeight = 12 + buildings.wall * 4;
  const wallY = groundY - wallHeight;
  const wallTowerCount = Math.min(10, 2 + Math.floor(buildings.wall / 2));
  const wallTowers = Array.from({ length: wallTowerCount }, (_, i) => {
    const gap = 520 / Math.max(1, wallTowerCount - 1);
    const x = 124 + i * gap - 7;
    const towerH = wallHeight + 16 + (i % 2 === 0 ? 5 : 0);
    return `<rect class="city-wall" x="${x}" y="${groundY - towerH}" width="14" height="${towerH}" rx="1" />`;
  }).join("");

  const levelTags = [
    { iconKey: "hq", label: "HQ", level: buildings.hq },
    { iconKey: "barracks", label: "Barracks", level: buildings.barracks },
    { iconKey: "warehouse", label: "Warehouse", level: buildings.warehouse },
    { iconKey: "granary", label: "Granary", level: buildings.granary },
    { iconKey: "wall", label: "Wall", level: buildings.wall },
    { iconKey: "watchtower", label: "Watchtower", level: buildings.watchtower || 0 },
    { iconKey: "food", label: "Farm", level: fields.farm },
  ];

  return `
    <article class="card city-visual-card city-visual-epic">
      <h3>${icon("village")} ${escapeHtml(village.name)} City View ${helpButton("cityView", "How visuals scale with levels")}</h3>
      <div class="city-visual-wrap">
        <svg class="city-svg ${isNight ? "night" : "day"}" viewBox="0 0 760 280" role="img" aria-label="City visual scaling with building levels">
          <defs>
            <linearGradient id="citySkyDay" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#94c9f0" />
              <stop offset="100%" stop-color="#d7f0ff" />
            </linearGradient>
            <linearGradient id="citySkyNight" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#213451" />
              <stop offset="100%" stop-color="#344f71" />
            </linearGradient>
            <linearGradient id="cityGroundGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#7f9f68" />
              <stop offset="100%" stop-color="#577247" />
            </linearGradient>
          </defs>

          <rect class="city-sky" x="0" y="0" width="760" height="280" />
          ${stars}
          ${clouds}
          <circle class="city-sun" cx="${isNight ? 598 : 610}" cy="${isNight ? 54 : 62}" r="${isNight ? 17 : 25}" />
          <path class="city-mountain city-mountain-back" d="M0 170 L120 112 L190 168 L290 104 L410 170 L520 116 L630 172 L760 128 L760 280 L0 280 Z" />
          <path class="city-mountain city-mountain-front" d="M0 188 L95 146 L174 192 L262 138 L350 194 L460 144 L560 198 L662 158 L760 200 L760 280 L0 280 Z" />
          <rect class="city-ground" x="0" y="170" width="760" height="110" />
          <path class="city-river" d="M20 256 C150 230 280 270 420 248 C560 225 664 266 760 248 L760 280 L20 280 Z" />

          <path class="city-mine" d="M528 ${groundY} L548 182 L606 182 L624 ${groundY} Z" />
          ${ironNuggets}
          ${lumberStacks}
          ${quarryBlocks}

          <g>
            <rect class="city-structure" x="174" y="${watchtowerY}" width="28" height="${watchtowerHeight}" rx="2" />
            <path class="city-roof" d="M170 ${watchtowerY} L188 ${watchtowerY - 14} L206 ${watchtowerY} Z" />
            ${renderCityWindows(180, watchtowerY + 10, 16, watchtowerHeight - 14, buildings.watchtower || 1)}
            ${watchtowerFlag}
            ${watchtowerLight}
          </g>

          <g>
            <rect class="city-structure" x="232" y="${barracksY}" width="92" height="${barracksHeight}" rx="2" />
            <path class="city-roof" d="M232 ${barracksY} L278 ${barracksY - 15} L324 ${barracksY} Z" />
            ${renderCityWindows(244, barracksY + 9, 68, barracksHeight - 14, buildings.barracks)}
            ${barracksDrillFlags}
          </g>

          <g>
            <rect class="city-structure" x="352" y="${hqY}" width="116" height="${hqHeight}" rx="2" />
            <path class="city-roof" d="M352 ${hqY} L410 ${hqY - 22} L468 ${hqY} Z" />
            ${hqCrenels}
            ${renderCityWindows(366, hqY + 10, 88, hqHeight - 18, buildings.hq)}
            ${hqSideTowers}
            ${hqFlags}
          </g>

          <g>
            <rect class="city-structure" x="486" y="${warehouseY}" width="104" height="${warehouseHeight}" rx="2" />
            <path class="city-roof" d="M486 ${warehouseY} L590 ${warehouseY}" />
            ${renderCityWindows(500, warehouseY + 9, 76, warehouseHeight - 14, buildings.warehouse)}
            ${warehouseStacks}
          </g>

          <g>
            <rect class="city-structure" x="612" y="${granaryY}" width="98" height="${granaryHeight}" rx="12" />
            <ellipse class="city-roof" cx="661" cy="${granaryY}" rx="49" ry="12" />
            ${renderCityWindows(628, granaryY + 9, 64, granaryHeight - 14, buildings.granary)}
          </g>

          <rect class="city-wall" x="116" y="${wallY}" width="548" height="${wallHeight}" rx="2" />
          <rect class="city-gate" x="382" y="${groundY - wallHeight}" width="48" height="${wallHeight + 2}" rx="1" />
          ${wallTowers}
          ${farmRows}
        </svg>
      </div>
      <div class="city-level-strip">
        ${levelTags
          .map(
            (item) =>
              `<span class="city-level-tag">${icon(item.iconKey)} <strong>${item.label} L${item.level}</strong></span>`
          )
          .join("")}
      </div>
    </article>
  `;
}

function renderCityWindows(x, y, width, height, level) {
  const rows = clamp(Math.floor(level / 2) + 1, 1, 6);
  const cols = clamp(Math.floor(width / 18), 1, 5);
  const horizontalGap = width / (cols + 1);
  const verticalGap = Math.max(10, height / (rows + 1));

  let windows = "";
  for (let row = 0; row < rows; row += 1) {
    for (let col = 0; col < cols; col += 1) {
      windows += `<rect class="city-window" x="${x + horizontalGap * (col + 1) - 2.5}" y="${
        y + verticalGap * (row + 1) - 3
      }" width="5" height="6" rx="1" />`;
    }
  }
  return windows;
}

function ensureMapViewDefaults(village) {
  if (!gameState.mapView || typeof gameState.mapView !== "object") {
    gameState.mapView = {};
  }

  if (!Number.isFinite(Number(gameState.mapView.centerX))) {
    gameState.mapView.centerX = village?.worldCoord?.x ?? 500;
  }
  if (!Number.isFinite(Number(gameState.mapView.centerY))) {
    gameState.mapView.centerY = village?.worldCoord?.y ?? 500;
  }
  gameState.mapView.centerX = clamp(gameState.mapView.centerX, WORLD_CONFIG.minCoord, WORLD_CONFIG.maxCoord);
  gameState.mapView.centerY = clamp(gameState.mapView.centerY, WORLD_CONFIG.minCoord, WORLD_CONFIG.maxCoord);

  if (!Number.isFinite(Number(gameState.mapView.zoomIndex))) {
    gameState.mapView.zoomIndex = 1;
  }
  gameState.mapView.zoomIndex = clampInt(gameState.mapView.zoomIndex, 0, MAP_ZOOM_LEVELS.length - 1);

  const defaultOverlays = { owners: true, loot: false, threat: false, rings: false };
  gameState.mapView.overlays = { ...defaultOverlays, ...(gameState.mapView.overlays || {}) };
}

function setMapZoom(nextIndex) {
  ensureMapViewDefaults(getSelectedVillage());
  gameState.mapView.zoomIndex = clampInt(nextIndex, 0, MAP_ZOOM_LEVELS.length - 1);
  renderActiveTab();
  saveAutosave();
}

function toggleMapOverlay(key) {
  if (!["owners", "loot", "threat", "rings"].includes(key)) return;
  ensureMapViewDefaults(getSelectedVillage());
  gameState.mapView.overlays[key] = !gameState.mapView.overlays[key];
  renderActiveTab();
  saveAutosave();
}

function jumpMapToQuery(query) {
  const raw = String(query || "").trim();
  if (!raw) {
    showToast("Enter coordinates like 512|488 or a village name.");
    return;
  }

  const coordMatch = raw.match(/^\(?\s*(-?\d+)\s*[\|,]\s*(-?\d+)\s*\)?$/);
  if (coordMatch) {
    const x = clampInt(coordMatch[1], WORLD_CONFIG.minCoord, WORLD_CONFIG.maxCoord);
    const y = clampInt(coordMatch[2], WORLD_CONFIG.minCoord, WORLD_CONFIG.maxCoord);
    gameState.mapView.centerX = x;
    gameState.mapView.centerY = y;
    const node = getWorldNodeAt(x, y);
    if (node) gameState.selectedMapNodeId = node.id;
    renderActiveTab();
    return;
  }

  const village = findVillageByNameContains(raw);
  if (village?.worldCoord) {
    gameState.mapView.centerX = village.worldCoord.x;
    gameState.mapView.centerY = village.worldCoord.y;
    gameState.selectedVillageId = village.id;
    gameState.selectedMapNodeId = coordToNodeId(village.worldCoord.x, village.worldCoord.y);
    renderAll();
    return;
  }

  const worldVillage = findWorldVillageNodeByNameContains(raw);
  if (worldVillage) {
    gameState.mapView.centerX = worldVillage.x;
    gameState.mapView.centerY = worldVillage.y;
    gameState.selectedMapNodeId = worldVillage.id;
    renderActiveTab();
    return;
  }

  showToast("No coordinate or village match found.");
}

function findAnyNodeNear(centerX, centerY, radius) {
  const r = clampInt(radius, 1, 80);
  for (let d = 0; d <= r; d += 1) {
    for (let dx = -d; dx <= d; dx += 1) {
      const dy = d - Math.abs(dx);
      const candidates = [
        { x: centerX + dx, y: centerY + dy },
        { x: centerX + dx, y: centerY - dy },
      ];
      for (const candidate of candidates) {
        const x = Math.round(candidate.x);
        const y = Math.round(candidate.y);
        if (x < WORLD_CONFIG.minCoord || x > WORLD_CONFIG.maxCoord || y < WORLD_CONFIG.minCoord || y > WORLD_CONFIG.maxCoord) {
          continue;
        }
        const node = getWorldNodeAt(x, y);
        if (node) return node;
      }
    }
  }
  return null;
}

function findVillageByNameContains(searchText) {
  const needle = String(searchText || "").toLowerCase();
  return gameState.villages.find((village) => village.name.toLowerCase().includes(needle)) || null;
}

function findWorldVillageNodeByNameContains(searchText) {
  const needle = String(searchText || "").trim().toLowerCase();
  if (!needle) return null;

  const overrides = Object.values(gameState.world?.overrides || {});
  for (const override of overrides) {
    if (!override || override.type !== "village") continue;
    if (!Number.isFinite(Number(override.x)) || !Number.isFinite(Number(override.y))) continue;
    const name = String(override.name || "").toLowerCase();
    if (!name.includes(needle)) continue;
    const node = getWorldNodeAt(override.x, override.y);
    if (node?.type === "village") return node;
  }

  // On-demand local world sweep around current center for village-name jumps.
  const centerX = clampInt(safeNumber(gameState.mapView?.centerX, 500), WORLD_CONFIG.minCoord, WORLD_CONFIG.maxCoord);
  const centerY = clampInt(safeNumber(gameState.mapView?.centerY, 500), WORLD_CONFIG.minCoord, WORLD_CONFIG.maxCoord);
  const maxRadius = 150;
  const maxChecks = 20000;
  let checks = 0;

  for (let radius = 0; radius <= maxRadius; radius += 1) {
    for (let dx = -radius; dx <= radius; dx += 1) {
      const dy = radius - Math.abs(dx);
      const candidates = [
        { x: centerX + dx, y: centerY + dy },
        { x: centerX + dx, y: centerY - dy },
      ];
      for (const candidate of candidates) {
        if (checks >= maxChecks) return null;
        checks += 1;

        const x = candidate.x;
        const y = candidate.y;
        if (
          x < WORLD_CONFIG.minCoord ||
          x > WORLD_CONFIG.maxCoord ||
          y < WORLD_CONFIG.minCoord ||
          y > WORLD_CONFIG.maxCoord
        ) {
          continue;
        }

        const node = getWorldNodeAt(x, y);
        if (!node || node.type !== "village") continue;
        if (String(node.name || "").toLowerCase().includes(needle)) {
          return node;
        }
      }
    }
  }

  return null;
}

function renderReports() {
  const reports = gameState.reports.slice().reverse();
  const listHtml = reports.length
    ? `<ol class="report-list">${reports
        .map(
          (r) =>
            `<li><strong>[Tick ${r.tick}]</strong> ${escapeHtml(r.text)} <span class="meta">(${formatTimestamp(r.createdAt)})</span></li>`
        )
        .join("")}</ol>`
    : "<p class=\"muted\">No reports yet.</p>";

  const incomingCommands = (gameState.enemyCommands || [])
    .slice()
    .sort((a, b) => a.remainingTicks - b.remainingTicks);
  const commandsHtml = incomingCommands.length
    ? `
      <table class="table-like">
        <thead>
          <tr>
            <th>Faction</th>
            <th>Target</th>
            <th>ETA</th>
            <th>Power</th>
            <th>Origin</th>
          </tr>
        </thead>
        <tbody>
          ${incomingCommands
            .map(
              (cmd) => `
                <tr>
                  <td>${escapeHtml(capitalize(cmd.faction))}</td>
                  <td>${escapeHtml(findVillageName(cmd.toVillageId))}</td>
                  <td>${cmd.remainingTicks}</td>
                  <td>${formatNum(cmd.power)}</td>
                  <td>${escapeHtml(cmd.originLabel || findNodeName(cmd.fromNodeId))}</td>
                </tr>
              `
            )
            .join("")}
        </tbody>
      </table>
    `
    : "<p class=\"muted\">No incoming enemy commands.</p>";

  els.reportsContent.innerHTML = `
    <article class="card" style="margin-bottom:12px">
      <h3>${icon("warning")} Commands ${helpButton("aiThreat", "Incoming command details")}</h3>
      ${commandsHtml}
    </article>
    <article class="card">
      <h3>${icon("report")} Reports ${helpButton("missions", "How to read reports")}</h3>
      ${listHtml}
    </article>
  `;
}

function renderSettings() {
  const slots = getNamedSaves();
  if (slots.length && !slots.some((s) => s.id === uiState.selectedSaveSlotId)) {
    uiState.selectedSaveSlotId = slots[0].id;
  }
  if (!slots.length) {
    uiState.selectedSaveSlotId = "";
  }
  const selectedSlot = slots.find((s) => s.id === uiState.selectedSaveSlotId) || null;

  const speedControls = SPEED_OPTIONS.map((speed) => {
    const active = gameState.settings.speedMultiplier === speed;
    return `<button data-action="speed-set" data-speed="${speed}" ${active ? "class=\"primary\"" : ""}>${speed}x</button>`;
  }).join("");

  const slotOptions = slots.length
    ? slots
        .map(
          (slot) =>
            `<option value="${slot.id}" ${uiState.selectedSaveSlotId === slot.id ? "selected" : ""}>${escapeHtml(slot.name)} (Tick ${slot.tickNumber})</option>`
        )
        .join("")
    : `<option value="">No slots yet</option>`;

  const slotList = slots.length
    ? `<ul class="slot-list">${slots
        .map(
          (slot) =>
            `<li><strong>${escapeHtml(slot.name)}</strong> | Tick ${slot.tickNumber} | Created ${formatTimestamp(slot.createdAt)} | Updated ${formatTimestamp(slot.updatedAt)}</li>`
        )
        .join("")}</ul>`
    : "<p class=\"muted\">No named slots created.</p>";

  els.settingsContent.innerHTML = `
    <div class="settings-grid">
      <article class="card">
        <h3>${icon("settings")} Speed, Threat & Debug ${helpButton("peaceMode", "Difficulty and peace controls")}</h3>
        <p class="meta">Base tick: 10,000ms. Current interval: ${getTickIntervalMs()}ms</p>
        <div class="controls-row">${speedControls}</div>
        <div class="controls-row" style="margin-top:8px">
          <button data-action="debug-sim-ticks" data-amount="1">+1 Tick</button>
          <button data-action="debug-sim-ticks" data-amount="10">+10 Ticks</button>
          <button data-action="debug-sim-ticks" data-amount="100">+100 Ticks</button>
          <button data-action="manual-tick">Manual Tick</button>
          <button data-action="start-tutorial">Run Tutorial</button>
        </div>
        <div class="controls-row" style="margin-top:10px">
          <label class="meta" for="difficultySelect">Difficulty</label>
          <select id="difficultySelect">
            <option value="Easy" ${gameState.settings.difficulty === "Easy" ? "selected" : ""}>Easy</option>
            <option value="Normal" ${gameState.settings.difficulty === "Normal" ? "selected" : ""}>Normal</option>
            <option value="Hard" ${gameState.settings.difficulty === "Hard" ? "selected" : ""}>Hard</option>
          </select>
        </div>
        <div class="controls-row" style="margin-top:8px">
          <label class="meta" for="threatSlider">Threat</label>
          <input id="threatSlider" type="range" min="0" max="100" value="${gameState.settings.threatLevel}" />
          <span id="threatSliderValue" class="badge">${gameState.settings.threatLevel}</span>
        </div>
        <div class="controls-row" style="margin-top:8px">
          <label class="meta"><input id="peaceModeToggle" type="checkbox" ${
            gameState.settings.peaceMode ? "checked" : ""
          } /> Peace Mode</label>
          <label class="meta"><input id="disableEventsToggle" type="checkbox" ${
            gameState.settings.disableRandomEvents ? "checked" : ""
          } /> Disable Random Events</label>
        </div>
        <p class="meta" style="margin-top:8px">AI tension: ${formatNum(gameState.ai?.tension || 0)} | Bandit pressure: ${formatNum(
          gameState.ai?.banditPressure || 0
        )}</p>
        <p class="meta">World Seed: ${gameState.world?.seed}</p>
      </article>

      <article class="card">
        <h3>${icon("save")} Named Save Slots ${helpButton("saves", "Named saves explained")}</h3>
        <div class="controls-row">
          <input id="saveNameInput" type="text" maxlength="60" placeholder="Save name" value="${escapeHtmlAttr(uiState.saveNameDraft)}" />
        </div>
        <div class="controls-row" style="margin-top:8px">
          <button data-action="save-new-slot">Save As New</button>
          <button data-action="save-overwrite-slot" ${selectedSlot ? "" : "disabled"}>Save</button>
        </div>
        <div class="controls-row" style="margin-top:8px">
          <select id="saveSlotSelect">${slotOptions}</select>
          <button data-action="save-load-slot" ${selectedSlot ? "" : "disabled"}>Load</button>
          <button data-action="save-delete-slot" class="danger" ${selectedSlot ? "" : "disabled"}>Delete</button>
        </div>
        <div style="margin-top:8px">${slotList}</div>
      </article>

      <article class="card">
        <h3>${icon("export")} Export / Import ${helpButton("saves", "Exporting and importing safely")}</h3>
        <div class="controls-row">
          <button data-action="save-export-slot" ${selectedSlot ? "" : "disabled"}>Export Selected Slot</button>
          <button data-action="save-export-autosave">Export Autosave</button>
          <button data-action="copy-export">Copy</button>
        </div>
        <label for="exportArea" class="meta">Export JSON</label>
        <textarea id="exportArea">${escapeHtml(uiState.exportDraft)}</textarea>

        <label for="importArea" class="meta">Import JSON</label>
        <textarea id="importArea">${escapeHtml(uiState.importDraft)}</textarea>
        <div class="controls-row">
          <button data-action="import-load">Import & Load</button>
        </div>
      </article>

      <article class="card">
        <h3>${icon("warning")} New Game / Reset</h3>
        <p class="meta">New Game keeps named slots. Reset clears everything.</p>
        <div class="controls-row" style="margin-top:8px">
          <button data-action="settings-new-game">New Game</button>
          <button data-action="settings-reset-all" class="danger">Reset All Saves</button>
        </div>
      </article>
    </div>
  `;
}

function saveAutosave() {
  const payload = {
    version: SAVE_VERSION,
    name: "autosave",
    tickNumber: gameState.tickNumber,
    createdAt: getExistingAutosaveCreatedAt(),
    updatedAt: new Date().toISOString(),
    state: deepClone(gameState),
  };

  localStorage.setItem(STORAGE_KEYS.autosave, JSON.stringify(payload));
}

function getExistingAutosaveCreatedAt() {
  const old = loadAutosavePayload();
  return old?.createdAt || new Date().toISOString();
}

function loadAutosavePayload() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.autosave);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch (_err) {
    return null;
  }
}

function getNamedSaves() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.saves);
    if (!raw) return [];

    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) return parsed;
    if (parsed && Array.isArray(parsed.slots)) return parsed.slots;
    return [];
  } catch (_err) {
    return [];
  }
}

function setNamedSaves(slots) {
  localStorage.setItem(STORAGE_KEYS.saves, JSON.stringify(slots));
}

function saveAsNewSlot() {
  const slots = getNamedSaves();
  const name = (uiState.saveNameDraft || `Slot ${slots.length + 1}`).trim();

  const timestamp = new Date().toISOString();
  const slot = {
    id: createId("slot"),
    name,
    createdAt: timestamp,
    updatedAt: timestamp,
    tickNumber: gameState.tickNumber,
    state: deepClone(gameState),
  };

  slots.push(slot);
  setNamedSaves(slots);
  uiState.selectedSaveSlotId = slot.id;

  if (uiState.activeTab === "settings") {
    renderSettings();
  }
  showToast(`Saved new slot: ${name}`);
}

function overwriteSlot() {
  if (!uiState.selectedSaveSlotId) {
    showToast("Select a slot to overwrite.");
    return;
  }

  const slots = getNamedSaves();
  const slot = slots.find((s) => s.id === uiState.selectedSaveSlotId);
  if (!slot) {
    showToast("Selected slot not found.");
    return;
  }

  slot.name = (uiState.saveNameDraft || slot.name).trim() || slot.name;
  slot.updatedAt = new Date().toISOString();
  slot.tickNumber = gameState.tickNumber;
  slot.state = deepClone(gameState);

  setNamedSaves(slots);
  if (uiState.activeTab === "settings") {
    renderSettings();
  }
  showToast(`Overwrote slot: ${slot.name}`);
}

function loadSelectedSlot() {
  if (!uiState.selectedSaveSlotId) {
    showToast("Select a slot first.");
    return;
  }

  const slots = getNamedSaves();
  const slot = slots.find((s) => s.id === uiState.selectedSaveSlotId);
  if (!slot) {
    showToast("Slot not found.");
    return;
  }

  const check = validateGameStateShape(slot.state);
  if (!check.ok) {
    showToast(`Cannot load slot: ${check.error}`);
    return;
  }

  loadState(slot.state);
  saveAutosave();
  showToast(`Loaded slot: ${slot.name}`);
}

function deleteSelectedSlot() {
  if (!uiState.selectedSaveSlotId) {
    showToast("Select a slot first.");
    return;
  }

  const slots = getNamedSaves();
  const slot = slots.find((s) => s.id === uiState.selectedSaveSlotId);
  if (!slot) {
    showToast("Slot not found.");
    return;
  }

  if (!window.confirm(`Delete save slot '${slot.name}'?`)) return;

  const filtered = slots.filter((s) => s.id !== uiState.selectedSaveSlotId);
  setNamedSaves(filtered);

  uiState.selectedSaveSlotId = filtered.length ? filtered[0].id : "";
  if (uiState.activeTab === "settings") {
    renderSettings();
  }
  showToast("Slot deleted.");
}

function exportSelectedSlot() {
  if (!uiState.selectedSaveSlotId) {
    showToast("Select a slot first.");
    return;
  }

  const slot = getNamedSaves().find((s) => s.id === uiState.selectedSaveSlotId);
  if (!slot) {
    showToast("Slot not found.");
    return;
  }

  uiState.exportDraft = JSON.stringify(slot, null, 2);
  if (uiState.activeTab === "settings") {
    renderSettings();
  }
  showToast("Selected slot exported to textarea.");
}

function exportAutosave() {
  const autosave = loadAutosavePayload();
  if (!autosave) {
    showToast("No autosave found.");
    return;
  }

  uiState.exportDraft = JSON.stringify(autosave, null, 2);
  if (uiState.activeTab === "settings") {
    renderSettings();
  }
  showToast("Autosave exported to textarea.");
}

function copyExportText() {
  if (!uiState.exportDraft.trim()) {
    showToast("Nothing to copy.");
    return;
  }

  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard
      .writeText(uiState.exportDraft)
      .then(() => showToast("Export copied to clipboard."))
      .catch(() => showToast("Copy failed. You can still select and copy manually."));
    return;
  }

  showToast("Clipboard API unavailable. Copy manually from textarea.");
}

function importFromText() {
  if (!uiState.importDraft.trim()) {
    showToast("Paste JSON into Import textarea.");
    return;
  }

  let parsed;
  try {
    parsed = JSON.parse(uiState.importDraft);
  } catch (_err) {
    showToast("Import JSON is invalid.");
    return;
  }

  // Accept either full payload objects ({state: ...}) or a direct GameState object.
  const candidateState = parsed && parsed.state ? parsed.state : parsed;
  const check = validateGameStateShape(candidateState);
  if (!check.ok) {
    showToast(`Import rejected: ${check.error}`);
    return;
  }

  loadState(candidateState);
  saveAutosave();
  showToast("Import loaded successfully.");
}

function loadState(rawState) {
  gameState = sanitizeGameState(rawState);
  ensureSelectedVillageExists();
  renderAll();
  beginLoop();
}

function sanitizeGameState(rawState) {
  const state = deepClone(rawState || {});

  state.tickNumber = safeNumber(state.tickNumber, 0);
  state.selectedVillageId = String(state.selectedVillageId || "");
  state.villages = Array.isArray(state.villages) ? state.villages : [];
  state.mapNodes = Array.isArray(state.mapNodes) ? state.mapNodes : [];
  state.discoveredIntel = state.discoveredIntel && typeof state.discoveredIntel === "object" ? state.discoveredIntel : {};
  state.reports = Array.isArray(state.reports) ? state.reports : [];

  state.settings = state.settings && typeof state.settings === "object" ? state.settings : {};
  state.settings.speedMultiplier = SPEED_OPTIONS.includes(Number(state.settings.speedMultiplier))
    ? Number(state.settings.speedMultiplier)
    : 1;
  state.settings.peaceMode = Boolean(state.settings.peaceMode);
  state.settings.difficulty = ["Easy", "Normal", "Hard"].includes(state.settings.difficulty)
    ? state.settings.difficulty
    : "Normal";
  state.settings.threatLevel = clampInt(safeNumber(state.settings.threatLevel, 50), 0, 100);
  state.settings.disableRandomEvents = Boolean(state.settings.disableRandomEvents);

  state.missions = Array.isArray(state.missions) ? state.missions : [];
  state.lastAttackWins = state.lastAttackWins && typeof state.lastAttackWins === "object" ? state.lastAttackWins : {};
  state.homeVillageId = state.homeVillageId || (state.villages[0] ? state.villages[0].id : "");

  state.enemyCommands = Array.isArray(state.enemyCommands) ? state.enemyCommands : [];
  state.shipments = Array.isArray(state.shipments) ? state.shipments : [];
  state.tutorial = state.tutorial && typeof state.tutorial === "object" ? state.tutorial : {};
  state.tutorial.completed = Boolean(state.tutorial.completed);
  state.tutorial.lastSeenAtTick = safeNumber(state.tutorial.lastSeenAtTick, 0);
  state.ai = state.ai && typeof state.ai === "object" ? state.ai : {};
  state.ai.tension = safeNumber(state.ai.tension, 8);
  state.ai.banditPressure = safeNumber(state.ai.banditPressure, 0);
  state.ai.lastRivalAttackTick = safeNumber(state.ai.lastRivalAttackTick, 0);
  state.ai.lastBanditRaidTick = safeNumber(state.ai.lastBanditRaidTick, 0);
  state.ai.lastExpansionTick = safeNumber(state.ai.lastExpansionTick, 0);
  state.ai.lastWaveTick = safeNumber(state.ai.lastWaveTick, 0);
  state.ai.lastBanditClearedTick = safeNumber(state.ai.lastBanditClearedTick, 0);

  if (!state.world || typeof state.world !== "object") {
    const seed = createWorldSeed();
    const homeVillage = state.villages.find((v) => v.id === state.homeVillageId) || state.villages[0];
    const homeCoord = inferVillageCoordFromLegacy(homeVillage, 500, 500, state.mapNodes);
    state.world = createInitialWorld(seed, homeCoord, homeVillage ? homeVillage.id : "village-home");
  }
  state.world.seed = safeNumber(state.world.seed, createWorldSeed());
  state.world.minCoord = WORLD_CONFIG.minCoord;
  state.world.maxCoord = WORLD_CONFIG.maxCoord;
  state.world.overrides = state.world.overrides && typeof state.world.overrides === "object" ? state.world.overrides : {};

  if (!state.mapView || typeof state.mapView !== "object") {
    state.mapView = {};
  }

  for (let i = 0; i < state.villages.length; i += 1) {
    const village = state.villages[i];
    village.resources = withDefaults(village.resources, createEmptyResources());
    village.caps = withDefaults(village.caps, { warehouseCap: 0, granaryCap: 0 });
    village.fields = withDefaults(village.fields, createLevelMap(FIELD_KEYS, 1));
    village.buildings = withDefaults(village.buildings, createDefaultBuildingLevels());
    village.troops = withDefaults(village.troops, createEmptyTroops());
    village.buildQueue = Array.isArray(village.buildQueue) ? village.buildQueue : [];
    village.trainQueue = village.trainQueue || null;
    village.populationUsed = safeNumber(village.populationUsed, 0);
    village.populationCap = safeNumber(village.populationCap, 1);
    village.role = VILLAGE_ROLES.includes(village.role) ? village.role : i === 0 ? "Capital" : "Forward Base";
    village.templateId = TEMPLATE_PRESETS[village.templateId] ? village.templateId : "balanced";
    village.templateAutopilot = village.templateAutopilot !== undefined ? Boolean(village.templateAutopilot) : false;
    village.worldCoord = inferVillageCoordFromLegacy(village, 500 + i * 6, 500 + i * 4, state.mapNodes);

    const villageNodeId = coordToNodeId(village.worldCoord.x, village.worldCoord.y);
    state.world.overrides[villageNodeId] = {
      ...(state.world.overrides[villageNodeId] || {}),
      id: villageNodeId,
      x: village.worldCoord.x,
      y: village.worldCoord.y,
      name: village.name,
      type: "village",
      owner: "player",
      linkedVillageId: village.id,
      wallLevel: safeNumber(village.buildings.wall, 1),
      defenseBase: Math.max(25, calculateVillagePoints(village)),
      lootProfile: generateLootProfile(state.world.seed, village.worldCoord.x, village.worldCoord.y, "village"),
    };

    refreshVillageDerived(village);
  }

  const anchorVillage = state.villages.find((v) => v.id === state.selectedVillageId) || state.villages[0];
  const defaultCenterX = anchorVillage?.worldCoord?.x ?? 500;
  const defaultCenterY = anchorVillage?.worldCoord?.y ?? 500;
  state.mapView.centerX = clamp(safeNumber(state.mapView.centerX, defaultCenterX), WORLD_CONFIG.minCoord, WORLD_CONFIG.maxCoord);
  state.mapView.centerY = clamp(safeNumber(state.mapView.centerY, defaultCenterY), WORLD_CONFIG.minCoord, WORLD_CONFIG.maxCoord);
  state.mapView.zoomIndex = clampInt(safeNumber(state.mapView.zoomIndex, 1), 0, MAP_ZOOM_LEVELS.length - 1);
  state.mapView.overlays = {
    owners: true,
    loot: false,
    threat: false,
    rings: false,
    ...(state.mapView.overlays || {}),
  };
  state.selectedMapNodeId =
    state.selectedMapNodeId || coordToNodeId(Math.round(state.mapView.centerX), Math.round(state.mapView.centerY));

  return state;
}

function validateGameStateShape(state) {
  const hasNumericResourceSet = (obj) =>
    obj &&
    typeof obj === "object" &&
    RESOURCE_KEYS.every((key) => obj[key] === undefined || Number.isFinite(Number(obj[key])));
  const hasNumericLevelSet = (obj, keys) =>
    obj &&
    typeof obj === "object" &&
    keys.every((key) => obj[key] === undefined || Number.isFinite(Number(obj[key])));

  if (!state || typeof state !== "object") {
    return { ok: false, error: "State must be an object." };
  }
  if (!Number.isFinite(Number(state.tickNumber))) {
    return { ok: false, error: "tickNumber missing or invalid." };
  }
  if (!Array.isArray(state.villages) || state.villages.length === 0) {
    return { ok: false, error: "villages missing." };
  }
  if (!state.world && (!Array.isArray(state.mapNodes) || state.mapNodes.length === 0)) {
    return { ok: false, error: "world/mapNodes missing." };
  }
  if (
    state.settings &&
    state.settings.speedMultiplier !== undefined &&
    !SPEED_OPTIONS.includes(Number(state.settings.speedMultiplier))
  ) {
    return { ok: false, error: "settings.speedMultiplier invalid." };
  }

  for (const village of state.villages) {
    if (!village || typeof village !== "object") return { ok: false, error: "Village object invalid." };
    if (typeof village.id !== "string" || typeof village.name !== "string") {
      return { ok: false, error: "Village id/name invalid." };
    }
    if (!hasNumericResourceSet(village.resources)) {
      return { ok: false, error: `Village ${village.id}: resources invalid.` };
    }
    if (!hasNumericLevelSet(village.fields, FIELD_KEYS)) {
      return { ok: false, error: `Village ${village.id}: fields invalid.` };
    }
    if (!hasNumericLevelSet(village.buildings, BUILDING_KEYS)) {
      return { ok: false, error: `Village ${village.id}: buildings invalid.` };
    }
    if (!hasNumericLevelSet(village.troops, TROOP_KEYS)) {
      return { ok: false, error: `Village ${village.id}: troops invalid.` };
    }
  }

  if (state.world) {
    if (!Number.isFinite(Number(state.world.seed))) {
      return { ok: false, error: "world.seed invalid." };
    }
  } else if (Array.isArray(state.mapNodes)) {
    for (const node of state.mapNodes) {
      if (!node || typeof node !== "object") {
        return { ok: false, error: "Map node invalid." };
      }
      if (typeof node.id !== "string" || typeof node.name !== "string") {
        return { ok: false, error: "Map node id/name invalid." };
      }
      if (!["village", "banditCamp", "ruins", "shrine"].includes(node.type)) {
        return { ok: false, error: `Map node ${node.id}: type invalid.` };
      }
      if (!["player", "neutral", "bandit", "rival"].includes(node.owner)) {
        return { ok: false, error: `Map node ${node.id}: owner invalid.` };
      }
      if (!Number.isFinite(Number(node.defenseBase)) || Number(node.defenseBase) < 0) {
        return { ok: false, error: `Map node ${node.id}: defense invalid.` };
      }
      if (!hasNumericResourceSet(node.lootProfile)) {
        return { ok: false, error: `Map node ${node.id}: loot profile invalid.` };
      }
    }
  }

  return { ok: true };
}

function createInitialState() {
  const homeVillageId = "village-home";
  const worldSeed = createWorldSeed();
  const homeCoord = { x: 500, y: 500 };
  const starterVillage = createStarterVillage(homeVillageId, "Borderhold", homeCoord);
  const world = createInitialWorld(worldSeed, homeCoord, homeVillageId);

  return {
    tickNumber: 0,
    selectedVillageId: homeVillageId,
    villages: [starterVillage],
    mapNodes: [],
    world,
    discoveredIntel: {},
    reports: [],
    settings: {
      speedMultiplier: 1,
      peaceMode: false,
      difficulty: "Normal",
      threatLevel: 50,
      disableRandomEvents: false,
    },
    missions: [],
    selectedMapNodeId: coordToNodeId(homeCoord.x + 2, homeCoord.y - 1),
    mapView: {
      centerX: homeCoord.x,
      centerY: homeCoord.y,
      zoomIndex: 1,
      overlays: { owners: true, loot: false, threat: false, rings: false },
    },
    homeVillageId,
    lastAttackWins: {},
    enemyCommands: [],
    shipments: [],
    tutorial: {
      completed: false,
      lastSeenAtTick: 0,
    },
    ai: {
      tension: 8,
      banditPressure: 0,
      lastRivalAttackTick: 0,
      lastBanditRaidTick: 0,
      lastExpansionTick: 0,
      lastWaveTick: 0,
      lastBanditClearedTick: 0,
    },
  };
}

function createStarterVillage(id, name, coord) {
  const village = {
    id,
    name,
    resources: { wood: 520, stone: 500, iron: 460, food: 540 },
    caps: { warehouseCap: 0, granaryCap: 0 },
    populationUsed: 16,
    populationCap: 0,
    fields: {
      lumber: 1,
      quarry: 1,
      ironMine: 1,
      farm: 1,
    },
    buildings: {
      hq: 1,
      warehouse: 1,
      granary: 1,
      barracks: 1,
      wall: 1,
      watchtower: 0,
    },
    troops: {
      spear: 12,
      sword: 4,
      archer: 0,
      lightCav: 0,
    },
    worldCoord: coord ? { x: coord.x, y: coord.y } : { x: 500, y: 500 },
    role: "Capital",
    templateId: "balanced",
    templateAutopilot: false,
    buildQueue: [],
    trainQueue: null,
  };

  refreshVillageDerived(village);
  return village;
}

function createCapturedVillage(id, name) {
  const village = {
    id,
    name,
    resources: { wood: 250, stone: 250, iron: 250, food: 280 },
    caps: { warehouseCap: 0, granaryCap: 0 },
    populationUsed: 0,
    populationCap: 0,
    fields: {
      lumber: 1,
      quarry: 1,
      ironMine: 1,
      farm: 1,
    },
    buildings: {
      hq: 1,
      warehouse: 1,
      granary: 1,
      barracks: 1,
      wall: 1,
      watchtower: 0,
    },
    troops: createEmptyTroops(),
    worldCoord: { x: 500, y: 500 },
    role: "Forward Base",
    templateId: "frontline",
    templateAutopilot: false,
    buildQueue: [],
    trainQueue: null,
  };

  refreshVillageDerived(village);
  return village;
}

function createWorldSeed() {
  return Math.floor(Date.now() % 1000000000);
}

function createInitialWorld(seed, homeCoord, homeVillageId) {
  const world = {
    seed: seed || createWorldSeed(),
    minCoord: WORLD_CONFIG.minCoord,
    maxCoord: WORLD_CONFIG.maxCoord,
    overrides: {},
  };

  const homeId = coordToNodeId(homeCoord.x, homeCoord.y);
  world.overrides[homeId] = {
    id: homeId,
    x: homeCoord.x,
    y: homeCoord.y,
    name: "Borderhold",
    type: "village",
    owner: "player",
    linkedVillageId: homeVillageId,
    defenseBase: 38,
    wallLevel: 1,
    lootProfile: { wood: 200, stone: 200, iron: 180, food: 190 },
  };

  seedHomeNeighborhood(world, homeCoord);
  return world;
}

function seedHomeNeighborhood(world, homeCoord) {
  const seeds = [
    { dx: 2, dy: -1, owner: "neutral", type: "village", name: "Ashbrook", defenseBase: 62, wallLevel: 1 },
    { dx: -3, dy: 2, owner: "neutral", type: "village", name: "Stone Ford", defenseBase: 68, wallLevel: 1 },
    { dx: 4, dy: 4, owner: "bandit", type: "banditCamp", name: "Scrap Hollow Camp", defenseBase: 95, wallLevel: 0 },
    { dx: -5, dy: -4, owner: "bandit", type: "banditCamp", name: "Crowfire Camp", defenseBase: 112, wallLevel: 0 },
    { dx: 7, dy: -6, owner: "rival", type: "village", name: "Ironcrest", defenseBase: 138, wallLevel: 4 },
    { dx: -6, dy: 7, owner: "neutral", type: "ruins", name: "Sunken Ruins", defenseBase: 40, wallLevel: 0 },
    { dx: 9, dy: 6, owner: "neutral", type: "shrine", name: "Shrine of Oaks", defenseBase: 45, wallLevel: 0 },
  ];

  seeds.forEach((seedNode) => {
    const x = clampInt(homeCoord.x + seedNode.dx, WORLD_CONFIG.minCoord, WORLD_CONFIG.maxCoord);
    const y = clampInt(homeCoord.y + seedNode.dy, WORLD_CONFIG.minCoord, WORLD_CONFIG.maxCoord);
    const id = coordToNodeId(x, y);
    world.overrides[id] = {
      id,
      x,
      y,
      name: seedNode.name,
      type: seedNode.type,
      owner: seedNode.owner,
      defenseBase: seedNode.defenseBase,
      wallLevel: seedNode.wallLevel,
      lootProfile: generateLootProfile(world.seed, x, y, seedNode.type),
    };
  });
}

function refreshVillageDerived(village) {
  village.caps.warehouseCap = calcWarehouseCap(village.buildings.warehouse);
  village.caps.granaryCap = calcGranaryCap(village.buildings.granary);
  village.populationCap = calcPopulationCap(village.fields.farm);

  clampResourcesToCaps(village);
  village.populationUsed = Math.max(0, Math.floor(village.populationUsed));
}

function clampResourcesToCaps(village) {
  village.resources.wood = clamp(village.resources.wood, 0, village.caps.warehouseCap);
  village.resources.stone = clamp(village.resources.stone, 0, village.caps.warehouseCap);
  village.resources.iron = clamp(village.resources.iron, 0, village.caps.warehouseCap);
  village.resources.food = Math.min(village.resources.food, village.caps.granaryCap);
}

function getVillageProductionPerTick(village) {
  return {
    wood: calcFieldProduction(FIELD_DEFS.lumber.baseProduction, village.fields.lumber),
    stone: calcFieldProduction(FIELD_DEFS.quarry.baseProduction, village.fields.quarry),
    iron: calcFieldProduction(FIELD_DEFS.ironMine.baseProduction, village.fields.ironMine),
    food: calcFieldProduction(FIELD_DEFS.farm.baseProduction, village.fields.farm),
  };
}

function getTroopUpkeep(troops) {
  return TROOP_KEYS.reduce((sum, key) => sum + (troops[key] || 0) * TROOP_DEFS[key].upkeep, 0);
}

function getBuildQueueLimit(village) {
  return village.buildings.hq >= 5 ? 2 : 1;
}

function getUpgradeDisplayName(targetType, key) {
  if (targetType === "field") return FIELD_DEFS[key] ? FIELD_DEFS[key].name : key;
  return BUILDING_DEFS[key] ? BUILDING_DEFS[key].name : key;
}

function readMapTroopDraftForSelection() {
  const village = getSelectedVillage();
  const nodeId = gameState.selectedMapNodeId;
  const draftKey = getMapDraftKey(nodeId, village ? village.id : "");

  const troops = createEmptyTroops();
  for (const troop of TROOP_KEYS) {
    troops[troop] = clampInt(getMapDraftValue(draftKey, troop), 0, 100000);
  }
  return troops;
}

function getMapDraftKey(nodeId = gameState.selectedMapNodeId, villageId = gameState.selectedVillageId) {
  return `${villageId || ""}:${nodeId || ""}`;
}

function getMapDraftValue(draftKey, troopKey) {
  if (!uiState.mapTroopDraft[draftKey]) {
    uiState.mapTroopDraft[draftKey] = {};
  }
  const value = uiState.mapTroopDraft[draftKey][troopKey];
  return Number.isFinite(Number(value)) ? Math.max(0, Math.floor(Number(value))) : 0;
}

function setMapDraftValue(draftKey, troopKey, value) {
  if (!uiState.mapTroopDraft[draftKey]) {
    uiState.mapTroopDraft[draftKey] = {};
  }
  uiState.mapTroopDraft[draftKey][troopKey] = clampInt(value, 0, 100000);
}

function addReport(type, text) {
  gameState.reports.push({
    id: createId("report"),
    type,
    tick: gameState.tickNumber,
    text,
    createdAt: new Date().toISOString(),
  });

  if (gameState.reports.length > MAX_REPORTS) {
    gameState.reports.splice(0, gameState.reports.length - MAX_REPORTS);
  }
}

function renderTroopTable(troops) {
  return `
    <table class="table-like">
      <thead>
        <tr>
          <th>Troop</th>
          <th>Count</th>
          <th>Attack</th>
          <th>Defense</th>
          <th>Carry</th>
        </tr>
      </thead>
      <tbody>
        ${TROOP_KEYS.map(
          (key) => `
            <tr>
              <td>${icon(key)} ${escapeHtml(TROOP_DEFS[key].name)}</td>
              <td>${formatNum(troops[key])}</td>
              <td>${TROOP_DEFS[key].attack}</td>
              <td>${TROOP_DEFS[key].defense}</td>
              <td>${TROOP_DEFS[key].carry}</td>
            </tr>
          `
        ).join("")}
      </tbody>
    </table>
  `;
}

function renderResourceRows(resources) {
  return RESOURCE_KEYS.map((key) => `${capitalize(key)}: ${formatNum(resources[key])}`).join(" | ");
}

function canAfford(wallet, cost) {
  return RESOURCE_KEYS.every((resource) => (wallet[resource] || 0) >= (cost[resource] || 0));
}

function spendResources(wallet, cost) {
  for (const resource of RESOURCE_KEYS) {
    wallet[resource] = Math.max(0, (wallet[resource] || 0) - (cost[resource] || 0));
  }
}

function multiplyResourceCost(cost, amount) {
  return {
    wood: Math.floor((cost.wood || 0) * amount),
    stone: Math.floor((cost.stone || 0) * amount),
    iron: Math.floor((cost.iron || 0) * amount),
    food: Math.floor((cost.food || 0) * amount),
  };
}

function findVillageById(villageId) {
  return gameState.villages.find((v) => v.id === villageId) || null;
}

function findNodeById(nodeId) {
  if (!nodeId) return null;
  const coord = nodeIdToCoord(nodeId);
  if (coord) {
    return getWorldNodeAt(coord.x, coord.y);
  }
  if (Array.isArray(gameState.mapNodes)) {
    const legacy = gameState.mapNodes.find((n) => n.id === nodeId);
    if (legacy) return legacy;
  }
  return null;
}

function findNodeName(nodeId) {
  const node = findNodeById(nodeId);
  return node ? node.name : nodeId;
}

function findVillageName(villageId) {
  const village = findVillageById(villageId);
  return village ? village.name : "Unknown";
}

function coordToNodeId(x, y) {
  return `coord:${Math.round(x)}:${Math.round(y)}`;
}

function nodeIdToCoord(nodeId) {
  const match = String(nodeId || "").match(/^coord:(-?\d+):(-?\d+)$/);
  if (!match) return null;
  return { x: Number(match[1]), y: Number(match[2]) };
}

function inferVillageCoordFromLegacy(village, fallbackX, fallbackY, legacyMapNodes = null) {
  if (village?.worldCoord && Number.isFinite(Number(village.worldCoord.x)) && Number.isFinite(Number(village.worldCoord.y))) {
    return {
      x: clampInt(village.worldCoord.x, WORLD_CONFIG.minCoord, WORLD_CONFIG.maxCoord),
      y: clampInt(village.worldCoord.y, WORLD_CONFIG.minCoord, WORLD_CONFIG.maxCoord),
    };
  }
  if (Array.isArray(legacyMapNodes || gameState?.mapNodes)) {
    const source = legacyMapNodes || gameState.mapNodes;
    const mapped = source.find((node) => node.linkedVillageId === village?.id);
    if (mapped && Number.isFinite(Number(mapped.x)) && Number.isFinite(Number(mapped.y))) {
      return {
        x: clampInt(mapped.x, WORLD_CONFIG.minCoord, WORLD_CONFIG.maxCoord),
        y: clampInt(mapped.y, WORLD_CONFIG.minCoord, WORLD_CONFIG.maxCoord),
      };
    }
  }
  return {
    x: clampInt(fallbackX, WORLD_CONFIG.minCoord, WORLD_CONFIG.maxCoord),
    y: clampInt(fallbackY, WORLD_CONFIG.minCoord, WORLD_CONFIG.maxCoord),
  };
}

function getWorldNodeAt(x, y) {
  const cx = clampInt(x, WORLD_CONFIG.minCoord, WORLD_CONFIG.maxCoord);
  const cy = clampInt(y, WORLD_CONFIG.minCoord, WORLD_CONFIG.maxCoord);
  const id = coordToNodeId(cx, cy);

  const override = gameState.world?.overrides?.[id];
  if (override?.removed) return null;

  // Player villages always exist as world village nodes.
  const playerVillage = gameState.villages.find((v) => v.worldCoord?.x === cx && v.worldCoord?.y === cy);
  if (playerVillage) {
    return {
      id,
      x: cx,
      y: cy,
      name: playerVillage.name,
      type: "village",
      owner: "player",
      linkedVillageId: playerVillage.id,
      defenseBase: Math.max(30, calculateVillagePoints(playerVillage)),
      wallLevel: playerVillage.buildings.wall || 0,
      lootProfile: generateLootProfile(gameState.world.seed, cx, cy, "village"),
      terrain: getTerrainAt(cx, cy),
      poiVisited: false,
    };
  }

  const base = generateBaseWorldNode(cx, cy);
  if (!base && !override) return null;

  const merged = {
    ...(base || {}),
    ...(override || {}),
    id,
    x: cx,
    y: cy,
  };
  merged.terrain = getTerrainAt(cx, cy);
  merged.lootProfile = withDefaults(merged.lootProfile, generateLootProfile(gameState.world.seed, cx, cy, merged.type));
  merged.wallLevel = safeNumber(merged.wallLevel, 0);
  merged.defenseBase = safeNumber(merged.defenseBase, 30);
  merged.owner = merged.owner || "neutral";
  merged.type = merged.type || "village";
  merged.name = merged.name || generateNodeName(cx, cy, merged.type);
  merged.poiVisited = Boolean(merged.poiVisited);

  if (merged.type === "village" && merged.owner !== "player") {
    const growth = getExternalVillageGrowth(merged);
    merged.wallLevel = Math.max(merged.wallLevel, growth.wallLevel);
    merged.defenseBase = Math.floor(merged.defenseBase + growth.defenseBonus);
    merged.points = growth.points;
    merged.externalGrowth = growth;
    merged.lootProfile = scaleResourceSet(merged.lootProfile, growth.lootMultiplier);
  }

  return merged;
}

function setWorldNodeOverride(nodeId, patch) {
  if (!gameState.world || !gameState.world.overrides) return;
  gameState.world.overrides[nodeId] = {
    ...(gameState.world.overrides[nodeId] || {}),
    ...(patch || {}),
  };
}

function generateBaseWorldNode(x, y) {
  const id = coordToNodeId(x, y);
  const nearHome = isNearHomeCoord(x, y, WORLD_CONFIG.homeSafeRadius);
  const roll = seededCoord(gameState.world.seed, x, y, 1);
  const terrain = getTerrainAt(x, y);

  if (roll < WORLD_CONFIG.villageChance) {
    const rivalChance = nearHome
      ? 0.02
      : clamp(
          WORLD_CONFIG.rivalBaseChance + (distanceToHomeCoord(x, y) / 900) * 0.32 + (terrain === "hills" ? 0.05 : 0),
          0.05,
          0.78
        );
    const ownerRoll = seededCoord(gameState.world.seed, x, y, 2);
    const owner = ownerRoll < rivalChance ? "rival" : "neutral";
    return {
      id,
      x,
      y,
      name: generateNodeName(x, y, "village"),
      type: "village",
      owner,
      defenseBase: Math.floor(40 + seededCoord(gameState.world.seed, x, y, 3) * 150),
      wallLevel: owner === "rival" ? 2 + Math.floor(seededCoord(gameState.world.seed, x, y, 4) * 5) : Math.floor(seededCoord(gameState.world.seed, x, y, 5) * 3),
      lootProfile: generateLootProfile(gameState.world.seed, x, y, "village"),
    };
  }

  if (roll < WORLD_CONFIG.villageChance + WORLD_CONFIG.banditChance) {
    return {
      id,
      x,
      y,
      name: `${generateNodeName(x, y, "banditCamp")} Camp`,
      type: "banditCamp",
      owner: "bandit",
      defenseBase: Math.floor(75 + seededCoord(gameState.world.seed, x, y, 6) * 180),
      wallLevel: 0,
      lootProfile: generateLootProfile(gameState.world.seed, x, y, "banditCamp"),
    };
  }

  if (roll < WORLD_CONFIG.villageChance + WORLD_CONFIG.banditChance + WORLD_CONFIG.poiChance) {
    const poiType = seededCoord(gameState.world.seed, x, y, 7) > 0.5 ? "ruins" : "shrine";
    return {
      id,
      x,
      y,
      name: generateNodeName(x, y, poiType),
      type: poiType,
      owner: "neutral",
      defenseBase: Math.floor(35 + seededCoord(gameState.world.seed, x, y, 8) * 70),
      wallLevel: 0,
      lootProfile: generateLootProfile(gameState.world.seed, x, y, poiType),
      poiVisited: false,
    };
  }

  return null;
}

function getTerrainAt(x, y, seed = gameState?.world?.seed || 0) {
  const noiseA = seededCoord(seed, x, y, 17);
  const noiseB = seededCoord(seed, Math.floor(x / 2), Math.floor(y / 2), 19);
  const noise = (noiseA * 0.65 + noiseB * 0.35);
  if (noise < 0.28) return "plains";
  if (noise < 0.56) return "forest";
  if (noise < 0.78) return "hills";
  return "swamp";
}

function generateLootProfile(seed, x, y, type) {
  const baseByType = {
    village: 220,
    banditCamp: 360,
    ruins: 280,
    shrine: 240,
  };
  const base = baseByType[type] || 200;
  const terrain = getTerrainAt(x, y, seed);
  const terrainFactor =
    terrain === "forest" ? { wood: 1.25, stone: 0.9, iron: 0.85, food: 1.1 } :
    terrain === "hills" ? { wood: 0.9, stone: 1.2, iron: 1.25, food: 0.92 } :
    terrain === "swamp" ? { wood: 1.1, stone: 0.88, iron: 0.9, food: 1.35 } :
    { wood: 1, stone: 1, iron: 1, food: 1 };

  return {
    wood: Math.floor(base * terrainFactor.wood * (0.7 + seededCoord(seed, x, y, 20) * 0.8)),
    stone: Math.floor(base * terrainFactor.stone * (0.7 + seededCoord(seed, x, y, 21) * 0.8)),
    iron: Math.floor(base * terrainFactor.iron * (0.7 + seededCoord(seed, x, y, 22) * 0.8)),
    food: Math.floor(base * terrainFactor.food * (0.7 + seededCoord(seed, x, y, 23) * 0.8)),
  };
}

function generateNodeName(x, y, type) {
  const first = ["Ash", "Stone", "Raven", "Oak", "Wolf", "Mist", "Iron", "Cinder", "Moon", "Frost"];
  const second = ["hold", "ford", "watch", "vale", "crest", "hollow", "gate", "point", "mere", "field"];
  const a = first[Math.floor(seededCoord(gameState.world.seed, x, y, 31) * first.length)];
  const b = second[Math.floor(seededCoord(gameState.world.seed, x, y, 32) * second.length)];
  if (type === "shrine") return `${a} Shrine`;
  if (type === "ruins") return `${a} Ruins`;
  if (type === "banditCamp") return `${a}${b}`;
  return `${a}${b}`;
}

function seededCoord(seed, x, y, salt) {
  return seededRandom(hashString(`${seed}|${x}|${y}|${salt}`));
}

function calcDistanceTicksBetweenCoords(fromCoord, toCoord) {
  if (!fromCoord || !toCoord) return 1;
  const dx = safeNumber(fromCoord.x, 0) - safeNumber(toCoord.x, 0);
  const dy = safeNumber(fromCoord.y, 0) - safeNumber(toCoord.y, 0);
  const distance = Math.sqrt(dx * dx + dy * dy);
  return Math.max(1, Math.ceil(distance / 6));
}

function isNearHomeCoord(x, y, radius) {
  const home = findVillageById(gameState.homeVillageId);
  if (!home?.worldCoord) return false;
  const dx = x - home.worldCoord.x;
  const dy = y - home.worldCoord.y;
  return dx * dx + dy * dy <= radius * radius;
}

function distanceToHomeCoord(x, y) {
  const home = findVillageById(gameState.homeVillageId);
  if (!home?.worldCoord) return 0;
  const dx = x - home.worldCoord.x;
  const dy = y - home.worldCoord.y;
  return Math.sqrt(dx * dx + dy * dy);
}

function getNodeLootScore(node) {
  if (!node?.lootProfile) return 0;
  return RESOURCE_KEYS.reduce((sum, key) => sum + (node.lootProfile[key] || 0), 0);
}

function getThreatScaleFactor() {
  return 0.4 + (gameState.settings.threatLevel || 50) / 130;
}

function getThreatAtCoord(x, y) {
  const rivalBias = seededCoord(gameState.world.seed, x, y, 41) * 0.6;
  const banditBias = seededCoord(gameState.world.seed, x, y, 42) * 0.45;
  const node = getWorldNodeAt(x, y);
  const ownerBoost = node?.owner === "rival" ? 0.4 : node?.owner === "bandit" ? 0.3 : 0;
  const tensionBoost = clamp((gameState.ai?.tension || 0) / 180, 0, 0.7);
  return clamp(rivalBias + banditBias + ownerBoost + tensionBoost, 0, 1);
}

function getExternalVillageGrowth(node) {
  const nodeHash = hashString(node.id || `${node.x}|${node.y}`);
  const ownerRate = node.owner === "rival" ? 56 : node.owner === "neutral" ? 86 : 74;
  const startOffset = nodeHash % (ownerRate * 2);
  const stages = Math.max(0, Math.floor((gameState.tickNumber + startOffset) / ownerRate));

  const hqLevel = 1 + Math.floor(stages / 8);
  const economyLevel = 1 + Math.floor(stages / 6);
  const militaryLevel = 1 + Math.floor(stages / 7);
  const wallLevel = clampInt((node.wallLevel || 1) + Math.floor(stages / 10), 1, 20);
  const defenseBonus = stages * 5 + economyLevel * 8 + militaryLevel * 9 + wallLevel * 6;

  const ownerBase = node.owner === "rival" ? 220 : 150;
  const points =
    ownerBase +
    stages * 14 +
    hqLevel * 28 +
    economyLevel * 24 +
    militaryLevel * 20 +
    wallLevel * 18;

  const lootMultiplier = clamp(1 + stages * 0.012, 1, 2.3);
  return {
    stages,
    hqLevel,
    economyLevel,
    militaryLevel,
    wallLevel,
    defenseBonus,
    points,
    lootMultiplier,
  };
}

function scaleResourceSet(resources, multiplier) {
  const result = createEmptyResources();
  for (const key of RESOURCE_KEYS) {
    result[key] = Math.floor((resources[key] || 0) * multiplier);
  }
  return result;
}

function calculateVillagePoints(village) {
  const fieldPoints = FIELD_KEYS.reduce((sum, key) => sum + (village.fields[key] || 0) * 6, 0);
  const buildingPoints = BUILDING_KEYS.reduce((sum, key) => sum + (village.buildings[key] || 0) * 10, 0);
  const troopPoints = Math.floor(sumTroops(village.troops) * 1.5);
  return fieldPoints + buildingPoints + troopPoints;
}

function sumTroops(troops) {
  return TROOP_KEYS.reduce((sum, key) => sum + (troops[key] || 0), 0);
}

function getVillageWarnings(village) {
  const warnings = [];
  if (village.resources.food < 0) warnings.push("Starving");
  if (isManagerUnlocked() && village.buildQueue.length === 0 && village.templateAutopilot) warnings.push("Queue idle");
  if (village.populationUsed >= village.populationCap * 0.95) warnings.push("Pop cap");
  if ((gameState.enemyCommands || []).some((cmd) => cmd.toVillageId === village.id)) warnings.push("Incoming");
  return warnings;
}

function isManagerUnlocked() {
  return (gameState?.villages?.length || 0) >= MANAGER_UNLOCK_VILLAGES;
}

function selectedManagerVillageIds() {
  return Object.entries(uiState.managerSelectedVillageIds)
    .filter((entry) => Boolean(entry[1]))
    .map((entry) => entry[0])
    .filter((id) => Boolean(findVillageById(id)));
}

function setManagerSelectionForAll(selected) {
  if (!isManagerUnlocked()) return;
  const next = {};
  for (const village of gameState.villages) {
    next[village.id] = Boolean(selected);
  }
  uiState.managerSelectedVillageIds = next;
}

function applyRoleToSelectedVillages() {
  if (!isManagerUnlocked()) {
    showToast(`Village Manager unlocks at ${MANAGER_UNLOCK_VILLAGES} villages.`);
    return;
  }
  const villageIds = selectedManagerVillageIds();
  if (!villageIds.length) {
    showToast("Select villages in Village Manager first.");
    return;
  }
  const role = VILLAGE_ROLES.includes(uiState.managerRoleDraft) ? uiState.managerRoleDraft : "Capital";
  villageIds.forEach((id) => {
    const village = findVillageById(id);
    if (village) village.role = role;
  });
  addReport("manager", `Role '${role}' applied to ${villageIds.length} village(s).`);
  saveAutosave();
  renderActiveTab();
}

function applyTemplateToSelectedVillages() {
  if (!isManagerUnlocked()) {
    showToast(`Village Manager unlocks at ${MANAGER_UNLOCK_VILLAGES} villages.`);
    return;
  }
  const villageIds = selectedManagerVillageIds();
  if (!villageIds.length) {
    showToast("Select villages in Village Manager first.");
    return;
  }
  const templateId = TEMPLATE_PRESETS[uiState.managerTemplateDraft] ? uiState.managerTemplateDraft : "balanced";
  villageIds.forEach((id) => {
    const village = findVillageById(id);
    if (village) village.templateId = templateId;
  });
  addReport("manager", `Template '${TEMPLATE_PRESETS[templateId].name}' assigned to ${villageIds.length} village(s).`);
  saveAutosave();
  renderActiveTab();
}

function toggleAutopilotForSelectedVillages(enabled) {
  if (!isManagerUnlocked()) {
    showToast(`Village Manager unlocks at ${MANAGER_UNLOCK_VILLAGES} villages.`);
    return;
  }
  const villageIds = selectedManagerVillageIds();
  if (!villageIds.length) {
    showToast("Select villages in Village Manager first.");
    return;
  }
  villageIds.forEach((id) => {
    const village = findVillageById(id);
    if (village) village.templateAutopilot = Boolean(enabled);
  });
  addReport(
    "manager",
    `Template autopilot ${enabled ? "enabled" : "disabled"} for ${villageIds.length} village(s).`
  );
  saveAutosave();
  renderActiveTab();
}

function sendManualShipment() {
  const fromId = document.getElementById("shipmentFromSelect")?.value;
  const toId = document.getElementById("shipmentToSelect")?.value;
  if (!fromId || !toId || fromId === toId) {
    showToast("Choose different source and destination villages.");
    return;
  }

  const fromVillage = findVillageById(fromId);
  const toVillage = findVillageById(toId);
  if (!fromVillage || !toVillage) return;

  const resources = {
    wood: clampInt(document.getElementById("shipWoodInput")?.value, 0, 1000000),
    stone: clampInt(document.getElementById("shipStoneInput")?.value, 0, 1000000),
    iron: clampInt(document.getElementById("shipIronInput")?.value, 0, 1000000),
    food: clampInt(document.getElementById("shipFoodInput")?.value, 0, 1000000),
  };

  createShipment(fromVillage, toVillage, resources);
}

function sendShipmentByPreset(mode) {
  const fromId = document.getElementById("shipmentFromSelect")?.value;
  const toId = document.getElementById("shipmentToSelect")?.value;
  if (!fromId || !toId || fromId === toId) {
    showToast("Choose different source and destination villages.");
    return;
  }

  const fromVillage = findVillageById(fromId);
  const toVillage = findVillageById(toId);
  if (!fromVillage || !toVillage) return;

  const reservePct = mode === "surplus80" ? 80 : 35;
  const warehouseFloor = Math.floor(fromVillage.caps.warehouseCap * (reservePct / 100));
  const granaryFloor = Math.floor(fromVillage.caps.granaryCap * (reservePct / 100));
  const resources = {
    wood: Math.max(0, fromVillage.resources.wood - warehouseFloor),
    stone: Math.max(0, fromVillage.resources.stone - warehouseFloor),
    iron: Math.max(0, fromVillage.resources.iron - warehouseFloor),
    food: Math.max(0, fromVillage.resources.food - granaryFloor),
  };

  createShipment(fromVillage, toVillage, resources);
}

function createShipment(fromVillage, toVillage, resources) {
  const total = RESOURCE_KEYS.reduce((sum, key) => sum + (resources[key] || 0), 0);
  if (total <= 0) {
    showToast("No resources to send.");
    return;
  }

  for (const resource of RESOURCE_KEYS) {
    resources[resource] = Math.min(resources[resource], fromVillage.resources[resource]);
  }

  const postTotal = RESOURCE_KEYS.reduce((sum, key) => sum + (resources[key] || 0), 0);
  if (postTotal <= 0) {
    showToast("Source village does not have enough resources.");
    return;
  }

  for (const resource of RESOURCE_KEYS) {
    fromVillage.resources[resource] -= resources[resource];
  }
  clampResourcesToCaps(fromVillage);

  const eta = calcDistanceTicksBetweenCoords(fromVillage.worldCoord, toVillage.worldCoord);
  gameState.shipments.push({
    id: createId("shipment"),
    fromVillageId: fromVillage.id,
    toVillageId: toVillage.id,
    resources: deepClone(resources),
    remainingTicks: eta,
    totalTicks: eta,
    createdAtTick: gameState.tickNumber,
  });

  addReport(
    "shipment",
    `${fromVillage.name} sent shipment to ${toVillage.name} (${eta} ticks): ${formatResources(resources)}`
  );
  saveAutosave();
  renderActiveTab();
}

function scheduleRivalExpansion() {
  if (gameState.settings.peaceMode) return false;

  const candidates = [];
  const home = findVillageById(gameState.homeVillageId);
  const baseCoord = home?.worldCoord || { x: 500, y: 500 };
  for (let i = 0; i < 48; i += 1) {
    const angle = seededRandom(gameState.tickNumber + i * 7 + gameState.world.seed) * Math.PI * 2;
    const radius = 20 + Math.floor(seededRandom(gameState.tickNumber + i * 11 + 3) * 95);
    const x = clampInt(baseCoord.x + Math.cos(angle) * radius, WORLD_CONFIG.minCoord, WORLD_CONFIG.maxCoord);
    const y = clampInt(baseCoord.y + Math.sin(angle) * radius, WORLD_CONFIG.minCoord, WORLD_CONFIG.maxCoord);
    const node = getWorldNodeAt(x, y);
    if (!node || node.type !== "village" || node.owner !== "neutral") continue;
    const score = getNodeLootScore(node) - calcDistanceTicksBetweenCoords(baseCoord, { x, y }) * 14;
    candidates.push({ node, score });
  }

  if (!candidates.length) return false;
  candidates.sort((a, b) => b.score - a.score);
  const pick = candidates[0].node;
  setWorldNodeOverride(pick.id, {
    owner: "rival",
    wallLevel: Math.max(2, pick.wallLevel || 1),
  });
  addReport("warning", `Rival expansion: ${pick.name} (${pick.x}|${pick.y}) has fallen under rival control.`);
  return true;
}

function scheduleRivalAttack(isWave) {
  if (gameState.settings.peaceMode) return false;
  if (!gameState.villages.length) return false;

  const targets = gameState.villages
    .map((village) => {
      const points = calculateVillagePoints(village);
      const troopDefense = TROOP_KEYS.reduce((sum, key) => sum + village.troops[key] * TROOP_DEFS[key].defense, 0);
      const nearestRival = findAnyRivalNodeNear(village.worldCoord.x, village.worldCoord.y, 30);
      const rivalDistance = nearestRival
        ? calcDistanceTicksBetweenCoords(nearestRival, village.worldCoord)
        : 14;
      const borderBias = Math.max(0, 14 - rivalDistance) * 42;
      const vulnerability = points * 1.2 - troopDefense * 0.18 - village.buildings.wall * 120 + borderBias;
      return { village, vulnerability, points, rivalDistance };
    })
    .sort((a, b) => b.vulnerability - a.vulnerability);

  const target = targets[0]?.village;
  if (!target) return false;

  let nearbyRival = findAnyRivalNodeNear(target.worldCoord.x, target.worldCoord.y, 24) ||
    getWorldNodeAt(
      clampInt(target.worldCoord.x + 12, WORLD_CONFIG.minCoord, WORLD_CONFIG.maxCoord),
      clampInt(target.worldCoord.y - 9, WORLD_CONFIG.minCoord, WORLD_CONFIG.maxCoord)
    );
  if (!nearbyRival) {
    const rx = clampInt(target.worldCoord.x + 10, WORLD_CONFIG.minCoord, WORLD_CONFIG.maxCoord);
    const ry = clampInt(target.worldCoord.y - 10, WORLD_CONFIG.minCoord, WORLD_CONFIG.maxCoord);
    nearbyRival = { id: coordToNodeId(rx, ry), name: "Rival Outriders", x: rx, y: ry };
  }

  const threatScale = getThreatScaleFactor();
  const difficulty = gameState.settings.difficulty || "Normal";
  const basePower = AI_CONFIG.baseIncomingPower[difficulty] || AI_CONFIG.baseIncomingPower.Normal;
  const power = Math.floor(basePower * (1 + (gameState.ai.tension || 0) / 120) * threatScale * (isWave ? 0.78 : 1));
  const warningBonus = calcWarningBonusTicks(target);
  const eta = calcDistanceTicksBetweenCoords(nearbyRival, target.worldCoord) + warningBonus;

  gameState.enemyCommands.push({
    id: createId("enemycmd"),
    faction: "rival",
    type: "attack",
    fromNodeId: nearbyRival.id,
    originLabel: `${nearbyRival.name} (${nearbyRival.x}|${nearbyRival.y})`,
    toVillageId: target.id,
    power,
    remainingTicks: eta,
    totalTicks: eta,
    wave: Boolean(isWave),
    createdAtTick: gameState.tickNumber,
  });

  addReport(
    "warning",
    `Rival attack detected on ${target.name}. ETA ${eta} ticks. ${warningBonus ? `(Watchtower warning +${warningBonus})` : ""}`
  );

  if (isWave && targets[1]) {
    const nextTarget = targets
      .slice(1)
      .map((entry) => ({
        village: entry.village,
        dist: calcDistanceTicksBetweenCoords(target.worldCoord, entry.village.worldCoord),
      }))
      .sort((a, b) => a.dist - b.dist)[0]?.village;
    if (!nextTarget) return true;
    const secondEta = Math.max(2, eta - 2);
    gameState.enemyCommands.push({
      id: createId("enemycmd"),
      faction: "rival",
      type: "attack",
      fromNodeId: nearbyRival.id,
      originLabel: `${nearbyRival.name} (${nearbyRival.x}|${nearbyRival.y})`,
      toVillageId: nextTarget.id,
      power: Math.floor(power * 0.86),
      remainingTicks: secondEta,
      totalTicks: secondEta,
      wave: true,
      createdAtTick: gameState.tickNumber,
    });
  }

  return true;
}

function scheduleBanditRaid() {
  if (gameState.settings.peaceMode) return false;
  if (!gameState.villages.length) return false;

  const ticksSinceClear = gameState.tickNumber - (gameState.ai.lastBanditClearedTick || 0);
  if (ticksSinceClear > 20) {
    gameState.ai.banditPressure = clamp(gameState.ai.banditPressure + 1.2, 0, 120);
  } else {
    gameState.ai.banditPressure = clamp(gameState.ai.banditPressure + 0.3, 0, 120);
  }

  const target = gameState.villages[Math.floor(seededRandom(gameState.tickNumber + 91) * gameState.villages.length)];
  if (!target) return false;

  let camp = findAnyBanditNodeNear(target.worldCoord.x, target.worldCoord.y, 18) ||
    getWorldNodeAt(
      clampInt(target.worldCoord.x - 8, WORLD_CONFIG.minCoord, WORLD_CONFIG.maxCoord),
      clampInt(target.worldCoord.y + 7, WORLD_CONFIG.minCoord, WORLD_CONFIG.maxCoord)
    );
  if (!camp) {
    const bx = clampInt(target.worldCoord.x - 9, WORLD_CONFIG.minCoord, WORLD_CONFIG.maxCoord);
    const by = clampInt(target.worldCoord.y + 8, WORLD_CONFIG.minCoord, WORLD_CONFIG.maxCoord);
    camp = { id: coordToNodeId(bx, by), name: "Bandit Raiders", x: bx, y: by };
  }

  const power = Math.floor(180 + gameState.ai.banditPressure * 4 + seededCoord(gameState.world.seed, target.worldCoord.x, target.worldCoord.y, 90) * 120);
  const eta = calcDistanceTicksBetweenCoords(camp, target.worldCoord) + Math.floor(calcWarningBonusTicks(target) / 2);
  gameState.enemyCommands.push({
    id: createId("enemycmd"),
    faction: "bandit",
    type: "raid",
    fromNodeId: camp.id,
    originLabel: `${camp.name} (${camp.x}|${camp.y})`,
    toVillageId: target.id,
    power,
    remainingTicks: eta,
    totalTicks: eta,
    wave: false,
    createdAtTick: gameState.tickNumber,
  });
  addReport("warning", `Bandit raiders are moving on ${target.name}. ETA ${eta} ticks.`);
  return true;
}

function resolveEnemyCommand(command) {
  const village = findVillageById(command.toVillageId);
  if (!village) return;

  const troopDefense = TROOP_KEYS.reduce((sum, key) => sum + village.troops[key] * TROOP_DEFS[key].defense, 0);
  const wallDefense = (village.buildings.wall || 0) * 95;
  const defenderPower = troopDefense + wallDefense + 140;

  const seed = hashString(`${command.id}|${gameState.tickNumber}`);
  const attackerPower = command.power * (0.92 + seededRandom(seed + 5) * 0.2);
  const defenderAdjusted = defenderPower * (0.92 + seededRandom(seed + 12) * 0.2);

  const attackerWon = attackerPower > defenderAdjusted;
  const casualtyRatio = clamp(attackerPower / Math.max(1, attackerPower + defenderAdjusted), 0.15, 0.95);

  const lost = createEmptyTroops();
  for (const troop of TROOP_KEYS) {
    const count = village.troops[troop];
    if (!count) continue;
    const dead = Math.min(count, Math.floor(count * (attackerWon ? casualtyRatio * 0.5 : casualtyRatio * 0.28)));
    village.troops[troop] -= dead;
    lost[troop] = dead;
    village.populationUsed = Math.max(0, village.populationUsed - dead * TROOP_DEFS[troop].popCost);
  }

  if (attackerWon) {
    const plunderFactor = command.faction === "rival" ? 0.32 : 0.22;
    const loot = {
      wood: Math.floor(village.resources.wood * plunderFactor),
      stone: Math.floor(village.resources.stone * plunderFactor),
      iron: Math.floor(village.resources.iron * plunderFactor),
      food: Math.floor(Math.max(0, village.resources.food) * plunderFactor),
    };
    spendResources(village.resources, loot);
    addReport(
      "warning",
      `${capitalize(command.faction)} ${command.type} hit ${village.name}. Looted: ${formatResources(loot)}. Casualties: ${formatTroops(lost)}.`
    );

    if (command.faction === "rival" && village.id !== gameState.homeVillageId && seededRandom(seed + 31) < 0.16) {
      setWorldNodeOverride(coordToNodeId(village.worldCoord.x, village.worldCoord.y), {
        owner: "rival",
        linkedVillageId: null,
      });
      gameState.villages = gameState.villages.filter((v) => v.id !== village.id);
      delete uiState.managerSelectedVillageIds[village.id];
      addReport("warning", `${village.name} was captured by rivals.`);
      ensureSelectedVillageExists();
    }
  } else {
    addReport(
      "combat",
      `${village.name} repelled a ${command.faction} ${command.type}. Defender losses: ${formatTroops(lost)}.`
    );
  }
}

function calcWarningBonusTicks(village) {
  const watchtower = village.buildings.watchtower || 0;
  const scoutPresence = Math.floor((village.troops.archer || 0) / 30);
  return clampInt(watchtower + scoutPresence, 0, 8);
}

function findAnyRivalNodeNear(x, y, radius) {
  const r = clampInt(radius, 2, 40);
  let best = null;
  let bestDist = Infinity;
  for (let dx = -r; dx <= r; dx += 1) {
    for (let dy = -r; dy <= r; dy += 1) {
      const cx = x + dx;
      const cy = y + dy;
      if (cx < WORLD_CONFIG.minCoord || cy < WORLD_CONFIG.minCoord || cx > WORLD_CONFIG.maxCoord || cy > WORLD_CONFIG.maxCoord) continue;
      const node = getWorldNodeAt(cx, cy);
      if (!node || node.owner !== "rival" || node.type !== "village") continue;
      const dist = dx * dx + dy * dy;
      if (dist < bestDist) {
        best = node;
        bestDist = dist;
      }
    }
  }
  return best;
}

function findAnyBanditNodeNear(x, y, radius) {
  const r = clampInt(radius, 2, 40);
  let best = null;
  let bestDist = Infinity;
  for (let dx = -r; dx <= r; dx += 1) {
    for (let dy = -r; dy <= r; dy += 1) {
      const cx = x + dx;
      const cy = y + dy;
      if (cx < WORLD_CONFIG.minCoord || cy < WORLD_CONFIG.minCoord || cx > WORLD_CONFIG.maxCoord || cy > WORLD_CONFIG.maxCoord) continue;
      const node = getWorldNodeAt(cx, cy);
      if (!node || node.owner !== "bandit") continue;
      const dist = dx * dx + dy * dy;
      if (dist < bestDist) {
        best = node;
        bestDist = dist;
      }
    }
  }
  return best;
}

function getSelectedVillage() {
  return findVillageById(gameState.selectedVillageId);
}

function ensureSelectedVillageExists() {
  const exists = getSelectedVillage();
  if (!exists && gameState.villages.length) {
    gameState.selectedVillageId = gameState.villages[0].id;
  }
}

function createLevelMap(keys, defaultLevel) {
  const output = {};
  keys.forEach((key) => {
    output[key] = defaultLevel;
  });
  return output;
}

function createDefaultBuildingLevels() {
  const levels = createLevelMap(BUILDING_KEYS, 1);
  levels.watchtower = 0;
  return levels;
}

function createEmptyTroops() {
  return {
    spear: 0,
    sword: 0,
    archer: 0,
    lightCav: 0,
  };
}

function createEmptyResources() {
  return {
    wood: 0,
    stone: 0,
    iron: 0,
    food: 0,
  };
}

function withDefaults(target, defaults) {
  const output = { ...defaults };
  if (!target || typeof target !== "object") {
    return output;
  }
  for (const key of Object.keys(defaults)) {
    if (target[key] !== undefined && target[key] !== null) {
      output[key] = target[key];
    }
  }
  return output;
}

function hashString(text) {
  let hash = 2166136261;
  for (let i = 0; i < text.length; i += 1) {
    hash ^= text.charCodeAt(i);
    hash += (hash << 1) + (hash << 4) + (hash << 7) + (hash << 8) + (hash << 24);
  }
  return hash >>> 0;
}

function seededRandom(seed) {
  const value = Math.sin(seed * 12.9898) * 43758.5453;
  return value - Math.floor(value);
}

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

function clampInt(value, min, max) {
  const num = Number(value);
  if (!Number.isFinite(num)) return min;
  return Math.max(min, Math.min(max, Math.floor(num)));
}

function safeNumber(value, fallback) {
  const num = Number(value);
  return Number.isFinite(num) ? num : fallback;
}

function deepClone(value) {
  return JSON.parse(JSON.stringify(value));
}

function createId(prefix) {
  return `${prefix}-${Date.now()}-${Math.floor(Math.random() * 1e6)}`;
}

function formatNum(value) {
  return Math.floor(Number(value) || 0).toLocaleString();
}

function formatTimestamp(iso) {
  try {
    return new Date(iso).toLocaleString();
  } catch (_err) {
    return String(iso || "");
  }
}

function formatResources(resources) {
  return RESOURCE_KEYS.map((resource) => `${resource}:${formatNum(resources[resource] || 0)}`).join(" ");
}

function formatTroops(troops) {
  const parts = TROOP_KEYS.filter((key) => (troops[key] || 0) > 0).map(
    (key) => `${TROOP_DEFS[key].name} ${formatNum(troops[key])}`
  );
  return parts.length ? parts.join(", ") : "none";
}

function capitalize(text) {
  if (!text) return "";
  return text.charAt(0).toUpperCase() + text.slice(1);
}

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/\"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function escapeHtmlAttr(value) {
  return escapeHtml(value).replace(/\n/g, " ");
}

let toastTimer = null;
function showToast(message) {
  els.toast.textContent = message;
  els.toast.classList.remove("hidden");

  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    els.toast.classList.add("hidden");
  }, 2200);
}

function icon(name, size = 18) {
  const s = Number(size) || 18;

  const templates = {
    wood: `<path d="M6 14c0-4 3-7 6-10 3 3 6 6 6 10a6 6 0 1 1-12 0z"/><path d="M12 7v10"/>`,
    stone: `<path d="M4 12l4-6h8l4 6-4 6H8z"/>`,
    iron: `<circle cx="12" cy="12" r="7"/><path d="M8 12h8"/><path d="M12 8v8"/>`,
    food: `<path d="M7 16c0-5 3-8 5-10 2 2 5 5 5 10"/><path d="M12 6v12"/>`,
    hq: `<path d="M4 20h16"/><path d="M6 20V10l6-5 6 5v10"/><path d="M10 20v-5h4v5"/>`,
    warehouse: `<rect x="4" y="8" width="16" height="12" rx="2"/><path d="M4 12h16"/><path d="M12 8v12"/>`,
    granary: `<ellipse cx="12" cy="7" rx="6" ry="3"/><path d="M6 7v8c0 2 12 2 12 0V7"/>`,
    barracks: `<rect x="5" y="9" width="14" height="11" rx="2"/><path d="M8 9V6h8v3"/><path d="M9 14h6"/>`,
    wall: `<path d="M4 20h16"/><path d="M5 20V10h3v4h2v-4h3v4h2v-4h3v10"/>`,
    watchtower: `<rect x="8" y="7" width="8" height="13" rx="1"/><path d="M6 7h12"/><path d="M10 12h4"/><path d="M12 3v4"/>`,
    spear: `<path d="M12 3l2 3-2 2-2-2 2-3z"/><path d="M12 8v13"/>`,
    sword: `<path d="M8 5l8 8"/><path d="M14 3l3 3-7 7-3-3z"/><path d="M7 14l3 3"/>`,
    archer: `<path d="M6 18c4-6 4-8 0-12"/><path d="M6 12h10"/><path d="M16 9l3 3-3 3"/>`,
    lightCav: `<path d="M3 14h8l2-3h4l2 3"/><circle cx="7" cy="17" r="2"/><circle cx="17" cy="17" r="2"/>`,
    scout: `<circle cx="11" cy="11" r="6"/><circle cx="11" cy="11" r="2"/><path d="M16 16l4 4"/>`,
    raid: `<path d="M5 18l14-14"/><path d="M8 6h11v11"/>`,
    attack: `<path d="M4 12h14"/><path d="M14 8l4 4-4 4"/><path d="M4 8l4 4-4 4"/>`,
    capture: `<path d="M6 20V4"/><path d="M6 4h10l-2 3 2 3H6"/>`,
    village: `<path d="M4 19h16"/><path d="M6 19v-7l6-4 6 4v7"/>`,
    map: `<path d="M4 6l6-2 4 2 6-2v14l-6 2-4-2-6 2z"/><path d="M10 4v14"/><path d="M14 6v14"/>`,
    settings: `<circle cx="12" cy="12" r="3"/><path d="M12 2v3"/><path d="M12 19v3"/><path d="M2 12h3"/><path d="M19 12h3"/><path d="M5 5l2 2"/><path d="M17 17l2 2"/><path d="M5 19l2-2"/><path d="M17 7l2-2"/>`,
    save: `<path d="M5 4h12l2 2v14H5z"/><path d="M8 4v6h8V4"/><path d="M9 18h6"/>`,
    export: `<path d="M12 4v11"/><path d="M8 11l4 4 4-4"/><path d="M5 20h14"/>`,
    report: `<rect x="5" y="4" width="14" height="16" rx="2"/><path d="M8 8h8"/><path d="M8 12h8"/><path d="M8 16h5"/>`,
    warning: `<path d="M12 3l9 16H3z"/><path d="M12 9v5"/><circle cx="12" cy="17" r="1"/>`,
    overview: `<rect x="4" y="4" width="6" height="16"/><rect x="14" y="8" width="6" height="12"/>`,
  };

  const body = templates[name] || templates.warning;
  return `
    <span class="inline-icon" aria-hidden="true">
      <svg class="icon" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        ${body}
      </svg>
    </span>
  `;
}
