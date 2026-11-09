const LEGACY_WORLD_SIZE = 100;
const CHUNK_SIZE = 10;
const DEFAULT_TERRAIN_SEED = 48721;
const WORLD_STORAGE_KEY = 'blockverse.worlds.v1';
const WORLD_STORAGE_VERSION = 1;
const SETTINGS_STORAGE_KEY = 'blockverse.settings.v1';
const DEFAULT_GAME_SETTINGS = Object.freeze({
    sneakKey: 'ShiftLeft',
    commandKey: 'Slash',
    placeKey: 'Mouse2',
    craftKey: ['KeyC', 'KeySpace'],
    settingsKeys: ['KeyC', 'KeyO'],
    mouseSensitivity: 100,
    fov: 74,
    horizontalDistance: 2,
    verticalDistance: 2,
    transparentBlocks: true
});
const BLOCK_TYPE_IDS = ['air', 'grass', 'dirt', 'stone', 'bedrock', 'pine_wood', 'pine_planks', 'pine_leaves'];
const PLAYER_HEIGHT = 1.75;
const PLAYER_RADIUS = 0.32;
const STEP_HEIGHT = 1;
const EYE_HEIGHT = 1.55;
const SNEAK_EYE_HEIGHT = 1.25;
const WALK_SPEED = 3;
const SPRINT_SPEED_MULTIPLIER = 2.5;
const SNEAK_SPEED_MULTIPLIER = 0.5;
const JUMP_SPEED = 8.2;
const JUMP_BUFFER_MS = 180;
const GRAVITY = 22;
const MAX_PLACE_HEIGHT = 64;
const MAX_REACH = 7;
const MAX_PITCH = Math.PI / 2 - 0.01;
const RESPAWN_DELAY_MS = 3000;
const MAX_HEALTH = 10;
const MAX_HUNGER = 20;
const DEFAULT_HUNGER = 10;
const BREAD_HUNGER = 5;
const HEALTH_REGEN_DELAY_MS = 2000;
const HEALTH_REGEN_INTERVAL_MS = 1000;
const HEALTH_REGEN_INITIAL_HEARTS = 2;
const VOID_DAMAGE_START_Y = -50;
const VOID_DAMAGE_STEP = 10;
const VOID_DAMAGE_AMOUNT = 0.5;
const FALL_DAMAGE_START_BLOCKS = 4;
const FALL_DAMAGE_PER_BLOCK = 0.25;
const DOUBLE_SPACE_WINDOW_MS = 320;
const FLY_SPEED = 7;
const DROP_PICKUP_RADIUS = 1.15;
const TOOL_SWING_DURATION_MS = 300;
const PLAYER_ATTACK_COOLDOWN_MS = 200;
const PLAYER_DAMAGE_COOLDOWN_MS = 200;
const NPC_MAX_HEALTH = 10;
const NPC_ATTACK_DAMAGE = 1;
const NPC_ATTACK_COOLDOWN_MS = 800;
const NPC_ATTACK_WINDUP_MS = 200;
const NPC_ATTACK_REACH = 1.55;
const NPC_DETECTION_RANGE = 32;
const NPC_DEATH_ANIMATION_MS = 300;
const COMBAT_FALL_WINDOW_MS = 5000;
const RESPAWN_INVULNERABILITY_MS = 3000;
const PLAYER_NAME = '玩家';
const SPAWN_X = 0.5;
const SPAWN_Z = 0.5;
const HOTBAR_SIZE = 10;
const BACKPACK_SIZE = 60;
const CRAFTING_SLOT_COUNT = 6;
const INVENTORY_VERSION = 3;

const BIOMES = {
    plains: { label: '草原 · Plains' },
    forest: { label: '树林 · Forest' },
    mountain: { label: '山地 · Mountain' }
};

const GAME_MODES = {
    creative: { label: '创造模式' },
    survival: { label: '生存模式' }
};

const BLOCK_DEFINITIONS = {
    grass: { label: '草方块', hardness: 0.55, textures: 'grass' },
    dirt: { label: '泥土', hardness: 0.65, textures: 'dirt' },
    stone: { label: '石头', hardness: 1.5, textures: 'stone' },
    bedrock: { label: '基岩', hardness: 4, textures: 'bedrock' },
    pine_wood: { label: '松树原木', hardness: 1, texture: 'texture-packs/default-1/pine-wood.png?v=16px-1' },
    pine_planks: { label: '松树木板', hardness: 0.8, texture: 'texture-packs/default-1/pine-planks.png?v=16px-1' },
    pine_leaves: { label: '松树树叶', hardness: 0.5, texture: 'texture-packs/default-1/pine-leaves.png?v=16px-2', alphaTest: 0.45 }
};

const ITEM_DEFINITIONS = {
    grass: { label: '草方块', kind: 'block', blockType: 'grass', icon: 'texture-packs/default-1/grass3.png' },
    dirt: { label: '泥土', kind: 'block', blockType: 'dirt', icon: 'texture-packs/default-1/dirt1.png' },
    stone: { label: '石头', kind: 'block', blockType: 'stone', icon: 'texture-packs/default-1/stone1.png' },
    bedrock: { label: '基岩', kind: 'block', blockType: 'bedrock', icon: 'texture-packs/default-1/bedrock1.png' },
    pine_wood: { label: '松树原木', kind: 'block', blockType: 'pine_wood', icon: 'texture-packs/default-1/pine-wood.png?v=16px-1' },
    pine_planks: { label: '松树木板', kind: 'block', blockType: 'pine_planks', icon: 'texture-packs/default-1/pine-planks.png?v=16px-1' },
    pine_leaves: { label: '松树树叶', kind: 'block', blockType: 'pine_leaves', icon: 'texture-packs/default-1/pine-leaves.png?v=16px-2' },
    wooden_axe: { label: '木斧', kind: 'tool', toolType: 'axe', tier: 'wood', icon: 'texture-packs/default-1/wooden-axe.png?v=reference-1' },
    wooden_pickaxe: { label: '木镐', kind: 'tool', toolType: 'pickaxe', tier: 'wood', icon: 'texture-packs/default-1/wooden-pickaxe.png?v=reference-4' },
    stone_axe: { label: '石斧', kind: 'tool', toolType: 'axe', tier: 'stone', icon: 'texture-packs/default-1/stone-axe.png?v=reference-1' },
    stone_pickaxe: { label: '石镐', kind: 'tool', toolType: 'pickaxe', tier: 'stone', icon: 'texture-packs/default-1/stone-pickaxe.png?v=reference-4' },
    npc_spawner: { label: 'NPC 生成器', kind: 'spawner', icon: 'texture-packs/default-1/npc-spawner.svg?v=1' },
    bread: { label: '面包', kind: 'food', hunger: BREAD_HUNGER, icon: 'texture-packs/default-1/bread.png?v=2' },
    apple: { label: '苹果', kind: 'food', hunger: 3, icon: 'texture-packs/default-1/apple.png?v=1' },
    stick: { label: '木棍', kind: 'material', icon: 'texture-packs/default-1/stick.png?v=1' }
};

const CRAFTING_RECIPES = [
    { id: 'pine_planks', label: '松树木板 ×4', ingredients: { pine_wood: 1 }, output: { itemId: 'pine_planks', count: 4 } },
    { id: 'stick', label: '木棍 ×2', ingredients: { pine_planks: 2 }, output: { itemId: 'stick', count: 2 } },
    { id: 'wooden_axe', label: '木斧', ingredients: { pine_planks: 4, stick: 2 }, output: { itemId: 'wooden_axe', count: 1 } },
    { id: 'wooden_pickaxe', label: '木镐', ingredients: { pine_planks: 4, stick: 2 }, output: { itemId: 'wooden_pickaxe', count: 1 } },
    { id: 'stone_axe', label: '石斧', ingredients: { stone: 3, stick: 2 }, output: { itemId: 'stone_axe', count: 1 } },
    { id: 'stone_pickaxe', label: '石镐', ingredients: { stone: 3, stick: 2 }, output: { itemId: 'stone_pickaxe', count: 1 } }
];

const game = document.getElementById('game');
const canvas = document.getElementById('world');
const coordsLabel = document.getElementById('coords');
const biomeLabel = document.getElementById('biome-label');
const hotbar = document.getElementById('hotbar');
const inventoryScreen = document.getElementById('inventory-screen');
const backpackGrid = document.getElementById('backpack-grid');
const inventoryCloseButton = document.getElementById('inventory-close');
const inventoryStatus = document.getElementById('inventory-status');
const craftingGrid = document.getElementById('crafting-grid');
const craftingResults = document.getElementById('crafting-results');
const craftButton = document.getElementById('craft-button');
const breakProgress = document.getElementById('break-progress');
const breakLabel = document.getElementById('break-label');
const breakFill = document.getElementById('break-fill');
const deathScreen = document.getElementById('death-screen');
const deathReasonZhLabel = document.getElementById('death-reason-zh');
const respawnCountdownLabel = document.getElementById('respawn-countdown');
const frontEnd = document.getElementById('front-end');
const mainMenu = document.getElementById('main-menu');
const worldsMenu = document.getElementById('worlds-menu');
const worldsButton = document.getElementById('worlds-button');
const worldsBackButton = document.getElementById('worlds-back');
const createWorldForm = document.getElementById('create-world-form');
const worldNameInput = document.getElementById('world-name');
const worldSeedInput = document.getElementById('world-seed');
const worldStorageStatus = document.getElementById('world-storage-status');
const savedWorldList = document.getElementById('saved-world-list');
const savedWorldCount = document.getElementById('saved-world-count');
const worldControls = document.getElementById('world-controls');
const saveIndicator = document.getElementById('save-indicator');
const saveExitButton = document.getElementById('save-exit');
const worldModeInput = document.getElementById('world-mode');
const modeLabel = document.getElementById('mode-label');
const healthBar = document.getElementById('health-bar');
const hungerBar = document.getElementById('hunger-bar');
const commandConsole = document.getElementById('command-console');
const commandLog = document.getElementById('command-log');
const commandForm = document.getElementById('command-form');
const commandInput = document.getElementById('command-input');
const gameLoading = document.getElementById('game-loading');
const gameLoadingTitle = document.getElementById('game-loading-title');
const gameLoadingDetail = document.getElementById('game-loading-detail');
const gameLoadingFill = document.getElementById('game-loading-fill');
const gameLoadingBack = document.getElementById('game-loading-back');
const attackCooldown = document.getElementById('attack-cooldown');
const attackCooldownCircle = document.getElementById('attack-cooldown-circle');
const settingsScreen = document.getElementById('settings-screen');
const settingsCloseButton = document.getElementById('settings-close');
const settingsStatus = document.getElementById('settings-status');
const mouseSensitivityInput = document.getElementById('mouse-sensitivity');
const mouseSensitivityValue = document.getElementById('mouse-sensitivity-value');
const fovInput = document.getElementById('fov');
const fovValue = document.getElementById('fov-value');
const horizontalDistanceInput = document.getElementById('horizontal-distance');
const horizontalDistanceValue = document.getElementById('horizontal-distance-value');
const verticalDistanceInput = document.getElementById('vertical-distance');
const verticalDistanceValue = document.getElementById('vertical-distance-value');
const transparentBlocksInput = document.getElementById('transparent-blocks');
const settingBindingButtons = [...document.querySelectorAll('[data-binding]')];

const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
renderer.outputEncoding = THREE.sRGBEncoding;
renderer.setClearColor(0x8fd0e4, 1);

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x8fd0e4);
scene.fog = new THREE.Fog(0x8fd0e4, 90, 170);
const camera = new THREE.PerspectiveCamera(74, 1, 0.05, 180);
scene.add(camera);
const HELD_PIXEL_SIZE = 0.058;
const heldPixelGeometry = new THREE.BoxGeometry(HELD_PIXEL_SIZE, HELD_PIXEL_SIZE, HELD_PIXEL_SIZE);
const heldItemRoot = new THREE.Group();
heldItemRoot.visible = false;
camera.add(heldItemRoot);
const heldMaterialCache = new Map();
const toolPixelCache = new Map();
const toolPixelLoads = new Map();
let renderedHeldItemId = '';
const clock = new THREE.Clock();
const raycaster = new THREE.Raycaster();
const aimPoint = new THREE.Vector2(0, 0);
const faceForward = new THREE.Vector3(0, 0, 1);
const faceNormal = new THREE.Vector3();
const faceBlockCenter = new THREE.Vector3();
const aimHitNormal = new THREE.Vector3();
const aimHitBlock = { x: 0, y: 0, z: 0 };
const aimHit = { block: aimHitBlock, normal: aimHitNormal, blockType: 'air', distance: 0 };
const facePlaneGeometry = new THREE.PlaneGeometry(1.002, 1.002);

const worldGroup = new THREE.Group();
scene.add(worldGroup);
const dropGroup = new THREE.Group();
scene.add(dropGroup);
const npcGroup = new THREE.Group();
scene.add(npcGroup);
const faceHighlight = new THREE.Group();
const faceLightness = new THREE.Mesh(facePlaneGeometry, new THREE.MeshBasicMaterial({
    color: 0xffffff, transparent: true, opacity: 0.1, depthWrite: false, side: THREE.DoubleSide
}));
const faceOutline = new THREE.Group();
const faceOutlineMaterial = new THREE.MeshBasicMaterial({
    color: 0xffffff, transparent: true, opacity: 0.98, depthWrite: false, side: THREE.DoubleSide
});
const horizontalOutlineGeometry = new THREE.PlaneGeometry(1.04, 0.045);
const verticalOutlineGeometry = new THREE.PlaneGeometry(0.045, 1.04);
for (const y of [-0.51, 0.51]) {
    const edge = new THREE.Mesh(horizontalOutlineGeometry, faceOutlineMaterial);
    edge.position.set(0, y, 0.001);
    faceOutline.add(edge);
}
for (const x of [-0.51, 0.51]) {
    const edge = new THREE.Mesh(verticalOutlineGeometry, faceOutlineMaterial);
    edge.position.set(x, 0, 0.001);
    faceOutline.add(edge);
}
faceLightness.renderOrder = 10;
for (const edge of faceOutline.children) edge.renderOrder = 11;
faceHighlight.add(faceLightness, faceOutline);
faceHighlight.visible = false;
scene.add(faceHighlight);

const crackSegments = [
    [8, 8, 8, 5], [8, 5, 6, 3], [8, 5, 10, 2], [8, 8, 5, 9],
    [5, 9, 3, 12], [8, 8, 11, 9], [11, 9, 14, 8], [11, 9, 12, 13],
    [8, 8, 7, 12], [7, 12, 5, 15], [7, 12, 9, 15], [6, 3, 3, 2],
    [10, 2, 13, 1], [3, 12, 1, 13], [14, 8, 15, 6], [12, 13, 14, 15]
];
const crackTextures = Array.from({ length: 10 }, (_, stage) => {
    const crackCanvas = document.createElement('canvas');
    crackCanvas.width = 16;
    crackCanvas.height = 16;
    const context = crackCanvas.getContext('2d');
    context.strokeStyle = 'rgba(18, 22, 20, 0.9)';
    context.lineWidth = 1;
    context.lineCap = 'square';
    context.beginPath();
    const segmentCount = Math.ceil(crackSegments.length * (stage + 1) / 10);
    for (let index = 0; index < segmentCount; index++) {
        const [x1, y1, x2, y2] = crackSegments[index];
        context.moveTo(x1 + 0.5, y1 + 0.5);
        context.lineTo(x2 + 0.5, y2 + 0.5);
    }
    context.stroke();
    const texture = new THREE.CanvasTexture(crackCanvas);
    texture.magFilter = THREE.NearestFilter;
    texture.minFilter = THREE.NearestFilter;
    texture.generateMipmaps = false;
    return texture;
});
const crackMaterial = new THREE.MeshBasicMaterial({
    map: crackTextures[0], transparent: true, depthWrite: false, alphaTest: 0.05, side: THREE.DoubleSide
});
const crackPlane = new THREE.Mesh(facePlaneGeometry, crackMaterial);
crackPlane.renderOrder = 12;
crackPlane.visible = false;
scene.add(crackPlane);

scene.add(new THREE.HemisphereLight(0xd9f2e5, 0x4a5e38, 0.88));
const sun = new THREE.DirectionalLight(0xfff1bd, 0.62);
sun.position.set(-45, 70, 36);
scene.add(sun);

const keys = new Set();
const worldBlocks = new Map();
const chunkGroups = new Map();
const terrainColumnCache = new Map();
const terrainChunkBlocks = new Map();
const loadedTerrainChunks = new Set();
const renderedChunkKeys = new Set();
const worldEdits = new Map();
const editOriginalBlocks = new Map();
let desiredRenderedChunks = new Set();
let chunkLoadQueue = [];
let chunkStreamSignature = '';
let currentTerrainSeed = DEFAULT_TERRAIN_SEED;
let activeWorld = null;
let worldActive = false;
let worldLoading = false;
let saveTimer = 0;
let jumpQueuedUntil = 0;
let cameraStepOffset = 0;
let isDead = false;
let respawnAt = 0;
let spawnY = 5;
let inventoryOpen = false;
let settingsOpen = false;
let bindingCaptureName = '';
let selectedSlot = 0;
let hotbarItems = Array(HOTBAR_SIZE).fill(null);
let backpackItems = [];
let carriedItem = null;
const itemCounts = new Map();
const craftingSlots = Array(CRAFTING_SLOT_COUNT).fill(null);
let selectedCraftingRecipeId = '';
let survivalInventoryState = null;
let creativeInventoryState = null;
let currentGameMode = 'survival';
let health = MAX_HEALTH;
let previousHealth = MAX_HEALTH;
let hunger = DEFAULT_HUNGER;
let damageFlashUntil = 0;
let nextHealthRegenAt = Infinity;
let healthRegenBurstPending = false;
let lastVoidDamageLevel = 0;
let fallPeakY = 0;
let lastSpaceTapAt = -Infinity;
let commandOpen = false;
let miningHeld = false;
let toolSwingStartedAt = -Infinity;
let nextPlayerAttackAt = 0;
let nextPlayerDamageAt = 0;
let respawnInvulnerableUntil = 0;
let lastPlayerCombatHit = null;
let miningTargetKey = '';
let miningStartedAt = 0;
let miningDurationMs = 0;
const droppedItems = [];
const npcs = [];
let nextNpcId = 1;

const carriedItemElement = document.createElement('div');
carriedItemElement.className = 'carried-item';
carriedItemElement.hidden = true;
document.body.append(carriedItemElement);

const player = {
    pos: new THREE.Vector3(SPAWN_X, spawnY, SPAWN_Z),
    velocity: new THREE.Vector3(),
    yaw: Math.PI,
    pitch: -0.38,
    onGround: false,
    sprinting: false,
    sprintArmed: false,
    sneaking: false,
    flying: false,
    knockback: new THREE.Vector3()
};

class PerlinNoise {
    constructor(seed) {
        const values = Array.from({ length: 256 }, (_, index) => index);
        let state = seed >>> 0;
        const random = () => {
            state += 0x6D2B79F5;
            let value = state;
            value = Math.imul(value ^ value >>> 15, value | 1);
            value ^= value + Math.imul(value ^ value >>> 7, value | 61);
            return ((value ^ value >>> 14) >>> 0) / 4294967296;
        };
        for (let i = values.length - 1; i > 0; i--) {
            const j = Math.floor(random() * (i + 1));
            [values[i], values[j]] = [values[j], values[i]];
        }
        this.permutation = new Uint16Array(512);
        for (let i = 0; i < 512; i++) this.permutation[i] = values[i & 255];
    }

    fade(value) {
        return value * value * value * (value * (value * 6 - 15) + 10);
    }

    gradient(hash, x, z) {
        switch (hash & 7) {
            case 0: return x + z;
            case 1: return -x + z;
            case 2: return x - z;
            case 3: return -x - z;
            case 4: return x;
            case 5: return -x;
            case 6: return z;
            default: return -z;
        }
    }

    noise(x, z) {
        const xFloor = Math.floor(x);
        const zFloor = Math.floor(z);
        const xi = xFloor & 255;
        const zi = zFloor & 255;
        const xf = x - xFloor;
        const zf = z - zFloor;
        const u = this.fade(xf);
        const v = this.fade(zf);
        const p = this.permutation;
        const aa = p[p[xi] + zi];
        const ab = p[p[xi] + zi + 1];
        const ba = p[p[xi + 1] + zi];
        const bb = p[p[xi + 1] + zi + 1];
        const lerp = (a, b, amount) => a + (b - a) * amount;
        const low = lerp(this.gradient(aa, xf, zf), this.gradient(ba, xf - 1, zf), u);
        const high = lerp(this.gradient(ab, xf, zf - 1), this.gradient(bb, xf - 1, zf - 1), u);
        return lerp(low, high, v);
    }

    fbm(x, z, octaves = 4) {
        let value = 0;
        let amplitude = 1;
        let frequency = 1;
        let totalAmplitude = 0;
        for (let octave = 0; octave < octaves; octave++) {
            value += this.noise(x * frequency, z * frequency) * amplitude;
            totalAmplitude += amplitude;
            amplitude *= 0.5;
            frequency *= 2;
        }
        return value / totalAmplitude * 0.5 + 0.5;
    }
}

let heightNoise = new PerlinNoise(currentTerrainSeed);
let biomeNoise = new PerlinNoise(currentTerrainSeed ^ 0x9E3779B9);
let detailNoise = new PerlinNoise(currentTerrainSeed ^ 0x85EBCA6B);
const textureLoader = new THREE.TextureLoader();

function seedToNumber(seedText) {
    const normalized = String(seedText).trim();
    if (/^[+-]?\d+$/.test(normalized)) return Number(normalized) >>> 0;
    let hash = 2166136261;
    for (let index = 0; index < normalized.length; index++) {
        hash ^= normalized.charCodeAt(index);
        hash = Math.imul(hash, 16777619);
    }
    return hash >>> 0;
}

function randomSeedText() {
    if (window.crypto && window.crypto.getRandomValues) {
        const value = new Uint32Array(1);
        window.crypto.getRandomValues(value);
        return String(value[0]);
    }
    return String((Date.now() ^ Math.floor(Math.random() * 0xFFFFFFFF)) >>> 0);
}

function configureTerrainSeed(seedText) {
    currentTerrainSeed = seedToNumber(seedText);
    heightNoise = new PerlinNoise(currentTerrainSeed);
    biomeNoise = new PerlinNoise(currentTerrainSeed ^ 0x9E3779B9);
    detailNoise = new PerlinNoise(currentTerrainSeed ^ 0x85EBCA6B);
}

function hasWorldStorageConsent() {
    return !('localDataConsent' in window) || window.localDataConsent === 'granted';
}

function readWorldCollection() {
    if (!hasWorldStorageConsent()) return [];
    try {
        const parsed = JSON.parse(localStorage.getItem(WORLD_STORAGE_KEY) || 'null');
        if (!parsed || parsed.v !== WORLD_STORAGE_VERSION || !Array.isArray(parsed.w)) return [];
        return parsed.w.filter((world) => world && typeof world.i === 'string' && typeof world.s === 'string');
    } catch (error) {
        console.warn('无法读取 Blockverse 世界存档。', error);
        return [];
    }
}

function writeWorldCollection(worlds) {
    if (!hasWorldStorageConsent()) return false;
    try {
        localStorage.setItem(WORLD_STORAGE_KEY, JSON.stringify({ v: WORLD_STORAGE_VERSION, w: worlds }));
        return localStorage.getItem(WORLD_STORAGE_KEY) !== null;
    } catch (error) {
        console.warn('无法保存 Blockverse 世界存档。', error);
        return false;
    }
}

function clampInteger(value, minimum, maximum, fallback) {
    const number = Math.round(Number(value));
    return Number.isFinite(number) ? Math.max(minimum, Math.min(maximum, number)) : fallback;
}

function loadGameSettings() {
    const defaults = { ...DEFAULT_GAME_SETTINGS, settingsKeys: [...DEFAULT_GAME_SETTINGS.settingsKeys] };
    if (!hasWorldStorageConsent()) return defaults;
    try {
        const saved = JSON.parse(localStorage.getItem(SETTINGS_STORAGE_KEY) || 'null');
        if (!saved || typeof saved !== 'object') return defaults;
        for (const name of ['sneakKey', 'commandKey', 'placeKey', 'craftKey']) {
            if (typeof saved[name] === 'string' && saved[name]) defaults[name] = saved[name];
        }
        if (Array.isArray(saved.settingsKeys) && saved.settingsKeys.some((key) => typeof key === 'string' && key)) {
            defaults.settingsKeys = saved.settingsKeys.filter((key) => typeof key === 'string' && key).slice(0, 2);
        }
        defaults.horizontalDistance = clampInteger(saved.horizontalDistance, 1, 8, defaults.horizontalDistance);
        defaults.verticalDistance = clampInteger(saved.verticalDistance, 1, 6, defaults.verticalDistance);
        defaults.mouseSensitivity = clampInteger(saved.mouseSensitivity, 10, 200, defaults.mouseSensitivity);
        defaults.fov = clampInteger(saved.fov, 50, 90, defaults.fov);
        if (typeof saved.transparentBlocks === 'boolean') defaults.transparentBlocks = saved.transparentBlocks;
    } catch (error) {
        console.warn('无法读取 Blockverse 设置。', error);
    }
    return defaults;
}

function saveGameSettings() {
    if (!hasWorldStorageConsent()) return false;
    try {
        localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(gameSettings));
        return true;
    } catch (error) {
        console.warn('无法保存 Blockverse 设置。', error);
        return false;
    }
}

const gameSettings = loadGameSettings();

function encodeWorldEdits() {
    const encoded = [];
    for (const [key, blockType] of worldEdits) {
        const [x, y, z] = parseKey(key);
        const typeId = BLOCK_TYPE_IDS.indexOf(blockType);
        if (!inWorldXZ(x, z) || y < 0 || y >= MAX_PLACE_HEIGHT || typeId < 0) continue;
        encoded.push(`${x.toString(36)}.${y.toString(36)}.${z.toString(36)}.${typeId.toString(36)}`);
    }
    encoded.sort();
    return `v2;${encoded.join(',')}`;
}

function decodeWorldEdits(encoded) {
    if (!encoded || typeof encoded !== 'string') return [];
    const edits = [];
    if (encoded.startsWith('v2;')) {
        for (const token of encoded.slice(3).split(',')) {
            if (!token) continue;
            const [xText, yText, zText, typeText] = token.split('.');
            const x = parseInt(xText, 36);
            const y = parseInt(yText, 36);
            const z = parseInt(zText, 36);
            const typeId = parseInt(typeText, 36);
            const blockType = BLOCK_TYPE_IDS[typeId];
            if ([x, y, z, typeId].every(Number.isSafeInteger) && y >= 0 && y < MAX_PLACE_HEIGHT && blockType) {
                edits.push({ x, y, z, blockType });
            }
        }
        return edits;
    }
    for (const token of encoded.split(',')) {
        const value = parseInt(token, 36);
        if (!Number.isSafeInteger(value) || value < 0) continue;
        const typeId = value % BLOCK_TYPE_IDS.length;
        const coordinate = Math.floor(value / BLOCK_TYPE_IDS.length);
        const x = coordinate % LEGACY_WORLD_SIZE;
        const z = Math.floor(coordinate / LEGACY_WORLD_SIZE) % LEGACY_WORLD_SIZE;
        const y = Math.floor(coordinate / (LEGACY_WORLD_SIZE * LEGACY_WORLD_SIZE));
        const blockType = BLOCK_TYPE_IDS[typeId];
        if (inWorldXZ(x, z) && y >= 0 && y < MAX_PLACE_HEIGHT && blockType) edits.push({ x, y, z, blockType });
    }
    return edits;
}

function makeWorldId() {
    return `${Date.now().toString(36)}${Math.floor(Math.random() * 0xFFFFFF).toString(36)}`;
}

function setStorageStatus(message, isError = false) {
    if (!worldStorageStatus) return;
    worldStorageStatus.textContent = message;
    worldStorageStatus.classList.toggle('error', isError);
}

function updateStorageAvailability() {
    if (!createWorldForm) return hasWorldStorageConsent();
    const createButton = createWorldForm.querySelector('button[type="submit"]');
    const available = hasWorldStorageConsent();
    createButton.disabled = !available;
    if (!available) {
        setStorageStatus('保存世界需要允许“全部本地数据”。当前设置下无法创建持久世界。', true);
    } else if (worldStorageStatus.classList.contains('error')) {
        setStorageStatus('世界仅保存在这台设备的这个浏览器中。');
    }
    return available;
}

function renderSavedWorlds() {
    if (!savedWorldCount || !savedWorldList) return;
    const worlds = readWorldCollection().sort((a, b) => (b.u || 0) - (a.u || 0));
    savedWorldCount.textContent = `${worlds.length} 个世界`;
    savedWorldList.replaceChildren();
    if (!worlds.length) {
        const empty = document.createElement('p');
        empty.className = 'saved-world-empty';
        empty.textContent = hasWorldStorageConsent() ? '还没有世界。输入种子，生成第一个世界吧。' : '本地世界存储尚未启用。';
        savedWorldList.append(empty);
        return;
    }
    for (const world of worlds) {
        const card = document.createElement('article');
        card.className = 'saved-world-card';
        const info = document.createElement('div');
        const heading = document.createElement('h3');
        heading.textContent = world.n || '未命名世界';
        const details = document.createElement('p');
        const editCount = decodeWorldEdits(world.e).length;
        const updated = world.u ? new Date(world.u).toLocaleString('zh-CN') : '未知时间';
        const savedMode = GAME_MODES[world.m] || GAME_MODES.creative;
        details.textContent = `${savedMode.label} · 种子 ${world.s} · ${editCount} 处方块改动 · ${updated}`;
        info.append(heading, details);
        const actions = document.createElement('div');
        actions.className = 'saved-world-actions';
        const playButton = document.createElement('button');
        playButton.type = 'button';
        playButton.className = 'text-button';
        playButton.textContent = '进入';
        playButton.addEventListener('click', () => {
            location.href = `game.html?world=${encodeURIComponent(world.i)}`;
        });
        const deleteButton = document.createElement('button');
        deleteButton.type = 'button';
        deleteButton.className = 'text-button saved-world-delete';
        deleteButton.textContent = '删除';
        deleteButton.addEventListener('click', () => {
            if (!window.confirm(`确定删除世界“${world.n || '未命名世界'}”吗？此操作无法撤销。`)) return;
            const remaining = readWorldCollection().filter((item) => item.i !== world.i);
            if (!writeWorldCollection(remaining)) {
                setStorageStatus('删除失败：浏览器未允许本地存储。', true);
                return;
            }
            renderSavedWorlds();
        });
        actions.append(playButton, deleteButton);
        card.append(info, actions);
        savedWorldList.append(card);
    }
}

function showMainMenu() {
    if (!mainMenu || !worldsMenu || !frontEnd) return;
    mainMenu.hidden = false;
    worldsMenu.hidden = true;
    frontEnd.hidden = false;
}

function showWorldsMenu() {
    if (!mainMenu || !worldsMenu || !frontEnd) return;
    mainMenu.hidden = true;
    worldsMenu.hidden = false;
    frontEnd.hidden = false;
    updateStorageAvailability();
    renderSavedWorlds();
    if (hasWorldStorageConsent() && !worldStorageStatus.textContent) {
        setStorageStatus('世界仅保存在这台设备的这个浏览器中。');
    }
}

function loadTexture(path) {
    const texture = textureLoader.load(path);
    texture.magFilter = THREE.NearestFilter;
    texture.minFilter = THREE.NearestFilter;
    texture.generateMipmaps = false;
    return texture;
}

function loadBlockMaterial(blockType, faceNumber) {
    const definition = BLOCK_DEFINITIONS[blockType];
    const path = definition.texture || `texture-packs/default-1/${definition.textures}${faceNumber}.png`;
    const materialOptions = {
        color: 0xffffff,
        map: loadTexture(path),
        alphaTest: gameSettings.transparentBlocks ? definition.alphaTest || 0 : 0,
        side: definition.alphaTest ? THREE.DoubleSide : THREE.FrontSide,
        polygonOffset: Boolean(definition.alphaTest),
        polygonOffsetFactor: definition.alphaTest ? -1 : 0,
        polygonOffsetUnits: definition.alphaTest ? -1 : 0
    };
    if (blockType === 'stone') return new THREE.MeshBasicMaterial(materialOptions);
    return new THREE.MeshLambertMaterial(materialOptions);
}

const blockMaterials = {};
for (const blockType of Object.keys(BLOCK_DEFINITIONS)) {
    const definition = BLOCK_DEFINITIONS[blockType];
    if (definition.texture) {
        const material = loadBlockMaterial(blockType, 1);
        blockMaterials[blockType] = Array(5).fill(material);
    } else {
        blockMaterials[blockType] = [];
        for (let faceNumber = 1; faceNumber <= 5; faceNumber++) {
            blockMaterials[blockType].push(loadBlockMaterial(blockType, faceNumber));
        }
    }
}

function keyOf(x, y, z) {
    return `${x},${y},${z}`;
}

function parseKey(key) {
    return key.split(',').map(Number);
}

function inWorldXZ(x, z) {
    return Number.isFinite(x) && Number.isFinite(z);
}

function blockAt(x, y, z) {
    return worldBlocks.get(keyOf(x, y, z)) || 'air';
}

function isSolidAt(x, y, z) {
    return blockAt(x, y, z) !== 'air';
}

function shouldRenderBlockFace(blockType, neighborType) {
    if (neighborType === 'air') return true;
    const currentIsTransparent = gameSettings.transparentBlocks && Boolean(BLOCK_DEFINITIONS[blockType].alphaTest);
    const neighborIsTransparent = gameSettings.transparentBlocks && Boolean(BLOCK_DEFINITIONS[neighborType].alphaTest);
    if (currentIsTransparent && neighborIsTransparent) return false;
    return currentIsTransparent !== neighborIsTransparent;
}

function smoothStep(edgeStart, edgeEnd, value) {
    const amount = Math.max(0, Math.min(1, (value - edgeStart) / (edgeEnd - edgeStart)));
    return amount * amount * (3 - 2 * amount);
}

function calculateTerrainColumn(x, z) {
    const broad = heightNoise.fbm(x * 0.016, z * 0.016, 4);
    const climate = biomeNoise.fbm(x * 0.019 + 37, z * 0.019 - 19, 4);
    const detail = detailNoise.fbm(x * 0.055, z * 0.055, 3);
    const mountainBlend = smoothStep(0.52, 0.7, broad);
    const lowlandHeight = climate > 0.51 ? 4 + detail * 3 : 3 + detail * 2.2;
    const topY = Math.min(26, Math.round(lowlandHeight + mountainBlend * (12 + detail * 4)));
    const biome = mountainBlend > 0.28 ? 'mountain' : climate > 0.51 ? 'forest' : 'plains';
    return { biome, topY };
}

function terrainColumn(x, z) {
    const key = `${x},${z}`;
    if (!terrainColumnCache.has(key)) terrainColumnCache.set(key, calculateTerrainColumn(x, z));
    return terrainColumnCache.get(key);
}

function deterministicCell(x, z, salt = 0) {
    let value = Math.imul(x + salt * 17 + currentTerrainSeed, 374761393)
        + Math.imul(z - salt * 31 - currentTerrainSeed, 668265263);
    value = Math.imul(value ^ value >>> 13, 1274126177);
    return ((value ^ value >>> 16) >>> 0) / 4294967296;
}

function isTreeCandidate(x, z) {
    if (terrainColumn(x, z).biome !== 'forest') return false;
    if (Math.hypot(x + 0.5 - SPAWN_X, z + 0.5 - SPAWN_Z) < 7) return false;
    return deterministicCell(x, z, 0) <= 0.055;
}

function isTreeRoot(x, z) {
    if (!isTreeCandidate(x, z)) return false;
    const priority = deterministicCell(x, z, 2);
    for (let dx = -3; dx <= 3; dx++) {
        for (let dz = -3; dz <= 3; dz++) {
            if ((!dx && !dz) || !isTreeCandidate(x + dx, z + dz)) continue;
            const neighborPriority = deterministicCell(x + dx, z + dz, 2);
            if (neighborPriority < priority || (neighborPriority === priority && (dx < 0 || (!dx && dz < 0)))) return false;
        }
    }
    return true;
}

function setGeneratedBlock(blockKeys, x, y, z, blockType) {
    if (y < 0 || y >= MAX_PLACE_HEIGHT) return;
    const key = keyOf(x, y, z);
    worldBlocks.set(key, blockType);
    blockKeys.add(key);
}

function growPineTreeInChunk(x, groundY, z, treeHeight, bounds, blockKeys) {
    if (x >= bounds.startX && x < bounds.endX && z >= bounds.startZ && z < bounds.endZ) {
        for (let y = groundY + 1; y <= groundY + treeHeight; y++) {
            setGeneratedBlock(blockKeys, x, y, z, 'pine_wood');
        }
    }
    const crownBase = groundY + treeHeight - 2;
    const crownTop = groundY + treeHeight + 2;
    for (let y = crownBase; y <= crownTop; y++) {
        const distanceFromTop = crownTop - y;
        const radius = distanceFromTop >= 3 ? 2 : distanceFromTop >= 1 ? 1 : 0;
        for (let dx = -radius; dx <= radius; dx++) {
            for (let dz = -radius; dz <= radius; dz++) {
                if (Math.abs(dx) + Math.abs(dz) > radius + 1) continue;
                if (radius === 2 && Math.abs(dx) === 2 && Math.abs(dz) === 2) continue;
                const leafX = x + dx;
                const leafZ = z + dz;
                if (leafX < bounds.startX || leafX >= bounds.endX || leafZ < bounds.startZ || leafZ >= bounds.endZ) continue;
                const leafKey = keyOf(leafX, y, leafZ);
                if (!worldBlocks.has(leafKey)) setGeneratedBlock(blockKeys, leafX, y, leafZ, 'pine_leaves');
            }
        }
    }
}

function generateTerrainChunk(cx, cz) {
    const terrainKey = `${cx},${cz}`;
    if (loadedTerrainChunks.has(terrainKey)) return;
    const blockKeys = new Set();
    const bounds = {
        startX: cx * CHUNK_SIZE,
        endX: (cx + 1) * CHUNK_SIZE,
        startZ: cz * CHUNK_SIZE,
        endZ: (cz + 1) * CHUNK_SIZE
    };
    for (let x = bounds.startX; x < bounds.endX; x++) {
        for (let z = bounds.startZ; z < bounds.endZ; z++) {
            const { topY } = terrainColumn(x, z);
            for (let y = 0; y <= topY; y++) {
                let blockType = 'stone';
                if (y === 0) blockType = 'bedrock';
                else if (y === topY) blockType = 'grass';
                else if (y >= topY - 2) blockType = 'dirt';
                setGeneratedBlock(blockKeys, x, y, z, blockType);
            }
        }
    }
    for (let x = bounds.startX - 2; x < bounds.endX + 2; x++) {
        for (let z = bounds.startZ - 2; z < bounds.endZ + 2; z++) {
            if (!isTreeRoot(x, z)) continue;
            const treeHeight = 4 + Math.floor(deterministicCell(x, z, 1) * 3);
            growPineTreeInChunk(x, terrainColumn(x, z).topY, z, treeHeight, bounds, blockKeys);
        }
    }
    for (const [key, blockType] of worldEdits) {
        const [x, y, z] = parseKey(key);
        if (chunkCoordinate(x) !== cx || chunkCoordinate(z) !== cz) continue;
        if (!editOriginalBlocks.has(key)) editOriginalBlocks.set(key, blockAt(x, y, z));
        if (blockType === 'air') worldBlocks.delete(key);
        else setGeneratedBlock(blockKeys, x, y, z, blockType);
    }
    terrainChunkBlocks.set(terrainKey, blockKeys);
    loadedTerrainChunks.add(terrainKey);
}

function unloadTerrainChunk(cx, cz) {
    const terrainKey = `${cx},${cz}`;
    const blockKeys = terrainChunkBlocks.get(terrainKey);
    if (blockKeys) {
        for (const key of blockKeys) worldBlocks.delete(key);
    }
    terrainChunkBlocks.delete(terrainKey);
    loadedTerrainChunks.delete(terrainKey);
    const startX = cx * CHUNK_SIZE;
    const startZ = cz * CHUNK_SIZE;
    for (let x = startX; x < startX + CHUNK_SIZE; x++) {
        for (let z = startZ; z < startZ + CHUNK_SIZE; z++) terrainColumnCache.delete(`${x},${z}`);
    }
}

function createInitialWorld() {
    worldBlocks.clear();
    terrainColumnCache.clear();
    terrainChunkBlocks.clear();
    loadedTerrainChunks.clear();
    renderedChunkKeys.clear();
    const spawnColumnX = Math.floor(SPAWN_X);
    const spawnColumnZ = Math.floor(SPAWN_Z);
    spawnY = terrainColumn(spawnColumnX, spawnColumnZ).topY + 1.04;
    player.pos.set(SPAWN_X, spawnY, SPAWN_Z);
}

function createNpcPart(width, height, depth, x, y, z, material) {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(width, height, depth), material);
    mesh.position.set(x, y, z);
    mesh.userData.npcBody = true;
    return mesh;
}

function createNpcModel() {
    const root = new THREE.Group();
    const bodyMaterial = new THREE.MeshLambertMaterial({ color: 0x174f30 });
    const eyeMaterial = new THREE.MeshBasicMaterial({ color: 0xffffff });
    const headPivot = new THREE.Group();
    headPivot.position.y = 1.2;
    const head = createNpcPart(0.68, 0.64, 0.62, 0, 0.31, 0, bodyMaterial);
    const torso = createNpcPart(0.76, 0.86, 0.42, 0, 0.82, 0, bodyMaterial);
    const leftArm = createNpcPart(0.22, 0.82, 0.26, -0.51, 0.82, 0, bodyMaterial);
    const rightArm = createNpcPart(0.22, 0.82, 0.26, 0.51, 0.82, 0, bodyMaterial);
    const leftLeg = createNpcPart(0.29, 0.76, 0.31, -0.22, 0.25, 0, bodyMaterial);
    const rightLeg = createNpcPart(0.29, 0.76, 0.31, 0.22, 0.25, 0, bodyMaterial);
    root.add(torso, leftArm, rightArm, leftLeg, rightLeg);
    const leftEye = createNpcPart(0.13, 0.14, 0.035, -0.17, 0.38, -0.322, eyeMaterial);
    const rightEye = createNpcPart(0.13, 0.14, 0.035, 0.17, 0.38, -0.322, eyeMaterial);
    leftEye.userData.npcBody = false;
    rightEye.userData.npcBody = false;
    headPivot.add(head, leftEye, rightEye);
    root.add(headPivot);
    root.userData.bodyMaterial = bodyMaterial;
    root.userData.eyeMaterial = eyeMaterial;
    root.userData.limbs = { leftArm, rightArm, leftLeg, rightLeg };
    root.userData.headPivot = headPivot;
    return root;
}

function spawnNpcAt(x, y, z, savedHealth = NPC_MAX_HEALTH) {
    const npc = {
        id: nextNpcId++,
        pos: new THREE.Vector3(x, y, z),
        velocity: new THREE.Vector3(),
        health: Math.max(0.5, Math.min(NPC_MAX_HEALTH, Number(savedHealth) || NPC_MAX_HEALTH)),
        onGround: false,
        fallPeakY: y,
        nextAttackAt: 0,
        inAttackRange: false,
        knockbackUntil: 0,
        hitFlashUntil: 0,
        dying: false,
        deathStartedAt: 0,
        deathDirection: new THREE.Vector3(0, 0, 1),
        group: createNpcModel()
    };
    npc.group.position.copy(npc.pos);
    npc.group.userData.npcId = npc.id;
    npcGroup.add(npc.group);
    npcs.push(npc);
    return npc;
}

function clearNpcs() {
    for (const npc of npcs) {
        npcGroup.remove(npc.group);
        npc.group.traverse((child) => {
            if (child.isMesh) child.geometry?.dispose();
        });
        npc.group.userData.bodyMaterial?.dispose();
        npc.group.userData.eyeMaterial?.dispose();
    }
    npcs.length = 0;
    nextNpcId = 1;
}

function serializeNpcs() {
    return npcs.filter((npc) => !npc.dying).map((npc) => ({
        x: Math.round(npc.pos.x * 100) / 100,
        y: Math.round(npc.pos.y * 100) / 100,
        z: Math.round(npc.pos.z * 100) / 100,
        h: Math.round(npc.health * 100) / 100
    }));
}

function loadSavedNpcs(savedNpcs) {
    clearNpcs();
    if (!Array.isArray(savedNpcs)) return;
    for (const saved of savedNpcs.slice(0, 128)) {
        if (![saved?.x, saved?.y, saved?.z, saved?.h].every(Number.isFinite)) continue;
        spawnNpcAt(saved.x, saved.y, saved.z, saved.h);
    }
}

const NEIGHBOR_DIRECTIONS = [
    [1, 0, 0], [-1, 0, 0], [0, 1, 0],
    [0, -1, 0], [0, 0, 1], [0, 0, -1]
];
const BLOCK_FACES = [
    { normal: [1, 0, 0], vertices: [[1, 0, 0], [1, 1, 0], [1, 1, 1], [1, 0, 1]] },
    { normal: [-1, 0, 0], vertices: [[0, 0, 1], [0, 1, 1], [0, 1, 0], [0, 0, 0]] },
    { normal: [0, 1, 0], vertices: [[0, 1, 1], [1, 1, 1], [1, 1, 0], [0, 1, 0]] },
    { normal: [0, -1, 0], vertices: [[0, 0, 0], [1, 0, 0], [1, 0, 1], [0, 0, 1]] },
    { normal: [0, 0, 1], vertices: [[1, 0, 1], [1, 1, 1], [0, 1, 1], [0, 0, 1]] },
    { normal: [0, 0, -1], vertices: [[0, 0, 0], [0, 1, 0], [1, 1, 0], [1, 0, 0]] }
];

function createFaceBucket() {
    return { positions: [], normals: [], uvs: [], indices: [] };
}

function appendBlockFace(bucket, x, y, z, face) {
    const vertexOffset = bucket.positions.length / 3;
    for (const [vx, vy, vz] of face.vertices) {
        bucket.positions.push(x + vx, y + vy, z + vz);
        bucket.normals.push(...face.normal);
    }
    bucket.uvs.push(0, 0, 0, 1, 1, 1, 1, 0);
    bucket.indices.push(vertexOffset, vertexOffset + 1, vertexOffset + 2, vertexOffset, vertexOffset + 2, vertexOffset + 3);
}

function chunkCoordinate(value) {
    return Math.floor(value / CHUNK_SIZE);
}

function chunkKey(cx, cy, cz) {
    return `${cx},${cy},${cz}`;
}

function disposeRenderedChunk(key) {
    const group = chunkGroups.get(key);
    if (group) {
        worldGroup.remove(group);
        group.traverse((child) => {
            if (child.isMesh && child.geometry) child.geometry.dispose();
        });
        chunkGroups.delete(key);
    }
    renderedChunkKeys.delete(key);
}

function rebuildChunk(cx, cy, cz) {
    const key = chunkKey(cx, cy, cz);
    disposeRenderedChunk(key);
    const faceBuckets = {};
    for (const blockType of Object.keys(blockMaterials)) {
        for (let materialIndex = 0; materialIndex < 5; materialIndex++) {
            faceBuckets[`${blockType}:${materialIndex}`] = createFaceBucket();
        }
    }
    const startX = cx * CHUNK_SIZE;
    const startY = cy * CHUNK_SIZE;
    const startZ = cz * CHUNK_SIZE;
    for (let x = startX; x < startX + CHUNK_SIZE; x++) {
        for (let y = startY; y < startY + CHUNK_SIZE; y++) {
            for (let z = startZ; z < startZ + CHUNK_SIZE; z++) {
                const blockType = blockAt(x, y, z);
                if (blockType === 'air') continue;
                for (let faceIndex = 0; faceIndex < BLOCK_FACES.length; faceIndex++) {
                    const face = BLOCK_FACES[faceIndex];
                    const [dx, dy, dz] = face.normal;
                    const neighborType = blockAt(x + dx, y + dy, z + dz);
                    if (!shouldRenderBlockFace(blockType, neighborType)) continue;
                    const materialIndex = Math.min(faceIndex, 4);
                    appendBlockFace(faceBuckets[`${blockType}:${materialIndex}`], x, y, z, face);
                }
            }
        }
    }
    const chunkGroup = new THREE.Group();
    chunkGroup.userData.chunk = { x: cx, y: cy, z: cz };
    for (const [materialKey, bucket] of Object.entries(faceBuckets)) {
        if (!bucket.indices.length) continue;
        const geometry = new THREE.BufferGeometry();
        geometry.setAttribute('position', new THREE.Float32BufferAttribute(bucket.positions, 3));
        geometry.setAttribute('normal', new THREE.Float32BufferAttribute(bucket.normals, 3));
        geometry.setAttribute('uv', new THREE.Float32BufferAttribute(bucket.uvs, 2));
        geometry.setIndex(bucket.indices);
        geometry.computeBoundingSphere();
        const [blockType, materialIndexText] = materialKey.split(':');
        const mesh = new THREE.Mesh(geometry, blockMaterials[blockType][Number(materialIndexText)]);
        mesh.userData.kind = 'chunk-faces';
        mesh.userData.blockType = blockType;
        chunkGroup.add(mesh);
    }
    if (chunkGroup.children.length) {
        worldGroup.add(chunkGroup);
        chunkGroups.set(key, chunkGroup);
    }
    renderedChunkKeys.add(key);
}

function clearRenderedWorld() {
    for (const key of [...renderedChunkKeys]) disposeRenderedChunk(key);
    desiredRenderedChunks.clear();
    chunkLoadQueue = [];
    chunkStreamSignature = '';
}

function waitForNextFrame() {
    return new Promise((resolve) => requestAnimationFrame(resolve));
}

function setGameLoading(title, detail, progress = 0, failed = false) {
    if (!gameLoading) return;
    gameLoading.hidden = false;
    gameLoadingTitle.textContent = title;
    gameLoadingDetail.textContent = detail;
    gameLoadingFill.style.width = `${Math.max(0, Math.min(100, progress))}%`;
    gameLoadingBack.hidden = !failed;
}

const MAX_TERRAIN_CHUNK_Y = Math.floor((MAX_PLACE_HEIGHT - 1) / CHUNK_SIZE);

function refreshChunkStreaming(force = false) {
    if (!worldActive && !worldLoading) return;
    const playerChunkX = chunkCoordinate(player.pos.x);
    const playerChunkY = Math.max(0, Math.min(MAX_TERRAIN_CHUNK_Y, chunkCoordinate(player.pos.y)));
    const playerChunkZ = chunkCoordinate(player.pos.z);
    const horizontal = gameSettings.horizontalDistance;
    const vertical = gameSettings.verticalDistance;
    const signature = `${playerChunkX},${playerChunkY},${playerChunkZ}:${horizontal},${vertical}`;
    if (!force && signature === chunkStreamSignature) return;
    chunkStreamSignature = signature;
    const nextRendered = new Set();
    const nextTerrain = new Set();
    const candidates = [];
    for (let dx = -horizontal; dx <= horizontal; dx++) {
        for (let dz = -horizontal; dz <= horizontal; dz++) {
            const cx = playerChunkX + dx;
            const cz = playerChunkZ + dz;
            nextTerrain.add(`${cx},${cz}`);
            const minY = Math.max(0, playerChunkY - vertical);
            const maxY = Math.min(MAX_TERRAIN_CHUNK_Y, playerChunkY + vertical);
            for (let cy = minY; cy <= maxY; cy++) {
                const key = chunkKey(cx, cy, cz);
                nextRendered.add(key);
                if (!renderedChunkKeys.has(key)) {
                    const distance = dx * dx + dz * dz + (cy - playerChunkY) * (cy - playerChunkY);
                    candidates.push({ key, distance });
                }
            }
        }
    }
    for (const key of [...renderedChunkKeys]) {
        if (!nextRendered.has(key)) disposeRenderedChunk(key);
    }
    for (const key of [...loadedTerrainChunks]) {
        if (!nextTerrain.has(key)) {
            const [cx, cz] = parseKey(key);
            unloadTerrainChunk(cx, cz);
        }
    }
    for (const key of [...terrainColumnCache.keys()]) {
        const [x, z] = parseKey(key);
        if (!nextTerrain.has(`${chunkCoordinate(x)},${chunkCoordinate(z)}`)) terrainColumnCache.delete(key);
    }
    candidates.sort((a, b) => a.distance - b.distance);
    desiredRenderedChunks = nextRendered;
    chunkLoadQueue = candidates.map((candidate) => candidate.key);
}

function processNextChunk() {
    while (chunkLoadQueue.length) {
        const key = chunkLoadQueue.shift();
        if (!desiredRenderedChunks.has(key) || renderedChunkKeys.has(key)) continue;
        const [cx, cy, cz] = parseKey(key);
        generateTerrainChunk(cx, cz);
        rebuildChunk(cx, cy, cz);
        return true;
    }
    return false;
}

async function loadInitialChunksAsync() {
    refreshChunkStreaming(true);
    const total = chunkLoadQueue.length;
    let loaded = 0;
    while (processNextChunk()) {
        loaded++;
        setGameLoading('正在生成世界', `构建区块 ${loaded} / ${total}`, 20 + (total ? loaded / total : 1) * 78);
        await waitForNextFrame();
    }
}

function rebuildChunksAround(x, y, z) {
    const chunks = new Set();
    for (const [dx, dy, dz] of [[0, 0, 0], ...NEIGHBOR_DIRECTIONS]) {
        chunks.add(chunkKey(chunkCoordinate(x + dx), chunkCoordinate(y + dy), chunkCoordinate(z + dz)));
    }
    for (const key of chunks) {
        if (!desiredRenderedChunks.has(key)) continue;
        const [cx, cy, cz] = parseKey(key);
        generateTerrainChunk(cx, cz);
        rebuildChunk(cx, cy, cz);
    }
}

function applySavedEdits(encoded) {
    worldEdits.clear();
    editOriginalBlocks.clear();
    for (const edit of decodeWorldEdits(encoded)) {
        const key = keyOf(edit.x, edit.y, edit.z);
        worldEdits.set(key, edit.blockType);
    }
}

function saveActiveWorld() {
    if (!activeWorld || !hasWorldStorageConsent()) return false;
    window.clearTimeout(saveTimer);
    saveTimer = 0;
    const worlds = readWorldCollection();
    const index = worlds.findIndex((world) => world.i === activeWorld.i);
    if (index < 0) return false;
    const saved = {
        i: activeWorld.i,
        n: activeWorld.n,
        s: activeWorld.s,
        m: activeWorld.m,
        u: Date.now(),
        e: encodeWorldEdits(),
        npcs: serializeNpcs(),
        h: health,
        f: hunger,
        p: serializeSurvivalInventory()
    };
    worlds[index] = saved;
    if (!writeWorldCollection(worlds)) {
        saveIndicator.textContent = '保存失败';
        return false;
    }
    activeWorld = saved;
    saveIndicator.textContent = `已保存 ${new Date(saved.u).toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })}`;
    return true;
}

function scheduleWorldSave() {
    if (!activeWorld) return;
    saveIndicator.textContent = '有未保存的改动';
    window.clearTimeout(saveTimer);
    saveTimer = window.setTimeout(saveActiveWorld, 800);
}

function setEditedBlock(x, y, z, blockType) {
    const key = keyOf(x, y, z);
    if (!editOriginalBlocks.has(key)) editOriginalBlocks.set(key, blockAt(x, y, z));
    const original = editOriginalBlocks.get(key);
    if (blockType === original) {
        worldEdits.delete(key);
        editOriginalBlocks.delete(key);
    } else {
        worldEdits.set(key, blockType);
    }
    if (blockType === 'air') worldBlocks.delete(key);
    else {
        worldBlocks.set(key, blockType);
        const terrainKey = `${chunkCoordinate(x)},${chunkCoordinate(z)}`;
        terrainChunkBlocks.get(terrainKey)?.add(key);
    }
    scheduleWorldSave();
}

async function finishLoadingWorld(world) {
    try {
        setGameLoading('正在生成世界', '生成地形高度与生物群系……', 4);
        activeWorld = {
            ...world,
            m: GAME_MODES[world.m] ? world.m : 'creative',
            e: typeof world.e === 'string' ? world.e : ''
        };
        configureTerrainSeed(activeWorld.s);
        clearDroppedItems();
        clearNpcs();
        commandLog.replaceChildren();
        commandConsole.hidden = true;
        createInitialWorld();
        setGameLoading('正在生成世界', '应用已保存的方块改动……', 16);
        await waitForNextFrame();
        applySavedEdits(activeWorld.e);
        await loadInitialChunksAsync();
        loadSavedNpcs(activeWorld.npcs);
        worldActive = true;
        isDead = false;
        initializeInventoryForWorld(activeWorld);
        health = Number.isFinite(activeWorld.h) ? Math.max(0.5, Math.min(MAX_HEALTH, activeWorld.h)) : MAX_HEALTH;
        previousHealth = health;
        hunger = Number.isFinite(activeWorld.f) ? Math.round(Math.max(0, Math.min(MAX_HUNGER, activeWorld.f)) * 2) / 2 : DEFAULT_HUNGER;
        nextHealthRegenAt = health < MAX_HEALTH ? performance.now() + HEALTH_REGEN_DELAY_MS : Infinity;
        healthRegenBurstPending = health < MAX_HEALTH;
        setGameMode(activeWorld.m, true);
        deathScreen.hidden = true;
        game.classList.remove('world-inactive');
        if (frontEnd) frontEnd.hidden = true;
        worldControls.hidden = false;
        saveIndicator.textContent = '已保存';
        respawnPlayer(false);
        renderInventory();
        worldLoading = false;
        if (gameLoading) gameLoading.hidden = true;
    } catch (error) {
        console.error('Blockverse 世界加载失败。', error);
        worldLoading = false;
        worldActive = false;
        activeWorld = null;
        setGameLoading('世界加载失败', error?.message || '无法生成这个世界。', 100, true);
    }
}

function loadWorld(world) {
    if (!world || worldActive || worldLoading) return;
    worldLoading = true;
    setGameLoading('正在生成世界', '准备世界数据……', 0);
    setStorageStatus(`正在生成“${world.n || '未命名世界'}”…`);
    requestAnimationFrame(() => finishLoadingWorld(world));
}

function saveAndExitWorld() {
    if (!worldActive) return;
    saveActiveWorld();
    worldActive = false;
    keys.clear();
    stopMining();
    closeInventory();
    closeChat();
    closeSettings();
    commandConsole.hidden = true;
    if (document.pointerLockElement === canvas) document.exitPointerLock();
    faceHighlight.visible = false;
    deathScreen.hidden = true;
    worldControls.hidden = true;
    game.classList.add('world-inactive');
    clearRenderedWorld();
    worldBlocks.clear();
    terrainColumnCache.clear();
    terrainChunkBlocks.clear();
    loadedTerrainChunks.clear();
    worldEdits.clear();
    editOriginalBlocks.clear();
    clearDroppedItems();
    clearNpcs();
    activeWorld = null;
    location.href = 'worlds.html';
}

function createWorldFromForm() {
    if (!updateStorageAvailability()) return;
    const worlds = readWorldCollection();
    const seed = worldSeedInput.value.trim() || randomSeedText();
    const name = worldNameInput.value.trim() || `世界 ${worlds.length + 1}`;
    const mode = GAME_MODES[worldModeInput.value] ? worldModeInput.value : 'survival';
    const world = { i: makeWorldId(), n: name, s: seed, m: mode, u: Date.now(), e: '', npcs: [], h: MAX_HEALTH, f: DEFAULT_HUNGER };
    worlds.push(world);
    if (!writeWorldCollection(worlds)) {
        setStorageStatus('创建失败：浏览器无法写入本地存储，可能是空间不足或权限受限。', true);
        return;
    }
    worldNameInput.value = '';
    worldSeedInput.value = '';
    location.href = `game.html?world=${encodeURIComponent(world.i)}`;
}

function playerCollides(pos) {
    const xs = [pos.x - PLAYER_RADIUS, pos.x + PLAYER_RADIUS];
    const zs = [pos.z - PLAYER_RADIUS, pos.z + PLAYER_RADIUS];
    for (let y = Math.floor(pos.y); y <= Math.floor(pos.y + PLAYER_HEIGHT); y++) {
        for (const sx of xs) {
            for (const sz of zs) {
                if (isSolidAt(Math.floor(sx), y, Math.floor(sz))) return true;
            }
        }
    }
    return false;
}

function hasSupportBelow(pos) {
    const supportY = Math.floor(pos.y - 0.05);
    const xs = [pos.x - PLAYER_RADIUS, pos.x + PLAYER_RADIUS];
    const zs = [pos.z - PLAYER_RADIUS, pos.z + PLAYER_RADIUS];
    for (const sx of xs) {
        for (const sz of zs) {
            if (isSolidAt(Math.floor(sx), supportY, Math.floor(sz))) return true;
        }
    }
    return false;
}

function moveAxis(axis, amount, preventLedgeFall = false, canStepUp = false) {
    if (!amount) return null;
    const next = player.pos.clone();
    next[axis] += amount;
    if (preventLedgeFall && !hasSupportBelow(next)) return null;
    if (!playerCollides(next)) {
        player.pos.copy(next);
        return null;
    }
    if (axis !== 'y' && canStepUp) {
        const stepped = next.clone();
        stepped.y += STEP_HEIGHT;
        if (!playerCollides(stepped)) {
            cameraStepOffset -= stepped.y - player.pos.y;
            player.pos.copy(stepped);
            player.velocity.y = 0;
            player.onGround = true;
            return null;
        }
    }
    if (axis === 'y') {
        player.velocity.y = 0;
        if (amount < 0) {
            player.onGround = true;
            return Math.floor(next.y) + 1;
        }
    }
    return null;
}

function currentBiome() {
    const x = Math.floor(player.pos.x);
    const z = Math.floor(player.pos.z);
    return terrainColumn(x, z).biome || 'plains';
}

function updateCoords() {
    const movementState = player.flying ? '  ·  飞行' : player.sneaking ? '  ·  潜行' : player.sprinting ? '  ·  疾跑' : '';
    coordsLabel.textContent = `X ${Math.floor(player.pos.x)}  Y ${Math.floor(player.pos.y)}  Z ${Math.floor(player.pos.z)}${movementState}`;
    biomeLabel.textContent = BIOMES[currentBiome()].label;
}

function renderHealth() {
    healthBar.replaceChildren();
    const flashing = damageFlashUntil > performance.now() && previousHealth > health;
    for (let index = 0; index < MAX_HEALTH; index++) {
        const fill = Math.max(0, Math.min(1, health - index));
        const oldFill = Math.max(0, Math.min(1, previousHealth - index));
        const heart = document.createElement('span');
        heart.className = 'health-heart';
        heart.style.setProperty('--heart-fill', `${fill * 100}%`);
        const fillLayer = document.createElement('span');
        fillLayer.className = 'health-heart-fill';
        const missingLayer = document.createElement('span');
        missingLayer.className = 'health-heart-missing';
        heart.append(fillLayer, missingLayer);
        if (flashing && oldFill > fill) {
            const flash = document.createElement('span');
            flash.className = 'health-heart-flash';
            flash.style.setProperty('--flash-left', `${fill * 100}%`);
            flash.style.setProperty('--flash-width', `${(oldFill - fill) * 100}%`);
            heart.append(flash);
        }
        healthBar.append(heart);
    }
    healthBar.setAttribute('aria-label', `生命值 ${health} / ${MAX_HEALTH}`);
}

function renderHunger() {
    hungerBar.replaceChildren();
    for (let index = 0; index < 10; index++) {
        const icon = document.createElement('span');
        const fill = Math.max(0, Math.min(1, hunger - index));
        const overfilled = hunger >= 10 + index;
        icon.className = `hunger-bread${overfilled ? ' overfilled' : ''}`;
        icon.style.setProperty('--hunger-fill', `${fill * 100}%`);
        icon.setAttribute('aria-hidden', 'true');
        hungerBar.append(icon);
    }
    hungerBar.setAttribute('aria-label', `饱食度 ${hunger} / ${MAX_HUNGER}`);
}

function setHunger(value) {
    const nextHunger = Math.round(Math.max(0, Math.min(MAX_HUNGER, Number(value))) * 2) / 2;
    if (!Number.isFinite(nextHunger)) return false;
    hunger = nextHunger;
    renderHunger();
    if (worldActive) scheduleWorldSave();
    return true;
}

function setHealth(value, deathReason = '生命值归零') {
    const nextHealth = Math.max(0, Math.min(MAX_HEALTH, Number(value)));
    if (!Number.isFinite(nextHealth)) return false;
    const oldHealth = health;
    previousHealth = oldHealth;
    health = nextHealth;
    if (health < oldHealth) {
        const now = performance.now();
        damageFlashUntil = now + 200;
        nextHealthRegenAt = now + HEALTH_REGEN_DELAY_MS;
        healthRegenBurstPending = true;
        window.setTimeout(() => {
            if (worldActive) {
                previousHealth = health;
                renderHealth();
            }
        }, 205);
    } else {
        previousHealth = health;
        damageFlashUntil = 0;
    }
    renderHealth();
    if (health >= MAX_HEALTH) {
        nextHealthRegenAt = Infinity;
        healthRegenBurstPending = false;
    }
    if (worldActive) scheduleWorldSave();
    if (health <= 0 && !isDead) killPlayer(deathReason);
    return true;
}

function updateHealthRegeneration(now) {
    if (currentGameMode !== 'survival' || isDead || health >= MAX_HEALTH || now < nextHealthRegenAt) return;
    if (hunger <= 0) {
        nextHealthRegenAt = now + HEALTH_REGEN_INTERVAL_MS;
        return;
    }
    const requestedHearts = healthRegenBurstPending ? HEALTH_REGEN_INITIAL_HEARTS : 1;
    const restoredHearts = Math.min(requestedHearts, MAX_HEALTH - health, hunger);
    if (restoredHearts <= 0) return;
    healthRegenBurstPending = false;
    setHunger(hunger - restoredHearts);
    setHealth(health + restoredHearts);
    nextHealthRegenAt = health >= MAX_HEALTH ? Infinity : now + HEALTH_REGEN_INTERVAL_MS;
}

function updateVoidDamage() {
    if (currentGameMode !== 'survival') return;
    if (player.pos.y > VOID_DAMAGE_START_Y) {
        lastVoidDamageLevel = 0;
        return;
    }
    const damageLevel = Math.floor((VOID_DAMAGE_START_Y - player.pos.y) / VOID_DAMAGE_STEP) + 1;
    if (damageLevel <= lastVoidDamageLevel) return;
    const crossedLevels = damageLevel - lastVoidDamageLevel;
    lastVoidDamageLevel = damageLevel;
    setHealth(health - crossedLevels * VOID_DAMAGE_AMOUNT, '坠入虚空');
}

function fallDamageForDistance(distance) {
    const safeDistance = Math.max(0, distance);
    if (safeDistance < FALL_DAMAGE_START_BLOCKS) return 0;
    const rawDamage = 1 + (safeDistance - FALL_DAMAGE_START_BLOCKS) * FALL_DAMAGE_PER_BLOCK;
    return Math.round(rawDamage * 2) / 2;
}

function applyFallDamage(distance) {
    if (currentGameMode !== 'survival' || player.flying || isDead) return;
    const damage = fallDamageForDistance(distance);
    if (damage <= 0) return;
    const recentCombat = lastPlayerCombatHit && performance.now() - lastPlayerCombatHit.at <= COMBAT_FALL_WINDOW_MS;
    const reason = health - damage <= 0 && recentCombat
        ? randomCombatFallDeathReason(lastPlayerCombatHit.attackerName)
        : randomFallDeathReason();
    setHealth(health - damage, reason);
}

function randomCombatFallDeathReason(attackerName) {
    const reasons = [
        `${PLAYER_NAME} 在与 ${attackerName} 交战时不慎摔死。`,
        `${PLAYER_NAME} 看到了 ${attackerName} 的战斗力惊人，被吓得掉下了角斗场。`
    ];
    return reasons[Math.floor(Math.random() * reasons.length)];
}

function randomCombatDeathReason(attackerName, wasSprinting) {
    const reasons = wasSprinting ? [
        `${PLAYER_NAME} 在逃亡时被 ${attackerName} 击败。`,
        `${PLAYER_NAME} 准备给 ${attackerName} 冲刺的致命一击，结果被 ${attackerName} 反杀。`
    ] : [
        `${PLAYER_NAME} 发现 ${attackerName} 的战斗力惊人，被吓倒了。`,
        `${PLAYER_NAME} 被 ${attackerName} 轻松解决。`,
        `${PLAYER_NAME} 终究抵挡不住 ${attackerName} 的攻击。`
    ];
    return reasons[Math.floor(Math.random() * reasons.length)];
}

function randomFallDeathReason() {
    const reasons = [
        `${PLAYER_NAME} 以为自己可以平安无事的落地。`,
        `${PLAYER_NAME} 在体验蹦极时不幸身亡。`,
        `${PLAYER_NAME} 想要测试自己有没有隐形的翅膀。`
    ];
    return reasons[Math.floor(Math.random() * reasons.length)];
}

function killPlayer(reasonZh) {
    if (isDead) return;
    isDead = true;
    respawnAt = performance.now() + RESPAWN_DELAY_MS;
    player.velocity.set(0, 0, 0);
    player.sprinting = false;
    player.sprintArmed = false;
    player.sneaking = false;
    player.onGround = false;
    keys.clear();
    jumpQueuedUntil = 0;
    stopMining();
    closeInventory();
    closeChat();
    closeSettings();
    commandConsole.hidden = true;
    faceHighlight.visible = false;
    crackPlane.visible = false;
    if (currentGameMode === 'survival' && health > 0) {
        previousHealth = health;
        health = 0;
        renderHealth();
    }
    deathReasonZhLabel.textContent = reasonZh;
    respawnCountdownLabel.textContent = String(Math.ceil(RESPAWN_DELAY_MS / 1000));
    deathScreen.hidden = false;
}

function respawnPlayer(resetHealth = true) {
    player.pos.set(SPAWN_X, spawnY, SPAWN_Z);
    player.velocity.set(0, 0, 0);
    player.yaw = Math.PI;
    player.pitch = -0.38;
    player.onGround = false;
    player.sprinting = false;
    player.sprintArmed = false;
    player.sneaking = false;
    player.flying = false;
    player.knockback.set(0, 0, 0);
    lastPlayerCombatHit = null;
    fallPeakY = spawnY;
    cameraStepOffset = 0;
    jumpQueuedUntil = 0;
    keys.clear();
    isDead = false;
    lastVoidDamageLevel = 0;
    respawnInvulnerableUntil = resetHealth ? performance.now() + RESPAWN_INVULNERABILITY_MS : 0;
    nextPlayerAttackAt = 0;
    nextPlayerDamageAt = respawnInvulnerableUntil;
    if (resetHealth) {
        for (let index = 0; index < npcs.length; index++) {
            npcs[index].nextAttackAt = respawnInvulnerableUntil + NPC_ATTACK_COOLDOWN_MS + index * 90;
        }
    }
    if (resetHealth) {
        health = MAX_HEALTH;
        previousHealth = health;
        hunger = DEFAULT_HUNGER;
        damageFlashUntil = 0;
        nextHealthRegenAt = Infinity;
        healthRegenBurstPending = false;
        if (currentGameMode === 'survival') {
            renderHealth();
            renderHunger();
        }
        scheduleWorldSave();
    }
    deathScreen.hidden = true;
    updatePlayer(0);
}

function updateDeathState(now) {
    const remainingMs = Math.max(0, respawnAt - now);
    respawnCountdownLabel.textContent = String(Math.ceil(remainingMs / 1000));
    if (remainingMs <= 0) respawnPlayer();
}

function updatePlayer(delta) {
    if (player.onGround || player.flying) fallPeakY = player.pos.y;
    else fallPeakY = Math.max(fallPeakY, player.pos.y);
    const forward = new THREE.Vector3(-Math.sin(player.yaw), 0, -Math.cos(player.yaw));
    const right = new THREE.Vector3(Math.cos(player.yaw), 0, -Math.sin(player.yaw));
    const wish = new THREE.Vector3();
    if (!inventoryOpen && !commandOpen && !settingsOpen) {
        if (keys.has('KeyW') || keys.has('ArrowUp')) wish.add(forward);
        if (keys.has('KeyS') || keys.has('ArrowDown')) wish.sub(forward);
        if (keys.has('KeyD') || keys.has('ArrowRight')) wish.add(right);
        if (keys.has('KeyA') || keys.has('ArrowLeft')) wish.sub(right);
    }
    const isMoving = wish.lengthSq() > 0;
    if (isMoving) {
        wish.normalize();
        if (player.sprintArmed) {
            player.sprinting = true;
            player.sprintArmed = false;
        }
    } else if (player.sprinting) {
        player.sprinting = false;
    }
    const speedMultiplier = player.flying
        ? (player.sprinting ? SPRINT_SPEED_MULTIPLIER : 1)
        : player.sneaking
            ? SNEAK_SPEED_MULTIPLIER
            : player.sprinting
                ? SPRINT_SPEED_MULTIPLIER
                : 1;
    player.velocity.x = wish.x * WALK_SPEED * speedMultiplier + player.knockback.x;
    player.velocity.z = wish.z * WALK_SPEED * speedMultiplier + player.knockback.z;
    const knockbackDecay = Math.max(0, 1 - delta * 7);
    player.knockback.multiplyScalar(knockbackDecay);
    if (player.knockback.lengthSq() < 0.0025) player.knockback.set(0, 0, 0);
    const now = performance.now();
    if (player.flying) {
        const flyingUp = keys.has('Space') ? 1 : 0;
        const flyingDown = keys.has(gameSettings.sneakKey) ? 1 : 0;
        player.velocity.y = (flyingUp - flyingDown) * FLY_SPEED;
        player.sneaking = false;
        jumpQueuedUntil = 0;
    } else {
        if (keys.has('Space') && !inventoryOpen && !commandOpen && !settingsOpen) jumpQueuedUntil = now + JUMP_BUFFER_MS;
        if (player.onGround && jumpQueuedUntil >= now) {
            player.velocity.y = JUMP_SPEED;
            player.onGround = false;
            jumpQueuedUntil = 0;
        } else if (jumpQueuedUntil < now) {
            jumpQueuedUntil = 0;
        }
        player.velocity.y = Math.max(player.velocity.y - GRAVITY * delta, -30);
    }
    const wasOnGround = player.onGround;
    player.onGround = false;
    const preventLedgeFall = !player.flying && player.sneaking && wasOnGround;
    moveAxis('x', player.velocity.x * delta, preventLedgeFall, wasOnGround);
    moveAxis('z', player.velocity.z * delta, preventLedgeFall, wasOnGround);
    const verticalAmount = player.velocity.y * delta;
    const landingY = moveAxis('y', verticalAmount);
    if (!wasOnGround && landingY !== null && verticalAmount < 0) {
        applyFallDamage(fallPeakY - landingY);
        fallPeakY = player.pos.y;
    } else if (!player.onGround && !player.flying) {
        fallPeakY = Math.max(fallPeakY, player.pos.y);
    }
    cameraStepOffset += (0 - cameraStepOffset) * Math.min(1, delta * 12);
    if (Math.abs(cameraStepOffset) < 0.001) cameraStepOffset = 0;
    const eyeHeight = player.sneaking ? SNEAK_EYE_HEIGHT : EYE_HEIGHT;
    camera.position.set(player.pos.x, player.pos.y + eyeHeight + cameraStepOffset, player.pos.z);
    camera.rotation.order = 'YXZ';
    camera.rotation.y = player.yaw;
    camera.rotation.x = player.pitch;
    updateCoords();
}

function firstVoxelBoundaryDistance(position, direction) {
    if (direction > 0) return (Math.floor(position) + 1 - position) / direction;
    if (direction < 0) return (position - Math.floor(position)) / -direction;
    return Infinity;
}

function getAimHit() {
    raycaster.setFromCamera(aimPoint, camera);
    const origin = raycaster.ray.origin;
    const direction = raycaster.ray.direction;
    let x = Math.floor(origin.x);
    let y = Math.floor(origin.y);
    let z = Math.floor(origin.z);
    const stepX = Math.sign(direction.x);
    const stepY = Math.sign(direction.y);
    const stepZ = Math.sign(direction.z);
    const deltaX = direction.x === 0 ? Infinity : Math.abs(1 / direction.x);
    const deltaY = direction.y === 0 ? Infinity : Math.abs(1 / direction.y);
    const deltaZ = direction.z === 0 ? Infinity : Math.abs(1 / direction.z);
    let maxX = firstVoxelBoundaryDistance(origin.x, direction.x);
    let maxY = firstVoxelBoundaryDistance(origin.y, direction.y);
    let maxZ = firstVoxelBoundaryDistance(origin.z, direction.z);
    let distance = 0;
    let normalX = 0;
    let normalY = 0;
    let normalZ = 0;
    while (distance <= MAX_REACH) {
        const blockType = blockAt(x, y, z);
        if (blockType !== 'air') {
            aimHitBlock.x = x;
            aimHitBlock.y = y;
            aimHitBlock.z = z;
            aimHitNormal.set(normalX, normalY, normalZ);
            aimHit.blockType = blockType;
            aimHit.distance = distance;
            return aimHit;
        }
        if (maxX <= maxY && maxX <= maxZ) {
            x += stepX;
            distance = maxX;
            maxX += deltaX;
            normalX = -stepX; normalY = 0; normalZ = 0;
        } else if (maxY <= maxZ) {
            y += stepY;
            distance = maxY;
            maxY += deltaY;
            normalX = 0; normalY = -stepY; normalZ = 0;
        } else {
            z += stepZ;
            distance = maxZ;
            maxZ += deltaZ;
            normalX = 0; normalY = 0; normalZ = -stepZ;
        }
    }
    return null;
}

function getNpcByObject(object) {
    let current = object;
    while (current && current !== npcGroup) {
        if (current.userData?.npcId) return npcs.find((npc) => npc.id === current.userData.npcId) || null;
        current = current.parent;
    }
    return null;
}

function getAimNpc() {
    raycaster.setFromCamera(aimPoint, camera);
    raycaster.far = MAX_REACH;
    const intersections = raycaster.intersectObjects(npcGroup.children, true);
    const blockHit = getAimHit();
    for (const intersection of intersections) {
        const npc = getNpcByObject(intersection.object);
        if (!npc || npc.dying || !npc.group.visible || intersection.distance > MAX_REACH) continue;
        if (blockHit && blockHit.distance + 0.02 < intersection.distance) return null;
        return npc;
    }
    return null;
}

function updateFaceHighlight() {
    if (getAimNpc()) {
        faceHighlight.visible = false;
        return;
    }
    const hit = getAimHit();
    if (!hit) {
        faceHighlight.visible = false;
        return;
    }
    faceNormal.copy(hit.normal);
    faceBlockCenter.set(hit.block.x + 0.5, hit.block.y + 0.5, hit.block.z + 0.5);
    faceHighlight.position.copy(faceBlockCenter).addScaledVector(faceNormal, 0.502);
    faceHighlight.quaternion.setFromUnitVectors(faceForward, faceNormal);
    faceHighlight.visible = true;
}

function npcCollidesAt(pos) {
    return playerCollides(pos);
}

function moveNpcAxis(npc, axis, amount, canStepUp = false) {
    if (!amount) return null;
    const next = npc.pos.clone();
    next[axis] += amount;
    if (!npcCollidesAt(next)) {
        npc.pos.copy(next);
        return null;
    }
    if (axis !== 'y' && canStepUp) {
        const stepped = next.clone();
        stepped.y += STEP_HEIGHT;
        if (!npcCollidesAt(stepped)) {
            npc.pos.copy(stepped);
            npc.velocity.y = 0;
            npc.onGround = true;
            return null;
        }
    }
    if (axis === 'y') {
        npc.velocity.y = 0;
        if (amount < 0) {
            npc.onGround = true;
            return Math.floor(next.y) + 1;
        }
    }
    return null;
}

function beginNpcDeath(npc, direction) {
    if (npc.dying) return;
    npc.dying = true;
    npc.deathStartedAt = performance.now();
    npc.deathDirection.copy(direction).setY(0);
    if (npc.deathDirection.lengthSq() < 0.001) npc.deathDirection.set(0, 0, 1);
    npc.deathDirection.normalize();
    npc.group.rotation.y = Math.atan2(-npc.deathDirection.x, -npc.deathDirection.z);
    scheduleWorldSave();
}

function damageNpc(npc, amount, knockback, direction) {
    if (!npc || npc.dying) return;
    npc.health = Math.max(0, npc.health - amount);
    npc.hitFlashUntil = performance.now() + 150;
    const horizontal = direction.clone().setY(0);
    if (horizontal.lengthSq() < 0.001) horizontal.set(0, 0, 1);
    horizontal.normalize();
    npc.velocity.x = horizontal.x * knockback * 5;
    npc.velocity.z = horizontal.z * knockback * 5;
    npc.velocity.y = Math.max(npc.velocity.y, 2.2 + knockback);
    npc.knockbackUntil = performance.now() + 260;
    if (npc.health <= 0) beginNpcDeath(npc, horizontal);
}

function playerAttackStats() {
    const itemId = activeItemId();
    const stats = {
        wooden_axe: [5, 1],
        wooden_pickaxe: [2, 0.5],
        stone_axe: [6, 1.25],
        stone_pickaxe: [3, 0.75]
    }[itemId] || [1, 0.5];
    let damage = itemId === 'npc_spawner' ? NPC_MAX_HEALTH * 10 : stats[0];
    if (player.sprinting) damage *= 1.25;
    if (!player.onGround && !player.flying) damage *= 1.25;
    return { damage, knockback: stats[1] };
}

function attackNpc(npc, now) {
    if (!npc || now < respawnInvulnerableUntil || now < nextPlayerAttackAt) return false;
    nextPlayerAttackAt = now + PLAYER_ATTACK_COOLDOWN_MS;
    toolSwingStartedAt = now;
    const stats = playerAttackStats();
    const direction = npc.pos.clone().sub(player.pos);
    damageNpc(npc, stats.damage, stats.knockback, direction);
    scheduleWorldSave();
    return true;
}

function damagePlayerFromNpc(npc, now) {
    if (currentGameMode !== 'survival' || isDead) return;
    if (now < respawnInvulnerableUntil) {
        npc.nextAttackAt = Math.max(npc.nextAttackAt, respawnInvulnerableUntil + NPC_ATTACK_COOLDOWN_MS + (npc.id % 7) * 90);
        return;
    }
    if (now < npc.nextAttackAt || now < nextPlayerDamageAt) return;
    npc.nextAttackAt = now + NPC_ATTACK_COOLDOWN_MS;
    nextPlayerDamageAt = now + PLAYER_DAMAGE_COOLDOWN_MS;
    const wasSprinting = player.sprinting;
    lastPlayerCombatHit = { attackerName: 'NPC', at: now, wasSprinting };
    const direction = player.pos.clone().sub(npc.pos).setY(0);
    if (direction.lengthSq() < 0.001) direction.set(0, 0, 1);
    direction.normalize();
    player.knockback.addScaledVector(direction, 2.5);
    player.velocity.y = Math.max(player.velocity.y, 2.4);
    setHealth(health - NPC_ATTACK_DAMAGE, randomCombatDeathReason('NPC', wasSprinting));
}

function removeNpc(npc) {
    const index = npcs.indexOf(npc);
    if (index >= 0) npcs.splice(index, 1);
    npcGroup.remove(npc.group);
    npc.group.traverse((child) => {
        if (child.isMesh) child.geometry?.dispose();
    });
    npc.group.userData.bodyMaterial?.dispose();
    npc.group.userData.eyeMaterial?.dispose();
    scheduleWorldSave();
}

function updateNpcWalkAnimation(npc, delta, now) {
    const limbs = npc.group.userData.limbs;
    if (!limbs) return;
    const speed = Math.hypot(npc.velocity.x, npc.velocity.z);
    const walking = !npc.dying && now >= npc.knockbackUntil && speed > 0.12;
    const swing = walking ? Math.sin(now * 0.012 * Math.max(0.75, speed / WALK_SPEED)) * 0.72 : 0;
    const blend = Math.min(1, delta * 14);
    limbs.leftArm.rotation.x += (swing - limbs.leftArm.rotation.x) * blend;
    limbs.rightArm.rotation.x += (-swing - limbs.rightArm.rotation.x) * blend;
    limbs.leftLeg.rotation.x += (-swing - limbs.leftLeg.rotation.x) * blend;
    limbs.rightLeg.rotation.x += (swing - limbs.rightLeg.rotation.x) * blend;
}

function normalizeAngle(angle) {
    return Math.atan2(Math.sin(angle), Math.cos(angle));
}

function approachAngle(current, target, maximumStep) {
    const difference = normalizeAngle(target - current);
    return current + Math.max(-maximumStep, Math.min(maximumStep, difference));
}

function updateNpcFacing(npc, toPlayer, delta, canLook, canHunt) {
    const horizontalSpeed = Math.hypot(npc.velocity.x, npc.velocity.z);
    if (horizontalSpeed > 0.12 && performance.now() >= npc.knockbackUntil) {
        const movementYaw = Math.atan2(-npc.velocity.x, -npc.velocity.z);
        npc.group.rotation.y = approachAngle(npc.group.rotation.y, movementYaw, delta * 5.5);
    } else if (canHunt) {
        const playerYaw = Math.atan2(-toPlayer.x, -toPlayer.z);
        npc.group.rotation.y = approachAngle(npc.group.rotation.y, playerYaw, delta * 2.4);
    }
    const head = npc.group.userData.headPivot;
    if (!head) return;
    let targetYaw = 0;
    let targetPitch = 0;
    if (canLook) {
        const lookYaw = Math.atan2(-toPlayer.x, -toPlayer.z);
        targetYaw = Math.max(-Math.PI * 0.42, Math.min(Math.PI * 0.42, normalizeAngle(lookYaw - npc.group.rotation.y)));
        const horizontalDistance = Math.max(0.001, Math.hypot(toPlayer.x, toPlayer.z));
        const eyeHeightDifference = player.pos.y + EYE_HEIGHT - (npc.pos.y + 1.51);
        targetPitch = Math.max(-Math.PI / 7, Math.min(Math.PI / 7, Math.atan2(eyeHeightDifference, horizontalDistance)));
    }
    head.rotation.y = approachAngle(head.rotation.y, targetYaw, delta * 4.8);
    head.rotation.x += (targetPitch - head.rotation.x) * Math.min(1, delta * 8);
}

function updateNpcs(delta, now) {
    for (let index = npcs.length - 1; index >= 0; index--) {
        const npc = npcs[index];
        const terrainLoaded = loadedTerrainChunks.has(`${chunkCoordinate(npc.pos.x)},${chunkCoordinate(npc.pos.z)}`);
        npc.group.visible = terrainLoaded;
        if (!terrainLoaded) continue;
        const bodyMaterial = npc.group.userData.bodyMaterial;
        bodyMaterial.color.setHex(now < npc.hitFlashUntil ? 0xff3333 : 0x174f30);
        if (npc.dying) {
            const progress = Math.min(1, (now - npc.deathStartedAt) / NPC_DEATH_ANIMATION_MS);
            npc.group.rotation.x = progress * Math.PI / 2;
            npc.group.position.addScaledVector(npc.deathDirection, delta * 1.1);
            if (progress >= 1) removeNpc(npc);
            continue;
        }
        if (npc.onGround) npc.fallPeakY = npc.pos.y;
        else npc.fallPeakY = Math.max(npc.fallPeakY, npc.pos.y);
        const toPlayer = player.pos.clone().sub(npc.pos);
        const horizontalDistance = Math.hypot(toPlayer.x, toPlayer.z);
        const canHunt = currentGameMode === 'survival' && !isDead && horizontalDistance <= NPC_DETECTION_RANGE;
        const canLook = !isDead && horizontalDistance <= NPC_DETECTION_RANGE;
        if (now >= npc.knockbackUntil) {
            if (canHunt && horizontalDistance > NPC_ATTACK_REACH * 0.78) {
                npc.velocity.x = toPlayer.x / Math.max(0.001, horizontalDistance) * WALK_SPEED;
                npc.velocity.z = toPlayer.z / Math.max(0.001, horizontalDistance) * WALK_SPEED;
            } else {
                npc.velocity.x = 0;
                npc.velocity.z = 0;
            }
        } else {
            const damping = Math.max(0, 1 - delta * 5);
            npc.velocity.x *= damping;
            npc.velocity.z *= damping;
        }
        npc.velocity.y = Math.max(npc.velocity.y - GRAVITY * delta, -30);
        const wasOnGround = npc.onGround;
        npc.onGround = false;
        moveNpcAxis(npc, 'x', npc.velocity.x * delta, wasOnGround);
        moveNpcAxis(npc, 'z', npc.velocity.z * delta, wasOnGround);
        const verticalAmount = npc.velocity.y * delta;
        const landingY = moveNpcAxis(npc, 'y', verticalAmount);
        if (!wasOnGround && landingY !== null && verticalAmount < 0) {
            const damage = fallDamageForDistance(npc.fallPeakY - landingY);
            if (damage > 0) {
                npc.health = Math.max(0, npc.health - damage);
                npc.hitFlashUntil = now + 150;
                if (npc.health <= 0) beginNpcDeath(npc, npc.velocity.lengthSq() ? npc.velocity : toPlayer.clone().multiplyScalar(-1));
            }
            npc.fallPeakY = npc.pos.y;
        }
        updateNpcFacing(npc, toPlayer, delta, canLook, canHunt);
        const playerYaw = Math.atan2(-toPlayer.x, -toPlayer.z);
        const facingPlayer = Math.abs(normalizeAngle(playerYaw - npc.group.rotation.y)) <= Math.PI / 3;
        const playerInAttackRange = canHunt && facingPlayer && horizontalDistance <= NPC_ATTACK_REACH && Math.abs(toPlayer.y) <= 1.8;
        if (playerInAttackRange && !npc.inAttackRange) {
            npc.inAttackRange = true;
            npc.nextAttackAt = Math.max(npc.nextAttackAt, now + NPC_ATTACK_WINDUP_MS);
        } else if (!playerInAttackRange) {
            npc.inAttackRange = false;
        }
        if (npc.pos.y <= VOID_DAMAGE_START_Y - VOID_DAMAGE_STEP) {
            beginNpcDeath(npc, toPlayer.clone().multiplyScalar(-1));
        } else if (playerInAttackRange) {
            damagePlayerFromNpc(npc, now);
        }
        npc.group.position.copy(npc.pos);
        updateNpcWalkAnimation(npc, delta, now);
    }
}

function updateAttackCooldown(now) {
    const remaining = nextPlayerAttackAt - now;
    if (remaining <= 0 || !worldActive || isDead) {
        attackCooldown.hidden = true;
        attackCooldownCircle.style.strokeDashoffset = '0';
        return;
    }
    const progress = 1 - remaining / PLAYER_ATTACK_COOLDOWN_MS;
    attackCooldown.hidden = false;
    attackCooldownCircle.style.strokeDashoffset = String(1 - Math.max(0, Math.min(1, progress)));
}

function wouldBlockPlayer(x, y, z) {
    return x + 1 > player.pos.x - PLAYER_RADIUS && x < player.pos.x + PLAYER_RADIUS &&
        z + 1 > player.pos.z - PLAYER_RADIUS && z < player.pos.z + PLAYER_RADIUS &&
        y + 1 > player.pos.y && y < player.pos.y + PLAYER_HEIGHT;
}

function defaultSurvivalInventory() {
    return {
        v: INVENTORY_VERSION,
        a: Array(HOTBAR_SIZE).fill(null),
        b: Array(BACKPACK_SIZE).fill(null),
        q: {}
    };
}

function defaultCreativeInventory() {
    const bar = ['grass', 'dirt', 'stone', 'bedrock', 'pine_wood', 'pine_planks', 'pine_leaves', null, null, null];
    return {
        v: INVENTORY_VERSION,
        a: bar,
        b: Object.keys(ITEM_DEFINITIONS),
        q: {}
    };
}

function normalizeInventoryState(state, fallback) {
    if (!state || !Array.isArray(state.a) || !Array.isArray(state.b)) return fallback();
    if (state.v !== INVENTORY_VERSION) return fallback();
    const validItem = (itemId) => itemId === null || Boolean(ITEM_DEFINITIONS[itemId]);
    const bar = state.a.slice(0, HOTBAR_SIZE).filter(validItem);
    while (bar.length < HOTBAR_SIZE) bar.push(null);
    const backpack = state.b.slice(0, BACKPACK_SIZE).map((itemId) => validItem(itemId) ? itemId : null);
    while (backpack.length < BACKPACK_SIZE) backpack.push(null);
    const counts = {};
    if (state.q && typeof state.q === 'object') {
        for (const [itemId, count] of Object.entries(state.q)) {
            if (ITEM_DEFINITIONS[itemId] && Number.isFinite(count) && count > 0) counts[itemId] = Math.floor(count);
        }
    }
    return { v: INVENTORY_VERSION, a: bar, b: backpack, q: counts };
}

function captureInventoryState() {
    return { v: INVENTORY_VERSION, a: [...hotbarItems], b: [...backpackItems], q: Object.fromEntries(itemCounts) };
}

function applyInventoryState(state) {
    hotbarItems = [...state.a];
    backpackItems = state.b.slice(0, BACKPACK_SIZE);
    while (backpackItems.length < BACKPACK_SIZE) backpackItems.push(null);
    itemCounts.clear();
    for (const [itemId, count] of Object.entries(state.q || {})) itemCounts.set(itemId, count);
    selectedSlot = Math.min(selectedSlot, HOTBAR_SIZE - 1);
    renderInventory();
}

function initializeInventoryForWorld(world) {
    survivalInventoryState = normalizeInventoryState(world.p, defaultSurvivalInventory);
    creativeInventoryState = defaultCreativeInventory();
}

function serializeSurvivalInventory() {
    if (currentGameMode === 'survival') survivalInventoryState = captureInventoryState();
    return survivalInventoryState || defaultSurvivalInventory();
}

function setGameMode(mode, force = false) {
    if (!GAME_MODES[mode]) return false;
    if (!force && currentGameMode === mode) return true;
    if (!force) {
        if (currentGameMode === 'survival') survivalInventoryState = captureInventoryState();
        else creativeInventoryState = captureInventoryState();
    }
    currentGameMode = mode;
    player.flying = false;
    fallPeakY = player.pos.y;
    lastSpaceTapAt = -Infinity;
    stopMining();
    applyInventoryState(mode === 'survival'
        ? (survivalInventoryState || defaultSurvivalInventory())
        : (creativeInventoryState || defaultCreativeInventory()));
    modeLabel.textContent = GAME_MODES[mode].label;
    healthBar.hidden = mode !== 'survival';
    hungerBar.hidden = mode !== 'survival';
    if (mode === 'survival') {
        renderHealth();
        renderHunger();
    }
    return true;
}

function removeEmptyItem(itemId) {
    if ((itemCounts.get(itemId) || 0) > 0) return;
    itemCounts.delete(itemId);
    hotbarItems = hotbarItems.map((current) => current === itemId ? null : current);
    backpackItems = backpackItems.map((current) => current === itemId ? null : current);
}

function addItemToInventory(itemId, amount = 1) {
    if (!ITEM_DEFINITIONS[itemId] || amount <= 0) return false;
    const hotbarIndex = hotbarItems.indexOf(itemId);
    const backpackIndex = backpackItems.indexOf(itemId);
    if (hotbarIndex < 0) {
        const emptyIndex = hotbarItems.indexOf(null);
        if (emptyIndex >= 0) {
            hotbarItems[emptyIndex] = itemId;
            if (backpackIndex >= 0) backpackItems[backpackIndex] = null;
        } else if (backpackIndex < 0) {
            const emptyBackpackIndex = backpackItems.findIndex((current) => !current);
            if (emptyBackpackIndex < 0) return false;
            backpackItems[emptyBackpackIndex] = itemId;
        }
    }
    itemCounts.set(itemId, (itemCounts.get(itemId) || 0) + amount);
    renderInventory();
    scheduleWorldSave();
    return true;
}

function reservedCraftingCount(itemId) {
    if (!itemId) return 0;
    return craftingSlots.reduce((total, slot) => total + (slot?.itemId === itemId ? slot.count : 0), 0);
}

function availableItemCount(itemId) {
    return Math.max(0, (itemCounts.get(itemId) || 0) - reservedCraftingCount(itemId));
}

function clearCraftingSlots() {
    for (let index = 0; index < craftingSlots.length; index++) craftingSlots[index] = null;
    selectedCraftingRecipeId = '';
}

function addToCrafting(itemId) {
    if (currentGameMode !== 'survival' || availableItemCount(itemId) <= 0) return;
    let index = craftingSlots.findIndex((slot) => slot?.itemId === itemId);
    if (index < 0) index = craftingSlots.findIndex((slot) => !slot);
    if (index < 0) return;
    if (craftingSlots[index]) craftingSlots[index].count++;
    else craftingSlots[index] = { itemId, count: 1 };
    renderInventory();
}

function removeFromCrafting(index, removeAll = false) {
    const slot = craftingSlots[index];
    if (!slot) return;
    if (removeAll || slot.count <= 1) craftingSlots[index] = null;
    else slot.count--;
    renderInventory();
}

function craftingIngredients() {
    const ingredients = {};
    for (const slot of craftingSlots) {
        if (slot) ingredients[slot.itemId] = (ingredients[slot.itemId] || 0) + slot.count;
    }
    return ingredients;
}

function matchingCraftingRecipes() {
    const ingredients = craftingIngredients();
    const keys = Object.keys(ingredients).sort();
    return CRAFTING_RECIPES.filter((recipe) => {
        const recipeKeys = Object.keys(recipe.ingredients).sort();
        return keys.length === recipeKeys.length && keys.every((key, index) =>
            key === recipeKeys[index] && ingredients[key] === recipe.ingredients[key]);
    });
}

function craftSelectedRecipe() {
    if (currentGameMode !== 'survival') return;
    const matches = matchingCraftingRecipes();
    if (!matches.length) return;
    let recipe = matches.find((candidate) => candidate.id === selectedCraftingRecipeId);
    if (!recipe) recipe = matches[0];
    for (const [itemId, count] of Object.entries(recipe.ingredients)) {
        const current = itemCounts.get(itemId) || 0;
        if (current < count) return;
        itemCounts.set(itemId, current - count);
        removeEmptyItem(itemId);
    }
    clearCraftingSlots();
    if (!addItemToInventory(recipe.output.itemId, recipe.output.count)) return;
    inventoryStatus.textContent = `已合成 ${recipe.label}。`;
    renderInventory();
}

function consumeActiveBlock() {
    if (currentGameMode === 'creative') return true;
    const itemId = activeItemId();
    const count = itemCounts.get(itemId) || 0;
    if (count <= 0) return false;
    itemCounts.set(itemId, count - 1);
    removeEmptyItem(itemId);
    renderInventory();
    return true;
}

function consumeActiveFood() {
    const itemId = activeItemId();
    const item = ITEM_DEFINITIONS[itemId];
    if (!item || item.kind !== 'food') return false;
    if (currentGameMode !== 'survival' || hunger > 9.5) return true;
    const count = itemCounts.get(itemId) || 0;
    if (count <= 0) return true;
    itemCounts.set(itemId, count - 1);
    removeEmptyItem(itemId);
    setHunger(hunger + item.hunger);
    renderInventory();
    return true;
}

function activeItemId() {
    return hotbarItems[selectedSlot];
}

function activeItem() {
    return ITEM_DEFINITIONS[activeItemId()] || null;
}

function heldPixelMaterial(color) {
    const cacheKey = color.toString(16);
    if (!heldMaterialCache.has(cacheKey)) {
        heldMaterialCache.set(cacheKey, new THREE.MeshBasicMaterial({
            color,
            depthTest: false,
            depthWrite: false,
            fog: false
        }));
    }
    return heldMaterialCache.get(cacheKey);
}

function loadToolPixels(itemId, item) {
    if (toolPixelCache.has(itemId) || toolPixelLoads.has(itemId)) return;
    const load = new Promise((resolve, reject) => {
        const image = new Image();
        image.onload = () => {
            const pixelCanvas = document.createElement('canvas');
            pixelCanvas.width = 16;
            pixelCanvas.height = 16;
            const context = pixelCanvas.getContext('2d', { willReadFrequently: true });
            context.imageSmoothingEnabled = false;
            context.clearRect(0, 0, 16, 16);
            context.drawImage(image, 0, 0, 16, 16);
            const data = context.getImageData(0, 0, 16, 16).data;
            const pixels = [];
            for (let y = 0; y < 16; y++) {
                for (let x = 0; x < 16; x++) {
                    const offset = (y * 16 + x) * 4;
                    if (data[offset + 3] < 128) continue;
                    pixels.push({
                        x,
                        y,
                        color: (data[offset] << 16) | (data[offset + 1] << 8) | data[offset + 2]
                    });
                }
            }
            const pivotY = Math.max(...pixels.map((pixel) => pixel.y));
            const handleEndPixels = pixels.filter((pixel) => pixel.y === pivotY);
            const pivotX = handleEndPixels.reduce((sum, pixel) => sum + pixel.x, 0) / handleEndPixels.length;
            const sprite = { pixels, pivotX, pivotY };
            toolPixelCache.set(itemId, sprite);
            toolPixelLoads.delete(itemId);
            resolve(sprite);
        };
        image.onerror = reject;
        image.src = item.icon;
    });
    toolPixelLoads.set(itemId, load);
    load.then(() => {
        if (activeItemId() !== itemId) return;
        renderedHeldItemId = '';
        rebuildHeldItem();
    }).catch(() => {
        toolPixelLoads.delete(itemId);
    });
}

function rebuildHeldItem() {
    const itemId = activeItemId() || '';
    if (renderedHeldItemId === itemId) return;
    renderedHeldItemId = itemId;
    while (heldItemRoot.children.length) {
        heldItemRoot.remove(heldItemRoot.children[0]);
    }
    const item = ITEM_DEFINITIONS[itemId];
    if (!item || !['tool', 'spawner'].includes(item.kind)) {
        heldItemRoot.visible = false;
        return;
    }
    const sprite = toolPixelCache.get(itemId);
    if (!sprite) {
        heldItemRoot.visible = false;
        loadToolPixels(itemId, item);
        return;
    }
    for (const sourcePixel of sprite.pixels) {
        const pixel = new THREE.Mesh(heldPixelGeometry, heldPixelMaterial(sourcePixel.color));
        pixel.position.set(
            (sourcePixel.x - sprite.pivotX) * HELD_PIXEL_SIZE,
            (sprite.pivotY - sourcePixel.y) * HELD_PIXEL_SIZE,
            0
        );
        pixel.renderOrder = 1000;
        heldItemRoot.add(pixel);
    }
}

function updateHeldItemAnimation(now) {
    rebuildHeldItem();
    const item = activeItem();
    const shouldShow = worldActive && !inventoryOpen && !commandOpen && !settingsOpen && !isDead && item && ['tool', 'spawner'].includes(item.kind);
    heldItemRoot.visible = Boolean(shouldShow);
    if (!shouldShow) return;
    const moving = keys.has('KeyW') || keys.has('KeyA') || keys.has('KeyS') || keys.has('KeyD');
    const bob = moving && !player.flying ? Math.sin(now * 0.009) : 0;
    const swingElapsed = Math.max(0, now - toolSwingStartedAt);
    const singleSwing = swingElapsed < TOOL_SWING_DURATION_MS
        ? Math.sin(Math.PI * swingElapsed / TOOL_SWING_DURATION_MS)
        : 0;
    const repeatedSwing = miningHeld ? (1 - Math.cos(swingElapsed * 0.022)) * 0.5 : 0;
    const swing = miningHeld ? repeatedSwing : singleSwing;
    heldItemRoot.position.set(0.72 + bob * 0.018, -0.78 + Math.abs(bob) * 0.02, -1.3);
    heldItemRoot.rotation.order = 'XYZ';
    heldItemRoot.rotation.set(0, 0, swing * 0.82);
}

function createItemIcon(itemId) {
    const definition = ITEM_DEFINITIONS[itemId];
    const icon = document.createElement('span');
    icon.className = 'item-icon';
    icon.setAttribute('aria-hidden', 'true');
    if (!definition) return icon;
    if (definition.kind === 'tool') icon.classList.add('tool-icon');
    icon.style.backgroundImage = `url("${definition.icon}")`;
    return icon;
}

function positionCarriedItem(clientX, clientY) {
    carriedItemElement.style.left = `${clientX}px`;
    carriedItemElement.style.top = `${clientY}px`;
}

function setCarriedItem(itemId, sourceType, sourceIndex, clientX = 0, clientY = 0) {
    carriedItem = { itemId, sourceType, sourceIndex };
    carriedItemElement.replaceChildren(createItemIcon(itemId));
    carriedItemElement.hidden = false;
    positionCarriedItem(clientX, clientY);
    renderInventory();
}

function clearCarriedItem() {
    carriedItem = null;
    carriedItemElement.hidden = true;
    carriedItemElement.replaceChildren();
}

function updateCarriedItemPosition(event) {
    if (carriedItem) positionCarriedItem(event.clientX, event.clientY);
}

function returnCarriedItem() {
    if (!carriedItem) return true;
    if (carriedItem.sourceType === 'creative-catalog') {
        clearCarriedItem();
        renderInventory();
        return true;
    }
    const preferredItems = carriedItem.sourceType === 'hotbar' ? hotbarItems : backpackItems;
    let targetIndex = carriedItem.sourceIndex;
    if (targetIndex < 0 || targetIndex >= preferredItems.length || preferredItems[targetIndex]) {
        targetIndex = preferredItems.findIndex((itemId) => !itemId);
    }
    if (targetIndex < 0) {
        const fallbackItems = carriedItem.sourceType === 'hotbar' ? backpackItems : hotbarItems;
        targetIndex = fallbackItems.findIndex((itemId) => !itemId);
        if (targetIndex < 0) {
            inventoryStatus.textContent = '没有空槽位，无法放回手中的物品。';
            return false;
        }
        fallbackItems[targetIndex] = carriedItem.itemId;
    } else {
        preferredItems[targetIndex] = carriedItem.itemId;
    }
    clearCarriedItem();
    renderInventory();
    return true;
}

function handleInventorySlotClick(area, index, event) {
    if (event.shiftKey) {
        if (carriedItem) returnCarriedItem();
        if (area === 'hotbar') moveHotbarItemToBackpack(index);
        else moveBackpackItemToHotbar(index);
        return;
    }

    const items = area === 'hotbar' ? hotbarItems : backpackItems;
    const targetItemId = items[index] || null;
    if (currentGameMode === 'creative' && area === 'backpack') {
        if (carriedItem && carriedItem.sourceType !== 'creative-catalog') {
            clearCarriedItem();
            renderInventory();
        } else if (targetItemId) {
            setCarriedItem(targetItemId, 'creative-catalog', index, event.clientX, event.clientY);
        }
        return;
    }

    if (!carriedItem) {
        if (!targetItemId) return;
        items[index] = null;
        setCarriedItem(targetItemId, area, index, event.clientX, event.clientY);
        return;
    }

    const placedItemId = carriedItem.itemId;
    items[index] = placedItemId;
    if (targetItemId) setCarriedItem(targetItemId, area, index, event.clientX, event.clientY);
    else {
        clearCarriedItem();
        renderInventory();
    }
    scheduleWorldSave();
}

function selectSlot(index) {
    selectedSlot = (index + HOTBAR_SIZE) % HOTBAR_SIZE;
    renderHotbar();
    stopMining();
}

function moveHotbarItemToBackpack(index) {
    const itemId = hotbarItems[index];
    if (!itemId) return;
    if (currentGameMode === 'survival' && !backpackItems.includes(itemId)) {
        const emptyIndex = backpackItems.findIndex((current) => !current);
        if (emptyIndex < 0) {
            inventoryStatus.textContent = '背包已满。';
            return;
        }
        backpackItems[emptyIndex] = itemId;
    }
    hotbarItems[index] = null;
    inventoryStatus.textContent = currentGameMode === 'creative'
        ? `${ITEM_DEFINITIONS[itemId].label} 已从物品栏移除，背包中仍可无限取用。`
        : `${ITEM_DEFINITIONS[itemId].label} 已移入背包。`;
    renderInventory();
    scheduleWorldSave();
}

function moveBackpackItemToHotbar(backpackIndex) {
    const emptyIndex = hotbarItems.indexOf(null);
    if (emptyIndex < 0) {
        inventoryStatus.textContent = '物品栏已满。';
        return;
    }
    const itemId = currentGameMode === 'creative'
        ? backpackItems[backpackIndex]
        : backpackItems[backpackIndex];
    if (!itemId) return;
    if (currentGameMode === 'survival') backpackItems[backpackIndex] = null;
    hotbarItems[emptyIndex] = itemId;
    inventoryStatus.textContent = `${ITEM_DEFINITIONS[itemId].label} 已移入第 ${emptyIndex + 1} 格。`;
    renderInventory();
    scheduleWorldSave();
}

function renderHotbar() {
    hotbar.replaceChildren();
    for (let index = 0; index < HOTBAR_SIZE; index++) {
        const itemId = hotbarItems[index];
        const availableCount = currentGameMode === 'creative' ? Infinity : availableItemCount(itemId);
        const item = availableCount > 0 ? ITEM_DEFINITIONS[itemId] : null;
        const slot = document.createElement('button');
        slot.type = 'button';
        slot.className = `slot${index === selectedSlot ? ' selected' : ''}${item ? '' : ' empty'}`;
        slot.title = item ? item.label : '空物品栏格';
        slot.setAttribute('aria-pressed', String(index === selectedSlot));
        slot.tabIndex = inventoryOpen ? 0 : -1;
        slot.append(createItemIcon(itemId));
        const key = document.createElement('span');
        key.className = 'slot-key';
        key.textContent = index === 9 ? '0' : String(index + 1);
        slot.append(key);
        if (item && (currentGameMode === 'creative' || (itemCounts.get(itemId) || 0) > 1)) {
            const count = document.createElement('span');
            count.className = 'item-count';
            count.textContent = currentGameMode === 'creative' ? '∞' : String(availableCount);
            slot.append(count);
        }
        slot.addEventListener('click', (event) => {
            if (!inventoryOpen) return;
            handleInventorySlotClick('hotbar', index, event);
        });
        hotbar.append(slot);
    }
}

function renderBackpack() {
    backpackGrid.replaceChildren();
    for (let index = 0; index < BACKPACK_SIZE; index++) {
        const itemId = backpackItems[index];
        const availableCount = currentGameMode === 'creative' ? Infinity : availableItemCount(itemId);
        const item = availableCount > 0 ? ITEM_DEFINITIONS[itemId] : null;
        const button = document.createElement('button');
        button.type = 'button';
        button.className = `backpack-item${item ? '' : ' empty'}`;
        button.title = item ? `${item.label}（点击拿起；Shift + 点击移入物品栏）` : '空背包格';
        button.setAttribute('aria-label', item?.label || '空背包格');
        button.append(createItemIcon(itemId));
        if (item && (currentGameMode === 'creative' || availableCount > 1)) {
            const count = document.createElement('span');
            count.className = 'item-count';
            count.textContent = currentGameMode === 'creative' ? '∞' : String(availableCount);
            button.append(count);
        }
        button.addEventListener('click', (event) => {
            handleInventorySlotClick('backpack', index, event);
        });
        backpackGrid.append(button);
    }
}

function renderCrafting() {
    craftingGrid.replaceChildren();
    craftingSlots.forEach((craftingSlot, index) => {
        const button = document.createElement('button');
        button.type = 'button';
        button.className = `crafting-slot${craftingSlot ? '' : ' empty'}`;
        button.title = craftingSlot ? '点击取回 1 个；Shift + 点击全部取回' : '空合成格';
        button.append(createItemIcon(craftingSlot?.itemId));
        if (craftingSlot?.count > 1) {
            const count = document.createElement('span');
            count.className = 'item-count';
            count.textContent = String(craftingSlot.count);
            button.append(count);
        }
        button.addEventListener('click', (event) => {
            if (carriedItem) {
                const itemId = carriedItem.itemId;
                if (returnCarriedItem()) addToCrafting(itemId);
            } else {
                removeFromCrafting(index, event.shiftKey);
            }
        });
        craftingGrid.append(button);
    });

    const matches = matchingCraftingRecipes();
    if (!matches.some((recipe) => recipe.id === selectedCraftingRecipeId)) {
        selectedCraftingRecipeId = matches[0]?.id || '';
    }
    craftingResults.replaceChildren();
    if (!matches.length) {
        const hint = document.createElement('p');
        hint.className = 'crafting-empty';
        hint.textContent = '点击左侧物品添加材料';
        craftingResults.append(hint);
    } else {
        for (const recipe of matches) {
            const button = document.createElement('button');
            button.type = 'button';
            button.className = `crafting-result${recipe.id === selectedCraftingRecipeId ? ' selected' : ''}`;
            button.append(createItemIcon(recipe.output.itemId));
            const label = document.createElement('span');
            label.textContent = recipe.label;
            button.append(label);
            button.addEventListener('click', () => {
                selectedCraftingRecipeId = recipe.id;
                renderCrafting();
            });
            craftingResults.append(button);
        }
    }
    craftButton.disabled = !matches.length || currentGameMode !== 'survival';
}

function renderInventory() {
    renderHotbar();
    renderBackpack();
    renderCrafting();
}

function inputLabel(code) {
    const labels = {
        ShiftLeft: '左 Shift', ShiftRight: '右 Shift', Slash: '/', Space: '空格',
        Mouse0: '鼠标左键', Mouse1: '鼠标中键', Mouse2: '鼠标右键',
        ArrowUp: '↑', ArrowDown: '↓', ArrowLeft: '←', ArrowRight: '→'
    };
    if (labels[code]) return labels[code];
    if (/^Key[A-Z]$/.test(code)) return code.slice(3);
    if (/^Digit\d$/.test(code)) return code.slice(5);
    if (/^Numpad\d$/.test(code)) return `小键盘 ${code.slice(6)}`;
    return code.replace(/([a-z])([A-Z])/g, '$1 $2');
}

function renderSettings() {
    for (const button of settingBindingButtons) {
        const binding = button.dataset.binding;
        const settingValue = binding === 'settingsKey' ? gameSettings.settingsKeys : gameSettings[binding];
        const codes = Array.isArray(settingValue) ? settingValue : [settingValue];
        button.textContent = bindingCaptureName === binding ? '请按键…' : codes.map(inputLabel).join(' / ');
        button.classList.toggle('listening', bindingCaptureName === binding);
    }
    mouseSensitivityInput.value = String(gameSettings.mouseSensitivity);
    mouseSensitivityValue.value = `${gameSettings.mouseSensitivity}%`;
    fovInput.value = String(gameSettings.fov);
    fovValue.value = `${gameSettings.fov}°`;
    if (camera.fov !== gameSettings.fov) {
        camera.fov = gameSettings.fov;
        camera.updateProjectionMatrix();
    }
    horizontalDistanceInput.value = String(gameSettings.horizontalDistance);
    horizontalDistanceValue.value = `${gameSettings.horizontalDistance} 区块`;
    verticalDistanceInput.value = String(gameSettings.verticalDistance);
    verticalDistanceValue.value = `${gameSettings.verticalDistance} 区块`;
    transparentBlocksInput.checked = gameSettings.transparentBlocks;
    const craftHint = craftButton.querySelector('kbd');
    if (craftHint) {
        const craftCodes = Array.isArray(gameSettings.craftKey) ? gameSettings.craftKey : [gameSettings.craftKey];
        craftHint.textContent = craftCodes.map(inputLabel).join(' / ');
    }
}

function openSettings() {
    if (!worldActive || isDead || settingsOpen) return;
    if (inventoryOpen) {
        closeInventory();
        if (inventoryOpen) return;
    }
    if (commandOpen) closeChat();
    settingsOpen = true;
    bindingCaptureName = '';
    keys.clear();
    player.sprinting = false;
    player.sprintArmed = false;
    player.sneaking = false;
    stopMining();
    if (document.pointerLockElement === canvas) document.exitPointerLock();
    settingsStatus.textContent = '';
    settingsScreen.hidden = false;
    renderSettings();
}

function closeSettings() {
    if (!settingsOpen) return;
    settingsOpen = false;
    bindingCaptureName = '';
    settingsScreen.hidden = true;
    renderSettings();
}

function applyBinding(code) {
    if (!bindingCaptureName || !code) return false;
    if (bindingCaptureName === 'settingsKey') gameSettings.settingsKeys = [code];
    else gameSettings[bindingCaptureName] = code;
    settingsStatus.textContent = `已设为 ${inputLabel(code)}`;
    bindingCaptureName = '';
    saveGameSettings();
    renderSettings();
    return true;
}

function applyTransparencySetting() {
    for (const [blockType, materials] of Object.entries(blockMaterials)) {
        const alphaTest = BLOCK_DEFINITIONS[blockType].alphaTest || 0;
        for (const material of new Set(materials)) {
            material.alphaTest = gameSettings.transparentBlocks ? alphaTest : 0;
            material.needsUpdate = true;
        }
    }
    for (const key of [...renderedChunkKeys]) disposeRenderedChunk(key);
    chunkStreamSignature = '';
    if (worldActive) refreshChunkStreaming(true);
}

function openInventory() {
    if (!worldActive || isDead || inventoryOpen || settingsOpen) return;
    inventoryOpen = true;
    keys.clear();
    player.sprinting = false;
    player.sprintArmed = false;
    player.sneaking = false;
    stopMining();
    if (document.pointerLockElement === canvas) document.exitPointerLock();
    inventoryStatus.textContent = '';
    inventoryScreen.hidden = false;
    game.classList.add('inventory-open');
    renderInventory();
}

function closeInventory() {
    if (!inventoryOpen) return;
    if (!returnCarriedItem()) return;
    clearCraftingSlots();
    inventoryOpen = false;
    inventoryScreen.hidden = true;
    game.classList.remove('inventory-open');
    renderHotbar();
}

function toggleInventory() {
    if (inventoryOpen) closeInventory();
    else openInventory();
}

function placeBlock(hit) {
    const item = activeItem();
    if (!hit || !item || item.kind !== 'block') return;
    if (currentGameMode === 'survival' && (itemCounts.get(activeItemId()) || 0) <= 0) return;
    const x = hit.block.x + hit.normal.x;
    const y = hit.block.y + hit.normal.y;
    const z = hit.block.z + hit.normal.z;
    if (!inWorldXZ(x, z) || y < 0 || y >= MAX_PLACE_HEIGHT) return;
    if (blockAt(x, y, z) !== 'air' || wouldBlockPlayer(x, y, z)) return;
    setEditedBlock(x, y, z, item.blockType);
    rebuildChunksAround(x, y, z);
    consumeActiveBlock();
}

function spawnNpcFromHit(hit) {
    if (!hit || currentGameMode !== 'creative') return false;
    const x = hit.block.x + hit.normal.x + 0.5;
    const z = hit.block.z + hit.normal.z + 0.5;
    let y = hit.block.y + 1;
    const candidate = new THREE.Vector3(x, y, z);
    while (y < MAX_PLACE_HEIGHT - 2 && npcCollidesAt(candidate)) {
        y++;
        candidate.y = y;
    }
    if (npcCollidesAt(candidate) || Math.hypot(x - player.pos.x, z - player.pos.z) < 0.9) return false;
    spawnNpcAt(x, y, z);
    scheduleWorldSave();
    return true;
}

function useActiveItem(hit) {
    const item = activeItem();
    if (!item) return false;
    if (item.kind === 'food') return consumeActiveFood();
    if (item.kind === 'spawner') return spawnNpcFromHit(hit);
    if (item.kind === 'block') {
        placeBlock(hit);
        return true;
    }
    return false;
}

const dropGeometry = new THREE.BoxGeometry(0.28, 0.28, 0.28);
const itemDropGeometry = new THREE.PlaneGeometry(0.42, 0.42);
const itemDropMaterials = new Map();

function dropBaseYAt(x, y, z) {
    let supportY = y - 1;
    while (supportY >= 0 && blockAt(x, supportY, z) === 'air') supportY--;
    return supportY + 1.2;
}

function spawnBlockDrop(blockType, x, y, z) {
    if (!ITEM_DEFINITIONS[blockType]) return;
    const materials = blockMaterials[blockType];
    const mesh = new THREE.Mesh(dropGeometry, [materials[0], materials[1], materials[2], materials[3], materials[4], materials[4]]);
    const baseY = dropBaseYAt(x, y, z);
    mesh.position.set(x + 0.5, baseY, z + 0.5);
    mesh.rotation.set(0.16, Math.random() * Math.PI * 2, -0.1);
    dropGroup.add(mesh);
    droppedItems.push({ mesh, itemId: blockType, baseY, phase: Math.random() * Math.PI * 2 });
}

function itemDropMaterial(itemId) {
    if (!itemDropMaterials.has(itemId)) {
        itemDropMaterials.set(itemId, new THREE.MeshBasicMaterial({
            map: loadTexture(ITEM_DEFINITIONS[itemId].icon),
            transparent: true,
            alphaTest: 0.1,
            depthWrite: false,
            side: THREE.DoubleSide,
            fog: false
        }));
    }
    return itemDropMaterials.get(itemId);
}

function spawnItemDrop(itemId, x, y, z) {
    if (!ITEM_DEFINITIONS[itemId]) return;
    const mesh = new THREE.Group();
    const material = itemDropMaterial(itemId);
    for (const rotationY of [0, Math.PI / 2]) {
        const plane = new THREE.Mesh(itemDropGeometry, material);
        plane.rotation.y = rotationY;
        mesh.add(plane);
    }
    const baseY = dropBaseYAt(x, y, z);
    mesh.position.set(x + 0.5, baseY, z + 0.5);
    mesh.rotation.y = Math.random() * Math.PI * 2;
    dropGroup.add(mesh);
    droppedItems.push({ mesh, itemId, baseY, phase: Math.random() * Math.PI * 2 });
}

function clearDroppedItems() {
    for (const drop of droppedItems) dropGroup.remove(drop.mesh);
    droppedItems.length = 0;
}

function updateDroppedItems(delta, now) {
    if (currentGameMode !== 'survival') return;
    for (let index = droppedItems.length - 1; index >= 0; index--) {
        const drop = droppedItems[index];
        drop.mesh.rotation.y += delta * 1.4;
        drop.mesh.position.y = drop.baseY + Math.sin(now * 0.002 + drop.phase) * 0.035;
        const dx = drop.mesh.position.x - player.pos.x;
        const dy = drop.mesh.position.y - (player.pos.y + 0.65);
        const dz = drop.mesh.position.z - player.pos.z;
        if (dx * dx + dy * dy + dz * dz > DROP_PICKUP_RADIUS * DROP_PICKUP_RADIUS) continue;
        if (addItemToInventory(drop.itemId, 1)) {
            dropGroup.remove(drop.mesh);
            droppedItems.splice(index, 1);
        }
    }
}

function removeBlock(hit, createDrop = currentGameMode === 'survival') {
    if (!hit) return;
    const blockType = blockAt(hit.block.x, hit.block.y, hit.block.z);
    if (blockType === 'air') return;
    const heldItem = activeItem();
    const usedAxe = heldItem && heldItem.kind === 'tool' && heldItem.toolType === 'axe';
    setEditedBlock(hit.block.x, hit.block.y, hit.block.z, 'air');
    rebuildChunksAround(hit.block.x, hit.block.y, hit.block.z);
    if (createDrop && (blockType !== 'stone' || hasStoneDropTool())) {
        spawnBlockDrop(blockType, hit.block.x, hit.block.y, hit.block.z);
    }
    if (createDrop && blockType === 'pine_leaves' && usedAxe && Math.random() < 1 / 3) {
        spawnItemDrop('apple', hit.block.x, hit.block.y, hit.block.z);
    }
}

function miningMultiplier(blockType) {
    const item = activeItem();
    if (!item || item.kind !== 'tool') return 1;
    const isWood = blockType === 'pine_wood' || blockType === 'pine_planks' || blockType === 'pine_leaves';
    const isSoil = blockType === 'dirt' || blockType === 'grass';
    if (item.toolType === 'axe' && isWood) return item.tier === 'stone' ? 0.7 : 0.8;
    if (item.toolType === 'pickaxe' && blockType === 'stone') return item.tier === 'stone' ? 0.7 : 0.85;
    if (item.toolType === 'pickaxe' && isSoil) return item.tier === 'stone' ? 0.7 : 0.8;
    return 1;
}

function hasStoneDropTool() {
    const item = activeItem();
    return item && item.kind === 'tool' && item.toolType === 'pickaxe';
}

function stopMining() {
    miningHeld = false;
    resetMiningTarget();
}

function resetMiningTarget() {
    miningTargetKey = '';
    miningStartedAt = 0;
    miningDurationMs = 0;
    breakProgress.hidden = true;
    breakFill.style.width = '0%';
    crackPlane.visible = false;
}

function updateCrackOverlay(hit, progress) {
    const stage = Math.min(9, Math.floor(progress * 10));
    crackMaterial.map = crackTextures[stage];
    faceNormal.copy(hit.normal);
    faceBlockCenter.set(hit.block.x + 0.5, hit.block.y + 0.5, hit.block.z + 0.5);
    crackPlane.position.copy(faceBlockCenter).addScaledVector(faceNormal, 0.504);
    crackPlane.quaternion.setFromUnitVectors(faceForward, faceNormal);
    crackPlane.visible = true;
}

function updateMining(now) {
    if (currentGameMode !== 'survival' || !miningHeld || inventoryOpen || commandOpen || settingsOpen || isDead || document.pointerLockElement !== canvas) {
        if (miningHeld) resetMiningTarget();
        return;
    }
    if (getAimNpc()) {
        resetMiningTarget();
        return;
    }
    const hit = getAimHit();
    if (!hit) {
        resetMiningTarget();
        return;
    }
    const targetKey = keyOf(hit.block.x, hit.block.y, hit.block.z);
    if (targetKey !== miningTargetKey) {
        miningTargetKey = targetKey;
        miningStartedAt = now;
        miningDurationMs = BLOCK_DEFINITIONS[hit.blockType].hardness * miningMultiplier(hit.blockType) * 1000;
    }
    const progress = Math.min(1, (now - miningStartedAt) / Math.max(1, miningDurationMs));
    const definition = BLOCK_DEFINITIONS[hit.blockType];
    const noStoneDrop = hit.blockType === 'stone' && !hasStoneDropTool();
    breakLabel.textContent = `${definition.label}${noStoneDrop ? ' · 空手不会掉落' : ''}`;
    breakFill.style.width = `${Math.round(progress * 100)}%`;
    breakProgress.hidden = false;
    updateCrackOverlay(hit, progress);
    if (progress >= 1) {
        removeBlock(hit);
        resetMiningTarget();
    }
}

function resize() {
    const width = canvas.clientWidth || window.innerWidth;
    const height = canvas.clientHeight || window.innerHeight;
    renderer.setSize(width, height, false);
    camera.aspect = width / Math.max(1, height);
    camera.updateProjectionMatrix();
}

let chatHideTimer = 0;

function addChatMessage(message, isError = false) {
    const line = document.createElement('div');
    line.className = `command-message${isError ? ' error' : ''}`;
    line.textContent = message;
    commandLog.append(line);
    while (commandLog.children.length > 6) commandLog.firstElementChild.remove();
    commandConsole.hidden = false;
    window.clearTimeout(chatHideTimer);
    if (!commandOpen) chatHideTimer = window.setTimeout(() => { commandConsole.hidden = true; }, 5000);
}

function openChat(prefill = '') {
    if (!worldActive || isDead || inventoryOpen || settingsOpen) return;
    commandOpen = true;
    keys.clear();
    stopMining();
    if (document.pointerLockElement === canvas) document.exitPointerLock();
    window.clearTimeout(chatHideTimer);
    commandConsole.hidden = false;
    commandInput.value = prefill;
    requestAnimationFrame(() => {
        commandInput.focus();
        commandInput.setSelectionRange(commandInput.value.length, commandInput.value.length);
    });
}

function closeChat() {
    if (!commandOpen) return;
    commandOpen = false;
    commandInput.blur();
    commandInput.value = '';
    window.clearTimeout(chatHideTimer);
    chatHideTimer = window.setTimeout(() => { commandConsole.hidden = true; }, 5000);
}

function isSelfTarget(target) {
    return !target || target.toLowerCase() === 'myself' || target === PLAYER_NAME;
}

function parseMode(value) {
    const normalized = String(value || '').toLowerCase();
    if (normalized === '1' || normalized === 'creative') return 'creative';
    if (normalized === '2' || normalized === 'survival') return 'survival';
    if (normalized === '0' || normalized === 'default') return activeWorld ? activeWorld.m : 'survival';
    return null;
}

function executeCommand(commandText) {
    const parts = commandText.trim().slice(1).split(/\s+/).filter(Boolean);
    const command = (parts.shift() || '').toLowerCase();
    if (command === 'game-mode') {
        const modeValue = parts.length === 1 ? parts[0] : parts[1];
        const target = parts.length === 1 ? 'myself' : parts[0];
        const mode = parseMode(modeValue);
        if (!isSelfTarget(target)) return addChatMessage(`找不到玩家：${target}`, true);
        if (!mode) return addChatMessage('用法：/game-mode [玩家名] 1|creative|2|survival|0|default', true);
        setGameMode(mode);
        addChatMessage(`${PLAYER_NAME} 的游戏模式已切换为${GAME_MODES[mode].label}。`);
        return;
    }
    if (command === 'set-health') {
        const valueText = parts.length === 1 ? parts[0] : parts[1];
        const target = parts.length === 1 ? 'myself' : parts[0];
        const value = Number(valueText);
        if (!isSelfTarget(target)) return addChatMessage(`找不到玩家：${target}`, true);
        if (!Number.isFinite(value) || value < 0 || value > MAX_HEALTH) {
            return addChatMessage('用法：/set-health [玩家名] 0~10', true);
        }
        addChatMessage(`${PLAYER_NAME} 的生命值已设置为 ${value}。`);
        setHealth(value, '生命值被指令清空');
        return;
    }
    if (command === 'clear') {
        const target = parts[0] || 'myself';
        if (!isSelfTarget(target)) return addChatMessage(`找不到玩家：${target}`, true);
        clearCraftingSlots();
        hotbarItems = Array(HOTBAR_SIZE).fill(null);
        if (currentGameMode === 'survival') {
            backpackItems = Array(BACKPACK_SIZE).fill(null);
            itemCounts.clear();
        } else {
            backpackItems = [...defaultCreativeInventory().b];
            while (backpackItems.length < BACKPACK_SIZE) backpackItems.push(null);
        }
        renderInventory();
        scheduleWorldSave();
        addChatMessage(`${PLAYER_NAME} 的物品栏已清空。`);
        return;
    }
    if (command === 'kill') {
        const target = parts[0] || 'myself';
        if (!isSelfTarget(target)) return addChatMessage(`找不到玩家：${target}`, true);
        const reasons = [
            `游戏觉得 ${PLAYER_NAME} 太碍眼，将 ${PLAYER_NAME} 干死了。`,
            `游戏对 ${PLAYER_NAME} 使出了阿瓦达索命咒。`,
            `${PLAYER_NAME} 离奇死亡。`
        ];
        killPlayer(reasons[Math.floor(Math.random() * reasons.length)]);
        return;
    }
    addChatMessage(`未知指令：/${command || ''}`, true);
}

function submitChatInput() {
    const text = commandInput.value.trim();
    if (!text) {
        closeChat();
        return;
    }
    commandOpen = false;
    commandInput.blur();
    if (text.startsWith('/')) executeCommand(text);
    else addChatMessage(`<${PLAYER_NAME}> ${text}`);
    commandInput.value = '';
    if (!isDead) {
        window.clearTimeout(chatHideTimer);
        chatHideTimer = window.setTimeout(() => { commandConsole.hidden = true; }, 5000);
    }
}

function setupInput() {
    document.addEventListener('pointermove', updateCarriedItemPosition);
    canvas.addEventListener('click', () => {
        if (!worldActive || isDead || inventoryOpen || commandOpen || settingsOpen) return;
        if (document.pointerLockElement !== canvas) canvas.requestPointerLock();
    });
    document.addEventListener('mousemove', (event) => {
        if (!worldActive || isDead || inventoryOpen || commandOpen || settingsOpen || document.pointerLockElement !== canvas) return;
        const mouseScale = 0.0023 * gameSettings.mouseSensitivity / 100;
        player.yaw -= event.movementX * mouseScale;
        player.pitch -= event.movementY * mouseScale;
        player.pitch = Math.max(-MAX_PITCH, Math.min(MAX_PITCH, player.pitch));
    });
    document.addEventListener('keydown', (event) => {
        if (settingsOpen) {
            event.preventDefault();
            if (bindingCaptureName) applyBinding(event.code);
            else if (event.code === 'Escape' || gameSettings.settingsKeys.includes(event.code)) closeSettings();
            return;
        }
        if (commandOpen) {
            if (event.code === 'Escape') {
                event.preventDefault();
                closeChat();
            }
            return;
        }
        if (worldActive && !isDead && !inventoryOpen && event.code === 'KeyT') {
            event.preventDefault();
            openChat('');
            return;
        }
        if (worldActive && !isDead && !inventoryOpen && !event.repeat && event.code === gameSettings.commandKey) {
            event.preventDefault();
            openChat(event.code === 'Slash' ? '/' : '');
            return;
        }
        if (event.code === 'KeyE' || event.code === 'Tab') {
            event.preventDefault();
            if (worldActive && !event.repeat) toggleInventory();
            return;
        }
        if (event.code === 'Escape' && inventoryOpen) {
            event.preventDefault();
            closeInventory();
            return;
        }
        const craftKeys = Array.isArray(gameSettings.craftKey) ? gameSettings.craftKey : [gameSettings.craftKey];
        if (craftKeys.includes(event.code) && inventoryOpen) {
            event.preventDefault();
            if (!event.repeat) craftSelectedRecipe();
            return;
        }
        if (worldActive && !isDead && !inventoryOpen && !event.repeat && gameSettings.settingsKeys.includes(event.code)) {
            event.preventDefault();
            openSettings();
            return;
        }
        if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(event.code)) event.preventDefault();
        if (!worldActive || isDead || inventoryOpen) return;
        keys.add(event.code);
        if (!event.repeat && event.code === gameSettings.placeKey && document.pointerLockElement === canvas) {
            useActiveItem(getAimHit());
        }
        if (event.code === 'Space' && !event.repeat && currentGameMode === 'creative') {
            const now = performance.now();
            if (now - lastSpaceTapAt <= DOUBLE_SPACE_WINDOW_MS) {
                player.flying = !player.flying;
                player.velocity.y = 0;
                player.onGround = false;
                fallPeakY = player.pos.y;
                lastSpaceTapAt = -Infinity;
            } else {
                lastSpaceTapAt = now;
            }
        }
        if (event.code === 'KeyX' && !event.repeat && !player.sneaking) {
            const cancelSprint = player.sprinting || player.sprintArmed;
            player.sprinting = false;
            player.sprintArmed = !cancelSprint;
        }
        if (event.code === gameSettings.sneakKey && !player.flying) {
            player.sneaking = true;
            player.sprinting = false;
            player.sprintArmed = false;
        }
        if (/^Digit[1-9]$/.test(event.code)) selectSlot(Number(event.code.slice(5)) - 1);
        if (event.code === 'Digit0') selectSlot(9);
        if (/^Numpad[1-9]$/.test(event.code)) selectSlot(Number(event.code.slice(6)) - 1);
        if (event.code === 'Numpad0') selectSlot(9);
        if (event.code === 'Space' && !event.repeat) jumpQueuedUntil = performance.now() + JUMP_BUFFER_MS;
    });
    document.addEventListener('keyup', (event) => {
        keys.delete(event.code);
        if (event.code === 'Space') jumpQueuedUntil = 0;
        if (event.code === gameSettings.sneakKey) {
            player.sneaking = keys.has(gameSettings.sneakKey);
        }
    });
    document.addEventListener('wheel', (event) => {
        if (!worldActive || isDead || inventoryOpen || commandOpen || settingsOpen || document.pointerLockElement !== canvas) return;
        event.preventDefault();
        selectSlot(selectedSlot + (event.deltaY > 0 ? 1 : -1));
    }, { passive: false });
    window.addEventListener('blur', () => {
        keys.clear();
        player.sprinting = false;
        player.sprintArmed = false;
        player.sneaking = false;
        jumpQueuedUntil = 0;
        stopMining();
    });
    canvas.addEventListener('mousedown', (event) => {
        if (!worldActive || isDead || inventoryOpen || commandOpen || settingsOpen || document.pointerLockElement !== canvas) return;
        const mouseCode = `Mouse${event.button}`;
        keys.add(mouseCode);
        if (mouseCode === gameSettings.sneakKey && !player.flying) {
            player.sneaking = true;
            player.sprinting = false;
            player.sprintArmed = false;
        }
        if (event.button === 0) {
            const now = performance.now();
            const aimedNpc = getAimNpc();
            if (aimedNpc) {
                stopMining();
                attackNpc(aimedNpc, now);
            } else {
                toolSwingStartedAt = now;
                if (currentGameMode === 'creative') removeBlock(getAimHit(), false);
                else {
                    miningHeld = true;
                    resetMiningTarget();
                }
            }
        }
        if (mouseCode === gameSettings.placeKey) useActiveItem(getAimHit());
    });
    document.addEventListener('mouseup', (event) => {
        const mouseCode = `Mouse${event.button}`;
        keys.delete(mouseCode);
        if (mouseCode === gameSettings.sneakKey) player.sneaking = false;
        if (event.button === 0) stopMining();
    });
    document.addEventListener('pointerlockchange', () => {
        if (document.pointerLockElement !== canvas) stopMining();
    });
    canvas.addEventListener('contextmenu', (event) => event.preventDefault());
    inventoryCloseButton.addEventListener('click', closeInventory);
    craftButton.addEventListener('click', craftSelectedRecipe);
    settingsCloseButton.addEventListener('click', closeSettings);
    for (const button of settingBindingButtons) {
        button.addEventListener('click', () => {
            bindingCaptureName = button.dataset.binding;
            settingsStatus.textContent = '请按下新的键或鼠标键。';
            renderSettings();
        });
    }
    document.addEventListener('mousedown', (event) => {
        if (!settingsOpen || !bindingCaptureName || event.target.closest('[data-binding]')) return;
        event.preventDefault();
        event.stopPropagation();
        applyBinding(`Mouse${event.button}`);
    }, true);
    mouseSensitivityInput.addEventListener('input', () => {
        gameSettings.mouseSensitivity = clampInteger(mouseSensitivityInput.value, 10, 200, 100);
        mouseSensitivityValue.value = `${gameSettings.mouseSensitivity}%`;
    });
    mouseSensitivityInput.addEventListener('change', saveGameSettings);
    fovInput.addEventListener('input', () => {
        gameSettings.fov = clampInteger(fovInput.value, 50, 90, 74);
        fovValue.value = `${gameSettings.fov}°`;
        camera.fov = gameSettings.fov;
        camera.updateProjectionMatrix();
    });
    fovInput.addEventListener('change', saveGameSettings);
    horizontalDistanceInput.addEventListener('input', () => {
        gameSettings.horizontalDistance = clampInteger(horizontalDistanceInput.value, 1, 8, 2);
        horizontalDistanceValue.value = `${gameSettings.horizontalDistance} 区块`;
    });
    horizontalDistanceInput.addEventListener('change', () => {
        saveGameSettings();
        chunkStreamSignature = '';
        refreshChunkStreaming(true);
    });
    verticalDistanceInput.addEventListener('input', () => {
        gameSettings.verticalDistance = clampInteger(verticalDistanceInput.value, 1, 6, 2);
        verticalDistanceValue.value = `${gameSettings.verticalDistance} 区块`;
    });
    verticalDistanceInput.addEventListener('change', () => {
        saveGameSettings();
        chunkStreamSignature = '';
        refreshChunkStreaming(true);
    });
    transparentBlocksInput.addEventListener('change', () => {
        gameSettings.transparentBlocks = transparentBlocksInput.checked;
        saveGameSettings();
        applyTransparencySetting();
    });
    commandForm.addEventListener('submit', (event) => {
        event.preventDefault();
        submitChatInput();
    });
}

function setupWorldMenus() {
    worldsButton?.addEventListener('click', showWorldsMenu);
    worldsBackButton?.addEventListener('click', showMainMenu);
    createWorldForm?.addEventListener('submit', (event) => {
        event.preventDefault();
        createWorldFromForm();
    });
    saveExitButton?.addEventListener('click', saveAndExitWorld);
    window.addEventListener('beforeunload', () => {
        if (worldActive) saveActiveWorld();
    });
}

function animate() {
    requestAnimationFrame(animate);
    const delta = Math.min(clock.getDelta(), 0.05);
    const now = performance.now();
    if (!worldActive) {
        faceHighlight.visible = false;
    } else if (isDead) {
        updateDeathState(now);
    } else {
        updatePlayer(delta);
        refreshChunkStreaming();
        processNextChunk();
        updateVoidDamage();
        if (!isDead) updateNpcs(delta, now);
        if (!isDead) updateHealthRegeneration(now);
        if (!isDead) updateDroppedItems(delta, now);
        if (!isDead && !inventoryOpen && !commandOpen && !settingsOpen) {
            updateFaceHighlight();
            updateMining(now);
        } else {
            faceHighlight.visible = false;
            if (commandOpen || settingsOpen) resetMiningTarget();
        }
    }
    updateHeldItemAnimation(now);
    updateAttackCooldown(now);
    renderer.render(scene, camera);
}

renderInventory();
renderSettings();
resize();
setupInput();
setupWorldMenus();
const requestedWorldId = new URLSearchParams(location.search).get('world');
if (requestedWorldId) {
    const requestedWorld = readWorldCollection().find((world) => world.i === requestedWorldId);
    if (requestedWorld) loadWorld(requestedWorld);
    else location.replace('worlds.html');
} else {
    location.replace('worlds.html');
}
window.addEventListener('resize', resize);
animate();
