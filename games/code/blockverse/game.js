// Gameplay, input, inventory, combat and commands.
// Classic scripts share one page scope; load render.js, world.js, then game.js.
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
    transparentBlocks: true,
    touchControls: false
});
const CONCRETE_COLORS = [
    ['red', '红', '#c94b45'], ['orange', '橙', '#d9823b'], ['yellow', '黄', '#d1b526'],
    ['green', '绿', '#35b738'], ['cyan', '青', '#58aaa3'], ['blue', '蓝', '#243aa8'],
    ['purple', '紫', '#9162aa'], ['black', '黑', '#343434'], ['white', '白', '#deded8'],
    ['gray', '灰', '#858585'], ['pink', '粉', '#d990a6'], ['brown', '浅棕', '#b18a64']
];
const BLOCK_TYPE_IDS = ['air', 'grass', 'dirt', 'stone', 'bedrock', 'pine_wood', 'pine_planks', 'pine_leaves'];
const PLAYER_HEIGHT = 1.75;
const PLAYER_RADIUS = 0.32;
const STEP_HEIGHT = 1;
const EYE_HEIGHT = 1.55;
const SNEAK_EYE_HEIGHT = 1.25;
const WALK_SPEED = 3;
const SPRINT_SPEED_MULTIPLIER = 2;
const SNEAK_SPEED_MULTIPLIER = 0.3;
const JUMP_SPEED = 8;
const JUMP_BUFFER_MS = 180;
const GRAVITY = 22.5;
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
const TOUCH_HOLD_MS = 320;
const TOUCH_DRAG_PX = 10;
const FLY_SPEED = 10;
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
const PLAYER_NAME = 'LittleFishIsHere';
const SPAWN_X = 0.5;
const SPAWN_Z = 0.5;
const HOTBAR_SIZE = 10;
const BACKPACK_SIZE = 80;
const CRAFTING_SLOT_COUNT = 6;
const INVENTORY_VERSION = 3;

const GAME_MODES = {
    creative: { label: '创造模式' },
    survival: { label: '生存模式' }
};

const BLOCK_DEFINITIONS = {
    grass: { label: '草方块', hardness: 0.55, textures: 'grass' },
    dirt: { label: '泥土', hardness: 0.65, textures: 'dirt' },
    stone: { label: '石头', hardness: 1.5, textures: 'stone' },
    bedrock: { label: '基岩', hardness: 10, textures: 'bedrock' },
    pine_wood: { label: '松树原木', hardness: 1, textures: 'pine-wood', faceCount: 6, textureVersion: '?v=bloxd-flat-1' },
    pine_planks: { label: '松树木板', hardness: 0.8, texture: 'texture-packs/default-1/pine-planks.png?v=16px-1' },
    pine_leaves: { label: '松树树叶', hardness: 0.5, texture: 'texture-packs/default-1/pine-leaves.png?v=16px-2', alphaTest: 0.45 }
};

const ITEM_DEFINITIONS = {
    grass: { label: '草方块', kind: 'block', blockType: 'grass', icon: 'texture-packs/default-1/grass3.png' },
    dirt: { label: '泥土', kind: 'block', blockType: 'dirt', icon: 'texture-packs/default-1/dirt1.png' },
    stone: { label: '石头', kind: 'block', blockType: 'stone', icon: 'texture-packs/default-1/stone1.png' },
    bedrock: { label: '基岩', kind: 'block', blockType: 'bedrock', icon: 'texture-packs/default-1/bedrock1.png' },
    pine_wood: { label: '松树原木', kind: 'block', blockType: 'pine_wood', icon: 'texture-packs/default-1/pine-wood5.png?v=bloxd-flat-1' },
    pine_planks: { label: '松树木板', kind: 'block', blockType: 'pine_planks', icon: 'texture-packs/default-1/pine-planks.png?v=16px-1' },
    pine_leaves: { label: '松树树叶', kind: 'block', blockType: 'pine_leaves', icon: 'texture-packs/default-1/pine-leaves.png?v=16px-2' },
    wooden_axe: { label: '木斧', kind: 'tool', toolType: 'axe', tier: 'wood', icon: 'texture-packs/default-1/wooden-axe.png?v=reference-1' },
    wooden_pickaxe: { label: '木镐', kind: 'tool', toolType: 'pickaxe', tier: 'wood', icon: 'texture-packs/default-1/wooden-pickaxe.png?v=reference-4' },
    stone_axe: { label: '石斧', kind: 'tool', toolType: 'axe', tier: 'stone', icon: 'texture-packs/default-1/stone-axe.png?v=reference-1' },
    stone_pickaxe: { label: '石镐', kind: 'tool', toolType: 'pickaxe', tier: 'stone', icon: 'texture-packs/default-1/stone-pickaxe.png?v=reference-4' },
    shears: { label: '羊毛剪', kind: 'tool', toolType: 'shears', icon: 'texture-packs/default-1/shears.png' },
    npc_spawner: { label: 'NPC 生成器', kind: 'spawner', icon: 'texture-packs/default-1/npc-spawner.svg?v=1' },
    name_tag: { label: '命名牌', kind: 'name_tag', icon: 'texture-packs/default-1/name-tag.png' },
    bread: { label: '面包', kind: 'food', hunger: BREAD_HUNGER, icon: 'texture-packs/default-1/bread.png?v=2' },
    apple: { label: '苹果', kind: 'food', hunger: 3, icon: 'texture-packs/default-1/apple.png?v=1' },
    stick: { label: '木棍', kind: 'material', icon: 'texture-packs/default-1/stick.png?v=1' }
};

const ATTACK_STATS = {
    wooden_axe: { damage: 5, knockback: 1 },
    wooden_pickaxe: { damage: 2, knockback: 0.5 },
    stone_axe: { damage: 6, knockback: 1.25 },
    stone_pickaxe: { damage: 3, knockback: 0.75 },
    stick: { damage: 1, knockback: 4 }
};


const BED_DIRECTIONS = [[1, 0], [-1, 0], [0, 1], [0, -1]];
const BED_TYPES = new Map();
function bedType(colorId, direction, part) {
    return `${colorId}_bed_${direction}_${part}`;
}
function bedInfo(blockType) {
    return BED_TYPES.get(blockType) || null;
}

const GLASS_OPACITY = {
    yellow: { edge: 0.75, pane: 0.14 },
    green: { edge: 0.78, pane: 0.4 },
    blue: { edge: 0.82, pane: 0.42 }
};

for (const [colorId, colorName, colorValue] of CONCRETE_COLORS) {
    for (const [kind, label] of [['concrete', '混凝土'], ['glass', '玻璃']]) {
        const blockType = `${colorId}_${kind}`;
        const texture = makeColorTexture(colorValue, kind, GLASS_OPACITY[colorId]);
        BLOCK_TYPE_IDS.push(blockType);
        BLOCK_DEFINITIONS[blockType] = {
            label: `${colorName}${label}`, hardness: kind === 'glass' ? 0.3 : 1,
            texture, alphaTest: kind === 'glass' ? 0.01 : 0, transparent: kind === 'glass'
        };
        ITEM_DEFINITIONS[blockType] = {
            label: `${colorName}${label}`, kind: 'block', blockType, icon: texture
        };
    }
}
const clearGlassTexture = makeColorTexture('#a8c0c8', 'glass', { edge: 0.6, pane: 0.035 });
BLOCK_TYPE_IDS.push('clear_glass');
BLOCK_DEFINITIONS.clear_glass = { label: '无色玻璃', hardness: 0.3, texture: clearGlassTexture, alphaTest: 0.01, transparent: true };
ITEM_DEFINITIONS.clear_glass = { label: '无色玻璃', kind: 'block', blockType: 'clear_glass', icon: clearGlassTexture };
const repeatingCommandBlockTexture = makeCommandBlockTexture(['#15553c', '#35b77d', '#103d2b', '#a2ebc1', '#287a59', '#e4ffdc']);
const onceCommandBlockTexture = makeCommandBlockTexture(['#194b83', '#3c8bd2', '#102e59', '#a1d3f8', '#285eaa', '#e1f1ff']);
BLOCK_DEFINITIONS.command_block = { label: 'Command Block（每刻刷新）', hardness: 1, texture: repeatingCommandBlockTexture };
BLOCK_DEFINITIONS.command_block_once = { label: 'Command Block（运行 1 次）', hardness: 1, texture: onceCommandBlockTexture };
ITEM_DEFINITIONS.command_block = { label: 'Command Block', kind: 'block', blockType: 'command_block', icon: repeatingCommandBlockTexture };
const isCommandBlock = (blockType) => blockType === 'command_block' || blockType === 'command_block_once';
const LADDER_FACE_TYPES = ['ladder_east', 'ladder_west', 'ladder_south', 'ladder_north'];
const LADDER_TYPES = [...LADDER_FACE_TYPES];
const LADDER_MASK_BY_TYPE = Object.fromEntries(LADDER_FACE_TYPES.map((type, index) => [type, 1 << index]));
const LADDER_TYPE_BY_MASK = Object.fromEntries(LADDER_FACE_TYPES.map((type, index) => [1 << index, type]));
for (let mask = 1; mask < 16; mask++) {
    if (LADDER_TYPE_BY_MASK[mask]) continue;
    const type = `ladder_faces_${mask}`;
    LADDER_TYPES.push(type);
    LADDER_MASK_BY_TYPE[type] = mask;
    LADDER_TYPE_BY_MASK[mask] = type;
}
for (const blockType of LADDER_TYPES) {
    BLOCK_TYPE_IDS.push(blockType);
    BLOCK_DEFINITIONS[blockType] = { label: '梯子', hardness: 0.5, texture: 'texture-packs/default-1/ladder.png', alphaTest: 0.5 };
}
const LEGACY_BLOCK_TYPE_IDS = [...BLOCK_TYPE_IDS];
BLOCK_TYPE_IDS.push('command_block');
BLOCK_TYPE_IDS.push('command_block_once');
ITEM_DEFINITIONS.ladder = { label: '梯子', kind: 'ladder', icon: 'texture-packs/default-1/ladder.png' };

function ladderFaces(blockType) {
    const mask = LADDER_MASK_BY_TYPE[blockType] || 0;
    return LADDER_FACE_TYPES.filter((_, index) => mask & (1 << index));
}
ITEM_DEFINITIONS.protection_wand = { label: '方块保护棒', kind: 'protection', icon: 'texture-packs/default-1/protection-wand.png?v=purple-stick-1' };

for (const [colorId, colorName, colorValue] of CONCRETE_COLORS) {
    const woolId = `${colorId}_wool`;
    const woolTexture = FABRIC_ATLAS;
    BLOCK_TYPE_IDS.push(woolId);
    BLOCK_DEFINITIONS[woolId] = { label: `${colorName}羊毛`, hardness: 1.25, texture: woolTexture, tint: colorValue, atlasTiles: [5] };
    ITEM_DEFINITIONS[woolId] = { label: `${colorName}羊毛`, kind: 'block', blockType: woolId, icon: woolTexture, tint: colorValue, atlasTile: 5 };
    const bedId = `${colorId}_bed`;
    ITEM_DEFINITIONS[bedId] = {
        label: `${colorName}床`, kind: 'bed', colorId,
        icon: FABRIC_ATLAS, tint: colorValue, atlasTile: 4
    };
    for (let direction = 0; direction < BED_DIRECTIONS.length; direction++) {
        for (const part of ['head', 'foot']) {
            const type = bedType(colorId, direction, part);
            BED_TYPES.set(type, { colorId, direction, part });
            BLOCK_TYPE_IDS.push(type);
            BLOCK_DEFINITIONS[type] = {
                label: `${colorName}床`, hardness: 0.5,
                texture: FABRIC_ATLAS, tint: colorValue,
                atlasTiles: [2, 2, part === 'head' ? 0 : 1, 3, 2, 2]
            };
        }
    }
}

// Append IDs only: existing v2 saves encode the original indices.
for (const [id, label, hardness, extra] of [
    ['sand', '沙子', 0.25, {}],
    ['stone_bricks', '石砖', 1.25, {}],
    ['sandstone', '砂岩', 1, {}],
    ['red_bricks', '红砖', 1.25, {}],
    ['maple_wood', '枫树原木', 1, { textures: 'maple-wood', faceCount: 6 }],
    ['maple_leaves', '枫树树叶', 0.5, { alphaTest: 0.45 }],
    ['maple_planks', '枫树木板', 0.8, {}]
]) {
    const texture = `texture-packs/default-1/${id.replaceAll('_', '-')}.png`;
    BLOCK_TYPE_IDS.push(id);
    BLOCK_DEFINITIONS[id] = { label, hardness, ...(extra.textures ? extra : { texture, ...extra }) };
    ITEM_DEFINITIONS[id] = { label, kind: 'block', blockType: id,
        icon: extra.textures ? 'texture-packs/default-1/maple-wood5.png' : texture };
}

const CRAFTING_RECIPES = [
    { id: 'stone_bricks', label: '石砖 ×4', ingredients: { stone: 4 }, output: { itemId: 'stone_bricks', count: 4 } },
    { id: 'maple_planks', label: '枫树木板 ×4', ingredients: { maple_wood: 1 }, output: { itemId: 'maple_planks', count: 4 } },
    { id: 'maple_stick', label: '木棍 ×2', ingredients: { maple_planks: 2 }, output: { itemId: 'stick', count: 2 } },
    { id: 'ladder', label: '梯子 ×3', ingredients: { stick: 7 }, output: { itemId: 'ladder', count: 3 } },
    { id: 'pine_planks', label: '松树木板 ×4', ingredients: { pine_wood: 1 }, output: { itemId: 'pine_planks', count: 4 } },
    { id: 'stick', label: '木棍 ×2', ingredients: { pine_planks: 2 }, output: { itemId: 'stick', count: 2 } },
    { id: 'wooden_axe', label: '木斧', ingredients: { pine_planks: 4, stick: 2 }, output: { itemId: 'wooden_axe', count: 1 } },
    { id: 'wooden_pickaxe', label: '木镐', ingredients: { pine_planks: 4, stick: 2 }, output: { itemId: 'wooden_pickaxe', count: 1 } },
    { id: 'stone_axe', label: '石斧', ingredients: { stone: 3, stick: 2 }, output: { itemId: 'stone_axe', count: 1 } },
    { id: 'stone_pickaxe', label: '石镐', ingredients: { stone: 3, stick: 2 }, output: { itemId: 'stone_pickaxe', count: 1 } }
];
CRAFTING_RECIPES.push({ id: 'shears', label: '羊毛剪', ingredients: { stone: 2, stick: 1 }, output: { itemId: 'shears', count: 1 } });
for (let first = 0; first < CONCRETE_COLORS.length; first++) {
    for (let second = first; second < CONCRETE_COLORS.length; second++) {
        const [firstId] = CONCRETE_COLORS[first];
        const [secondId] = CONCRETE_COLORS[second];
        const colorId = firstId === secondId ? firstId : 'white';
        CRAFTING_RECIPES.push({
            id: `bed_${firstId}_${secondId}`,
            label: ITEM_DEFINITIONS[`${colorId}_bed`].label,
            ingredients: { pine_planks: 4, [`${firstId}_wool`]: first === second ? 2 : 1,
                ...(first === second ? {} : { [`${secondId}_wool`]: 1 }) },
            output: { itemId: `${colorId}_bed`, count: 1 }
        });
    }
}

// Maple planks can substitute for pine in tools, sticks and beds.
for (const recipe of [...CRAFTING_RECIPES]) {
    if (!recipe.ingredients.pine_planks) continue;
    if (recipe.id === 'stick') continue; // Explicit maple-stick recipe above.
    const { pine_planks, ...rest } = recipe.ingredients;
    CRAFTING_RECIPES.push({ ...recipe, id: `${recipe.id}_maple`, ingredients: { ...rest, maple_planks: pine_planks } });
}

const game = document.getElementById('game');
const canvas = document.getElementById('world');
const npcNameplateLayer = document.getElementById('npc-nameplates');
const coordsLabel = document.getElementById('coords');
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
const commandBlockEditor = document.getElementById('command-block-editor');
const commandBlockSource = document.getElementById('command-block-source');
const commandBlockTrigger = document.getElementById('command-block-trigger');
const commandBlockImport = document.getElementById('command-block-import');
const commandBlockImportButton = document.getElementById('command-block-import-button');
const commandBlockSaveButton = document.getElementById('command-block-save');
const commandBlockCloseButton = document.getElementById('command-block-close');
const commandBlockStatus = document.getElementById('command-block-status');
const nameTagEditor = document.getElementById('name-tag-editor');
const nameTagForm = document.getElementById('name-tag-form');
const nameTagInput = document.getElementById('name-tag-input');
const nameTagStatus = document.getElementById('name-tag-status');
const nameTagCancel = document.getElementById('name-tag-cancel');
const touchSettingsButton = document.getElementById('touch-settings');
const touchJoystick = document.getElementById('touch-joystick');
const touchJoystickKnob = document.getElementById('touch-joystick-knob');
const touchSprintButton = document.getElementById('touch-sprint');
const touchSneakButton = document.getElementById('touch-sneak');
const touchJumpButton = document.getElementById('touch-jump');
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
const touchControlsInput = document.getElementById('touch-controls-setting');
const settingBindingButtons = [...document.querySelectorAll('[data-binding]')];

const keys = new Set();
const touchMove = { x: 0, y: 0 };
let touchEnabled = false;
let touchSneakEnabled = false;
let touchSprintEnabled = false;
let touchJoystickPointerId = null;
let touchLookPointerId = null;
let touchLookStart = null;
let touchHoldTimer = 0;
let touchMiningPointerId = null;
let lastTouchAt = -Infinity;
const commandBlockScripts = new Map();
const commandBlockAsts = new Map();
const commandBlockErrors = new Map();
const commandBlocksRunOnce = new Set();
const commandBlockDirty = new Set();
let commandBlockEditorOpen = false;
let commandBlockEditorKey = null;
let nameTagOpen = false;
let nameTagTarget = null;
let commandRuntime = null;
// One entry per block. Zero protects a solid block; ladder entries use face bits.
const protectedBlocks = new Map();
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

const itemTooltipElement = document.createElement('div');
itemTooltipElement.className = 'item-tooltip';
itemTooltipElement.hidden = true;
itemTooltipElement.setAttribute('aria-hidden', 'true');
document.body.append(itemTooltipElement);
let tooltipItemId = '';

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
    knockback: new THREE.Vector3(),
    ladderDetached: false
};


const isPhoneDevice = navigator.userAgentData?.mobile === true
    || /iPhone|iPod|Windows Phone|Android.*Mobile/i.test(navigator.userAgent || '');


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


function ladderFaceFromNormal(blockType, normal) {
    return ladderFaces(blockType).find((type) => {
        const [x, y, z] = LADDER_FACE_BY_TYPE[type].normal;
        return x === normal.x && y === normal.y && z === normal.z;
    });
}

function isProtected(x, y, z, faceType) {
    const mask = protectedBlocks.get(keyOf(x, y, z));
    if (mask === undefined) return false;
    return mask === 0 || !faceType || Boolean(mask & LADDER_MASK_BY_TYPE[faceType]);
}

function normalizeLadderProtection(x, y, z, blockType) {
    const key = keyOf(x, y, z);
    if (!LADDER_TYPES.includes(blockType) || protectedBlocks.get(key) !== 0) return;
    protectedBlocks.set(key, LADDER_MASK_BY_TYPE[blockType]);
}

function pruneProtection(x, y, z, blockType) {
    const key = keyOf(x, y, z);
    const mask = protectedBlocks.get(key);
    if (mask === undefined) return;
    if (blockType === 'air' || (mask > 0 && !LADDER_TYPES.includes(blockType))) {
        protectedBlocks.delete(key);
    } else if (mask > 0) {
        const remaining = mask & LADDER_MASK_BY_TYPE[blockType];
        if (remaining) protectedBlocks.set(key, remaining);
        else protectedBlocks.delete(key);
    }
    protectionFrameRevision++;
}


function isSolidAt(x, y, z) {
    const blockType = blockAt(x, y, z);
    return blockType !== 'air' && !LADDER_TYPES.includes(blockType);
}

function ladderBounds(x, y, z, blockType) {
    const bounds = { minX: x, maxX: x + 1, minY: y, maxY: y + 1, minZ: z, maxZ: z + 1 };
    if (blockType === 'ladder_east') bounds.maxX = x + 0.2;
    if (blockType === 'ladder_west') bounds.minX = x + 0.8;
    if (blockType === 'ladder_south') bounds.maxZ = z + 0.2;
    if (blockType === 'ladder_north') bounds.minZ = z + 0.8;
    return bounds;
}


function normalizeNpcName(value) {
    return typeof value === 'string'
        ? Array.from(value.trim().replace(/\s+/g, ' ')).slice(0, 20).join('')
        : '';
}

function setNpcName(npc, value) {
    const name = normalizeNpcName(value);
    npc.nameplate?.remove();
    npc.nameplate = null;
    npc.name = name;
    if (!name) return;
    const plate = document.createElement('div');
    plate.className = 'npc-nameplate';
    plate.textContent = name;
    plate.hidden = true;
    npcNameplateLayer.append(plate);
    npc.nameplate = plate;
}


function spawnNpcAt(x, y, z, savedHealth = NPC_MAX_HEALTH, savedName = '') {
    const npc = {
        id: nextNpcId++,
        pos: new THREE.Vector3(x, y, z),
        velocity: new THREE.Vector3(),
        health: Math.max(0.5, Math.min(NPC_MAX_HEALTH, Number(savedHealth) || NPC_MAX_HEALTH)),
        name: '',
        nameplate: null,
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
    setNpcName(npc, savedName);
    npcGroup.add(npc.group);
    npcs.push(npc);
    return npc;
}

function clearNpcs() {
    closeNameTagEditor();
    for (const npc of npcs) {
        if (npc.nameplate) setNpcName(npc, '');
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
        h: Math.round(npc.health * 100) / 100,
        name: npc.name
    }));
}

function loadSavedNpcs(savedNpcs) {
    clearNpcs();
    if (!Array.isArray(savedNpcs)) return;
    for (const saved of savedNpcs.slice(0, 128)) {
        if (![saved?.x, saved?.y, saved?.z, saved?.h].every(Number.isFinite)) continue;
        spawnNpcAt(saved.x, saved.y, saved.z, saved.h, saved.name);
    }
}

function setEditedBlock(x, y, z, blockType, skipBedPair = false) {
    const key = keyOf(x, y, z);
    if (blockType === 'air' && isProtected(x, y, z)) {
        if (currentGameMode !== 'creative') return false;
    }
    const oldBed = skipBedPair ? null : bedInfo(blockAt(x, y, z));
    if (oldBed && blockType !== bedType(oldBed.colorId, oldBed.direction, oldBed.part)) {
        const [dx, dz] = BED_DIRECTIONS[oldBed.direction];
        const pairX = x + (oldBed.part === 'foot' ? dx : -dx);
        const pairZ = z + (oldBed.part === 'foot' ? dz : -dz);
        const pairType = bedType(oldBed.colorId, oldBed.direction, oldBed.part === 'foot' ? 'head' : 'foot');
        if (blockAt(pairX, y, pairZ) === pairType) {
            if (currentGameMode !== 'creative' && isProtected(pairX, y, pairZ)) return false;
            setEditedBlock(pairX, y, pairZ, 'air', true);
            rebuildChunksAround(pairX, y, pairZ);
        }
    }
    pruneProtection(x, y, z, blockType);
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
    if (!isCommandBlock(blockType)) {
        commandBlockScripts.delete(key);
        commandBlockAsts.delete(key);
        commandBlockErrors.delete(key);
        commandBlocksRunOnce.delete(key);
        if (commandBlockEditorKey === key) closeCommandBlockEditor();
    }
    protectionFrameRevision++;
    scheduleWorldSave();
    return true;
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

function ladderAtPlayer(pos) {
    for (let x = Math.floor(pos.x - PLAYER_RADIUS); x <= Math.floor(pos.x + PLAYER_RADIUS); x++) {
        for (let z = Math.floor(pos.z - PLAYER_RADIUS); z <= Math.floor(pos.z + PLAYER_RADIUS); z++) {
            for (let y = Math.floor(pos.y); y <= Math.floor(pos.y + PLAYER_HEIGHT); y++) {
                const blockType = blockAt(x, y, z);
                if (!LADDER_TYPES.includes(blockType)) continue;
                for (const faceType of ladderFaces(blockType)) {
                    const bounds = ladderBounds(x, y, z, faceType);
                    if (pos.x + PLAYER_RADIUS > bounds.minX && pos.x - PLAYER_RADIUS < bounds.maxX
                        && pos.z + PLAYER_RADIUS > bounds.minZ && pos.z - PLAYER_RADIUS < bounds.maxZ
                        && pos.y + PLAYER_HEIGHT > bounds.minY && pos.y < bounds.maxY) return faceType;
                }
            }
        }
    }
    return null;
}

function ladderContactAtPlayer(pos) {
    return ladderAtPlayer(pos) || ladderAtPlayer({ x: pos.x, y: pos.y - 0.06, z: pos.z });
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

function updateCoords() {
    coordsLabel.textContent = `X ${Math.floor(player.pos.x)}  Y ${Math.floor(player.pos.y)}  Z ${Math.floor(player.pos.z)}`;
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

function safeSpawnHeight() {
    for (const cx of [-1, 0]) for (const cz of [-1, 0]) generateTerrainChunk(cx, cz);
    let highestSpawnBlock = -1;
    for (let x = -2; x <= 2; x++) {
        for (let z = -2; z <= 2; z++) {
            for (let y = MAX_PLACE_HEIGHT - 1; y > highestSpawnBlock; y--) {
                if (blockAt(x, y, z) === 'air') continue;
                highestSpawnBlock = y;
                break;
            }
        }
    }
    return Math.max(spawnY, highestSpawnBlock + 4.04);
}

function respawnPlayer(resetHealth = true) {
    const safeSpawnY = safeSpawnHeight();
    player.pos.set(SPAWN_X, safeSpawnY, SPAWN_Z);
    player.velocity.set(0, 0, 0);
    player.yaw = Math.PI;
    player.pitch = -0.38;
    player.onGround = false;
    player.sprinting = false;
    player.sprintArmed = false;
    player.sneaking = false;
    player.flying = false;
    player.knockback.set(0, 0, 0);
    player.ladderDetached = false;
    lastPlayerCombatHit = null;
    fallPeakY = safeSpawnY;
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
    if (touchEnabled && !player.flying) player.sneaking = touchSneakEnabled || keys.has(gameSettings.sneakKey);
    const ladder = player.flying ? null : ladderContactAtPlayer(player.pos);
    if (!ladder) player.ladderDetached = false;
    if (ladder && (keys.has('ShiftLeft') || keys.has('ShiftRight') || keys.has(gameSettings.sneakKey) || touchSneakEnabled)
        && !player.ladderDetached) {
        player.ladderDetached = true;
        const [dx, , dz] = LADDER_FACE_BY_TYPE[ladder].normal;
        player.knockback.x = dx * WALK_SPEED * 1.5;
        player.knockback.z = dz * WALK_SPEED * 1.5;
    }
    const climbing = Boolean(ladder && !player.ladderDetached);
    if (player.onGround || player.flying || climbing) fallPeakY = player.pos.y;
    else fallPeakY = Math.max(fallPeakY, player.pos.y);
    const forward = new THREE.Vector3(-Math.sin(player.yaw), 0, -Math.cos(player.yaw));
    const right = new THREE.Vector3(Math.cos(player.yaw), 0, -Math.sin(player.yaw));
    const wish = new THREE.Vector3();
    if (!inventoryOpen && !commandOpen && !settingsOpen && !commandBlockEditorOpen && !nameTagOpen) {
        if (keys.has('KeyW') || keys.has('ArrowUp')) wish.add(forward);
        if (keys.has('KeyS') || keys.has('ArrowDown')) wish.sub(forward);
        if (keys.has('KeyD') || keys.has('ArrowRight')) wish.add(right);
        if (keys.has('KeyA') || keys.has('ArrowLeft')) wish.sub(right);
        if (touchMove.y) wish.addScaledVector(forward, -touchMove.y);
        if (touchMove.x) wish.addScaledVector(right, touchMove.x);
    }
    const isMoving = wish.lengthSq() > 0;
    if (isMoving) {
        wish.clampLength(0, 1);
        if (player.sprintArmed) {
            player.sprinting = true;
            player.sprintArmed = false;
        }
    } else if (player.sprinting) {
        player.sprinting = false;
    }
    const sprinting = (player.sprinting || touchSprintEnabled) && !player.sneaking;
    const speedMultiplier = climbing ? 1 : player.flying
        ? (sprinting ? SPRINT_SPEED_MULTIPLIER : 1)
        : player.sneaking
            ? SNEAK_SPEED_MULTIPLIER
            : sprinting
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
        const flyingDown = keys.has(gameSettings.sneakKey) || touchSneakEnabled ? 1 : 0;
        player.velocity.y = (flyingUp - flyingDown) * FLY_SPEED;
        player.sneaking = false;
        jumpQueuedUntil = 0;
    } else if (climbing) {
        const up = keys.has('KeyW') || keys.has('ArrowUp') || keys.has('Space');
        player.velocity.y = (up ? 1 : -1) * WALK_SPEED;
        player.sneaking = false;
        jumpQueuedUntil = 0;
    } else {
        if (keys.has('Space') && !inventoryOpen && !commandOpen && !settingsOpen && !commandBlockEditorOpen && !nameTagOpen) jumpQueuedUntil = now + JUMP_BUFFER_MS;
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
    const preventLedgeFall = !player.flying && !player.ladderDetached && player.sneaking && wasOnGround;
    moveAxis('x', player.velocity.x * delta, preventLedgeFall, wasOnGround && !climbing);
    moveAxis('z', player.velocity.z * delta, preventLedgeFall, wasOnGround && !climbing);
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
    syncCameraToPlayer();
    updateCoords();
}


function firstVoxelBoundaryDistance(position, direction) {
    if (direction > 0) return (Math.floor(position) + 1 - position) / direction;
    if (direction < 0) return (position - Math.floor(position)) / -direction;
    return Infinity;
}

const ladderAimBox = new THREE.Box3();
const ladderAimPoint = new THREE.Vector3();

function getAimHit() {
    syncCameraToPlayer();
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
            let hitDistance = distance;
            let hitNormal = [normalX, normalY, normalZ];
            if (LADDER_TYPES.includes(blockType)) {
                hitDistance = Infinity;
                for (const faceType of ladderFaces(blockType)) {
                    const bounds = ladderBounds(x, y, z, faceType);
                    ladderAimBox.min.set(bounds.minX, bounds.minY, bounds.minZ);
                    ladderAimBox.max.set(bounds.maxX, bounds.maxY, bounds.maxZ);
                    const point = raycaster.ray.intersectBox(ladderAimBox, ladderAimPoint);
                    const faceDistance = point ? origin.distanceTo(point) : Infinity;
                    if (faceDistance >= hitDistance) continue;
                    hitDistance = faceDistance;
                    hitNormal = LADDER_FACE_BY_TYPE[faceType].normal;
                }
            } else if (bedInfo(blockType)) {
                ladderAimBox.min.set(x, y, z);
                ladderAimBox.max.set(x + 1, y + 0.875, z + 1);
                const point = raycaster.ray.intersectBox(ladderAimBox, ladderAimPoint);
                hitDistance = point ? origin.distanceTo(point) : Infinity;
                if (point) {
                    const epsilon = 0.0001;
                    if (Math.abs(point.y - (y + 0.875)) < epsilon) hitNormal = [0, 1, 0];
                    else if (Math.abs(point.y - y) < epsilon) hitNormal = [0, -1, 0];
                    else if (Math.abs(point.x - x) < epsilon) hitNormal = [-1, 0, 0];
                    else if (Math.abs(point.x - (x + 1)) < epsilon) hitNormal = [1, 0, 0];
                    else if (Math.abs(point.z - z) < epsilon) hitNormal = [0, 0, -1];
                    else if (Math.abs(point.z - (z + 1)) < epsilon) hitNormal = [0, 0, 1];
                }
            }
            if (hitDistance <= MAX_REACH) {
                aimHitBlock.x = x;
                aimHitBlock.y = y;
                aimHitBlock.z = z;
                aimHitNormal.set(...hitNormal);
                aimHit.blockType = blockType;
                aimHit.distance = hitDistance;
                return aimHit;
            }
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
    syncCameraToPlayer();
    raycaster.setFromCamera(aimPoint, camera);
    raycaster.far = MAX_REACH;
    const intersections = raycaster.intersectObjects(npcGroup.children, true);
    const blockHit = getAimHit();
    for (const intersection of intersections) {
        if (intersection.object.isSprite) continue;
        const npc = getNpcByObject(intersection.object);
        if (!npc || npc.dying || !npc.group.visible || intersection.distance > MAX_REACH) continue;
        if (blockHit && blockHit.distance + 0.02 < intersection.distance) return null;
        return npc;
    }
    return null;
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
    const knockbackSpeed = knockback >= 4 ? knockback * 5.625 : knockback * 5;
    npc.velocity.x = horizontal.x * knockbackSpeed;
    npc.velocity.z = horizontal.z * knockbackSpeed;
    npc.velocity.y = Math.max(npc.velocity.y, 2.2 + knockback);
    npc.knockbackUntil = performance.now() + Math.max(260, knockback * 180);
    if (npc.health <= 0) beginNpcDeath(npc, horizontal);
}

function playerAttackStats() {
    const itemId = activeItemId();
    const stats = ATTACK_STATS[itemId] || { damage: 1, knockback: 0.5 };
    let damage = itemId === 'npc_spawner' ? NPC_MAX_HEALTH * 10 : stats.damage;
    if (player.sprinting) damage *= 1.25;
    if (!player.onGround && !player.flying) damage *= 1.25;
    return { damage, knockback: stats.knockback };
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
    if (nameTagTarget === npc) closeNameTagEditor();
    const index = npcs.indexOf(npc);
    if (index >= 0) npcs.splice(index, 1);
    if (npc.nameplate) setNpcName(npc, '');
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
    const bar = ['grass', 'dirt', 'stone', 'bedrock', 'pine_wood', 'pine_planks', 'pine_leaves', 'white_wool', 'white_bed', 'shears'];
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
    const migrateColorItem = (itemId) => {
        if (typeof itemId !== 'string') return itemId;
        const match = /^(glass|concrete)_(.+)$/.exec(itemId);
        if (!match) return itemId;
        const renamed = `${match[2]}_${match[1]}`;
        return ITEM_DEFINITIONS[renamed] ? renamed : itemId;
    };
    const validItem = (itemId) => itemId === null || Boolean(ITEM_DEFINITIONS[itemId]);
    const bar = state.a.slice(0, HOTBAR_SIZE).map((itemId) => migrateColorItem(itemId)).map((itemId) => validItem(itemId) ? itemId : null);
    while (bar.length < HOTBAR_SIZE) bar.push(null);
    const backpack = state.b.slice(0, BACKPACK_SIZE).map((itemId) => migrateColorItem(itemId)).map((itemId) => validItem(itemId) ? itemId : null);
    while (backpack.length < BACKPACK_SIZE) backpack.push(null);
    const counts = {};
    if (state.q && typeof state.q === 'object') {
        for (const [itemId, count] of Object.entries(state.q)) {
            const migratedId = migrateColorItem(itemId);
            if (ITEM_DEFINITIONS[migratedId] && Number.isFinite(count) && count > 0) {
                counts[migratedId] = (counts[migratedId] || 0) + Math.floor(count);
            }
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
    creativeInventoryState = normalizeInventoryState(world.c, defaultCreativeInventory);
    if (!creativeInventoryState.b.includes('ladder')) {
        const emptySlot = creativeInventoryState.b.indexOf(null);
        if (emptySlot >= 0) creativeInventoryState.b[emptySlot] = 'ladder';
    }
    if (!creativeInventoryState.a.includes('command_block') && !creativeInventoryState.b.includes('command_block')) {
        const emptySlot = creativeInventoryState.b.indexOf(null);
        if (emptySlot >= 0) creativeInventoryState.b[emptySlot] = 'command_block';
    }
    if (!creativeInventoryState.a.includes('name_tag') && !creativeInventoryState.b.includes('name_tag')) {
        const emptySlot = creativeInventoryState.b.indexOf(null);
        if (emptySlot >= 0) creativeInventoryState.b[emptySlot] = 'name_tag';
    }
    for (const itemId of ['shears', 'sand', 'stone_bricks', 'sandstone', 'red_bricks', 'maple_wood', 'maple_leaves', 'maple_planks', ...CONCRETE_COLORS.flatMap(([colorId]) => [`${colorId}_wool`, `${colorId}_bed`])]) {
        if (creativeInventoryState.a.includes(itemId) || creativeInventoryState.b.includes(itemId)) continue;
        const emptySlot = creativeInventoryState.b.indexOf(null);
        if (emptySlot >= 0) creativeInventoryState.b[emptySlot] = itemId;
    }
}

function serializeSurvivalInventory() {
    if (currentGameMode === 'survival') survivalInventoryState = captureInventoryState();
    return survivalInventoryState || defaultSurvivalInventory();
}

function serializeCreativeInventory() {
    if (currentGameMode === 'creative') creativeInventoryState = captureInventoryState();
    return creativeInventoryState || defaultCreativeInventory();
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

function reservedCarriedCount(itemId) {
    return carriedItem && carriedItem.itemId === itemId && carriedItem.sourceType !== 'creative-catalog'
        ? carriedItem.count
        : 0;
}

function availableItemCount(itemId) {
    return Math.max(0, (itemCounts.get(itemId) || 0) - reservedCraftingCount(itemId) - reservedCarriedCount(itemId));
}

function clearCraftingSlots() {
    for (let index = 0; index < craftingSlots.length; index++) craftingSlots[index] = null;
    selectedCraftingRecipeId = '';
}

function addToCrafting(itemId, amount = 1) {
    const addCount = Math.min(Math.max(0, amount), availableItemCount(itemId));
    if (currentGameMode !== 'survival' || addCount <= 0) return false;
    let index = craftingSlots.findIndex((slot) => slot?.itemId === itemId);
    if (index < 0) index = craftingSlots.findIndex((slot) => !slot);
    if (index < 0) return false;
    if (craftingSlots[index]) craftingSlots[index].count += addCount;
    else craftingSlots[index] = { itemId, count: addCount };
    renderInventory();
    return true;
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
            key === recipeKeys[index] && ingredients[key] >= recipe.ingredients[key]);
    });
}

function consumeCraftingIngredients(recipe) {
    for (const [itemId, requiredCount] of Object.entries(recipe.ingredients)) {
        let remaining = requiredCount;
        for (let index = 0; index < craftingSlots.length && remaining > 0; index++) {
            const slot = craftingSlots[index];
            if (slot?.itemId !== itemId) continue;
            const consumed = Math.min(slot.count, remaining);
            slot.count -= consumed;
            remaining -= consumed;
            if (slot.count <= 0) craftingSlots[index] = null;
        }
        if (remaining > 0) return false;
    }
    return true;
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
    }
    if (!consumeCraftingIngredients(recipe)) return;
    for (const [itemId, count] of Object.entries(recipe.ingredients)) {
        const current = itemCounts.get(itemId) || 0;
        itemCounts.set(itemId, current - count);
        removeEmptyItem(itemId);
    }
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


function positionCarriedItem(clientX, clientY) {
    carriedItemElement.style.left = `${clientX}px`;
    carriedItemElement.style.top = `${clientY}px`;
}

function setCarriedItem(itemId, sourceType, sourceIndex, count = 1, clientX = 0, clientY = 0) {
    carriedItem = { itemId, sourceType, sourceIndex, count };
    const icon = createItemIcon(itemId);
    if (count > 1 && sourceType !== 'creative-catalog') {
        const countElement = document.createElement('span');
        countElement.className = 'item-count';
        countElement.textContent = String(count);
        icon.append(countElement);
    }
    carriedItemElement.replaceChildren(icon);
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
    if (carriedItem.sourceType === 'crafting') {
        let targetIndex = carriedItem.sourceIndex;
        if (targetIndex < 0 || targetIndex >= craftingSlots.length
            || (craftingSlots[targetIndex] && craftingSlots[targetIndex].itemId !== carriedItem.itemId)) {
            targetIndex = craftingSlots.findIndex((slot) => slot?.itemId === carriedItem.itemId);
        }
        if (targetIndex < 0) targetIndex = craftingSlots.findIndex((slot) => !slot);
        if (targetIndex < 0) {
            inventoryStatus.textContent = '没有空合成格，无法放回手中的物品。';
            return false;
        }
        if (craftingSlots[targetIndex]) craftingSlots[targetIndex].count += carriedItem.count;
        else craftingSlots[targetIndex] = { itemId: carriedItem.itemId, count: carriedItem.count };
        clearCarriedItem();
        renderInventory();
        return true;
    }
    const preferredItems = carriedItem.sourceType === 'hotbar' ? hotbarItems : backpackItems;
    let targetIndex = carriedItem.sourceIndex;
    if (preferredItems[targetIndex] === carriedItem.itemId) {
        clearCarriedItem();
        renderInventory();
        return true;
    }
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

function detachCarriedSourceReference() {
    if (!carriedItem || carriedItem.sourceType === 'creative-catalog' || carriedItem.sourceType === 'crafting') return;
    const sourceItems = carriedItem.sourceType === 'hotbar' ? hotbarItems : backpackItems;
    if (sourceItems[carriedItem.sourceIndex] === carriedItem.itemId) sourceItems[carriedItem.sourceIndex] = null;
}

function handleInventorySlotClick(area, index, event) {
    const isRightClick = event.button === 2;
    if (event.shiftKey && !isRightClick) {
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
            setCarriedItem(targetItemId, 'creative-catalog', index, 1, event.clientX, event.clientY);
        }
        return;
    }

    if (!carriedItem) {
        if (!targetItemId) return;
        const availableCount = availableItemCount(targetItemId);
        const takeCount = isRightClick ? 1 : availableCount;
        if (takeCount <= 0) return;
        if (takeCount >= availableCount) items[index] = null;
        setCarriedItem(targetItemId, area, index, takeCount, event.clientX, event.clientY);
        return;
    }

    if (isRightClick) {
        if (targetItemId !== carriedItem.itemId || availableItemCount(targetItemId) <= 0) return;
        carriedItem.count++;
        if (availableItemCount(targetItemId) <= 0) items[index] = null;
        setCarriedItem(carriedItem.itemId, carriedItem.sourceType, carriedItem.sourceIndex,
            carriedItem.count, event.clientX, event.clientY);
        return;
    }

    const placedItemId = carriedItem.itemId;
    if (targetItemId === placedItemId) {
        detachCarriedSourceReference();
        items[index] = placedItemId;
        clearCarriedItem();
        renderInventory();
        scheduleWorldSave();
        return;
    }
    const targetCount = targetItemId ? availableItemCount(targetItemId) : 0;
    detachCarriedSourceReference();
    items[index] = placedItemId;
    if (targetItemId) setCarriedItem(targetItemId, area, index, targetCount, event.clientX, event.clientY);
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

function itemDescription(itemId) {
    const item = ITEM_DEFINITIONS[itemId];
    if (!item) return '';
    const lines = [item.label];
    const attack = ATTACK_STATS[itemId];
    if (attack) {
        lines.push(`Damage: ${attack.damage}`);
        lines.push(`Knockback: ${attack.knockback} 格`);
    }
    if (item.toolType === 'pickaxe') {
        const bonus = (blockType) => Math.round((1 / miningTimeMultiplier(item, blockType) - 1) * 100);
        lines.push(`挖掘效率（石头）: +${bonus('stone')}%`);
        lines.push(`挖掘效率（泥土／草方块）: +${bonus('dirt')}%`);
        lines.push('挖掘效率（羊毛）: +10%');
    }
    if (item.toolType === 'shears') {
        lines.push('剪羊毛: 0.25 秒');
        lines.push('破坏其他物品: +10%');
    }
    return lines.join('\n');
}

function hideItemTooltip() {
    itemTooltipElement.hidden = true;
    tooltipItemId = '';
}

function showItemTooltip(itemId, clientX, clientY) {
    if (tooltipItemId !== itemId) {
        const [name, ...details] = itemDescription(itemId).split('\n');
        const heading = document.createElement('strong');
        heading.textContent = name;
        itemTooltipElement.replaceChildren(heading);
        for (const detail of details) {
            const line = document.createElement('span');
            line.textContent = detail;
            itemTooltipElement.append(line);
        }
        tooltipItemId = itemId;
    }
    itemTooltipElement.hidden = false;
    const bounds = itemTooltipElement.getBoundingClientRect();
    itemTooltipElement.style.left = `${Math.max(8, Math.min(clientX + 16, window.innerWidth - bounds.width - 8))}px`;
    itemTooltipElement.style.top = `${Math.max(8, Math.min(clientY + 18, window.innerHeight - bounds.height - 8))}px`;
}

function registerItemTooltip(element, itemId) {
    if (itemId) element.dataset.itemId = itemId;
}

function updateItemTooltip(event) {
    if (!inventoryOpen || !event.target.closest) return hideItemTooltip();
    const slot = event.target.closest('[data-item-id]');
    if (!slot || !slot.closest('#inventory-screen, #hotbar')) return hideItemTooltip();
    showItemTooltip(slot.dataset.itemId, event.clientX, event.clientY);
}

document.addEventListener('pointerover', updateItemTooltip);
document.addEventListener('pointermove', updateItemTooltip);
document.addEventListener('pointerdown', hideItemTooltip);
document.addEventListener('scroll', hideItemTooltip, true);

function renderHotbar() {
    hotbar.replaceChildren();
    const inventoryButton = document.createElement('button');
    inventoryButton.type = 'button';
    inventoryButton.className = 'touch-inventory-button';
    inventoryButton.setAttribute('aria-label', '背包与合成');
    inventoryButton.textContent = '•••';
    inventoryButton.addEventListener('click', toggleInventory);
    hotbar.append(inventoryButton);
    for (let index = 0; index < HOTBAR_SIZE; index++) {
        const itemId = hotbarItems[index];
        const availableCount = currentGameMode === 'creative' ? Infinity : availableItemCount(itemId);
        const item = availableCount > 0 ? ITEM_DEFINITIONS[itemId] : null;
        const slot = document.createElement('button');
        slot.type = 'button';
        slot.className = `slot${index === selectedSlot ? ' selected' : ''}${item ? '' : ' empty'}`;
        registerItemTooltip(slot, item && itemId);
        slot.setAttribute('aria-label', item ? itemDescription(itemId).replaceAll('\n', '，') : '空物品栏格');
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
            if (inventoryOpen) handleInventorySlotClick('hotbar', index, event);
            else if (touchEnabled) selectSlot(index);
        });
        slot.addEventListener('contextmenu', (event) => {
            if (!inventoryOpen) return;
            event.preventDefault();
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
        registerItemTooltip(button, item && itemId);
        button.setAttribute('aria-label', item ? itemDescription(itemId).replaceAll('\n', '，') : '空背包格');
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
        button.addEventListener('contextmenu', (event) => {
            event.preventDefault();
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
        registerItemTooltip(button, craftingSlot?.itemId);
        button.append(createItemIcon(craftingSlot?.itemId));
        if (craftingSlot?.count > 1) {
            const count = document.createElement('span');
            count.className = 'item-count';
            count.textContent = String(craftingSlot.count);
            button.append(count);
        }
        const handleCraftingSlotClick = (event) => {
            const isRightClick = event.button === 2;
            const currentSlot = craftingSlots[index];
            if (!carriedItem) {
                if (!currentSlot) return;
                const takeCount = isRightClick ? 1 : currentSlot.count;
                currentSlot.count -= takeCount;
                if (currentSlot.count <= 0) craftingSlots[index] = null;
                setCarriedItem(currentSlot.itemId, 'crafting', index, takeCount, event.clientX, event.clientY);
                return;
            }
            if (isRightClick) {
                if (currentSlot?.itemId !== carriedItem.itemId || currentSlot.count <= 0) return;
                currentSlot.count--;
                carriedItem.count++;
                if (currentSlot.count <= 0) craftingSlots[index] = null;
                setCarriedItem(carriedItem.itemId, carriedItem.sourceType, carriedItem.sourceIndex,
                    carriedItem.count, event.clientX, event.clientY);
                return;
            }
            if (currentSlot && currentSlot.itemId !== carriedItem.itemId) return;
            if (currentSlot) currentSlot.count += carriedItem.count;
            else craftingSlots[index] = { itemId: carriedItem.itemId, count: carriedItem.count };
            clearCarriedItem();
            renderInventory();
        };
        button.addEventListener('click', handleCraftingSlotClick);
        button.addEventListener('contextmenu', (event) => {
            event.preventDefault();
            handleCraftingSlotClick(event);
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
            registerItemTooltip(button, recipe.output.itemId);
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
    hideItemTooltip();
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
    touchControlsInput.checked = isPhoneDevice || gameSettings.touchControls;
    touchControlsInput.disabled = isPhoneDevice;
    const craftHint = craftButton.querySelector('kbd');
    if (craftHint) {
        const craftCodes = Array.isArray(gameSettings.craftKey) ? gameSettings.craftKey : [gameSettings.craftKey];
        craftHint.textContent = craftCodes.map(inputLabel).join(' / ');
    }
}

function openSettings() {
    if (!worldActive || isDead || settingsOpen || commandBlockEditorOpen || nameTagOpen) return;
    if (inventoryOpen) {
        closeInventory();
        if (inventoryOpen) return;
    }
    if (commandOpen) closeChat();
    settingsOpen = true;
    bindingCaptureName = '';
    keys.clear();
    resetTouchMovement();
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
    if (bindingCaptureName === 'placeKey' && code === 'Mouse0') {
        settingsStatus.textContent = '左键用于挖掘和攻击，请选择其他按键。';
        return false;
    }
    if (bindingCaptureName === 'settingsKey') gameSettings.settingsKeys = [code];
    else gameSettings[bindingCaptureName] = code;
    settingsStatus.textContent = `已设为 ${inputLabel(code)}`;
    bindingCaptureName = '';
    saveGameSettings();
    renderSettings();
    return true;
}


function openInventory() {
    if (!worldActive || isDead || inventoryOpen || settingsOpen || commandBlockEditorOpen || nameTagOpen) return;
    inventoryOpen = true;
    resetTouchMovement();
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
    hideItemTooltip();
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
    if (!hit || !item || item.kind !== 'block') return false;
    if (currentGameMode === 'survival' && (itemCounts.get(activeItemId()) || 0) <= 0) return false;
    const x = hit.block.x + hit.normal.x;
    const y = hit.block.y + hit.normal.y;
    const z = hit.block.z + hit.normal.z;
    if (!inWorldXZ(x, z) || y < 0 || y >= MAX_PLACE_HEIGHT) return false;
    if (blockAt(x, y, z) !== 'air' || wouldBlockPlayer(x, y, z)) return false;
    if (!setEditedBlock(x, y, z, item.blockType)) return false;
    rebuildChunksAround(x, y, z);
    consumeActiveBlock();
    return true;
}

function placeBed(hit) {
    const item = activeItem();
    if (!hit || item?.kind !== 'bed') return false;
    if (currentGameMode === 'survival' && (itemCounts.get(activeItemId()) || 0) <= 0) return false;
    const x = hit.block.x + hit.normal.x;
    const y = hit.block.y + hit.normal.y;
    const z = hit.block.z + hit.normal.z;
    syncCameraToPlayer();
    const facing = new THREE.Vector3();
    camera.getWorldDirection(facing);
    const preferredDirection = Math.abs(facing.x) > Math.abs(facing.z)
        ? (facing.x > 0 ? 0 : 1) : (facing.z > 0 ? 2 : 3);
    if (!inWorldXZ(x, z) || y < 0 || y >= MAX_PLACE_HEIGHT || blockAt(x, y, z) !== 'air'
        || wouldBlockPlayer(x, y, z)) return false;
    const directions = [preferredDirection, ...BED_DIRECTIONS.map((_, index) => index).filter((index) => index !== preferredDirection)];
    const direction = directions.find((index) => {
        const [dx, dz] = BED_DIRECTIONS[index];
        return inWorldXZ(x + dx, z + dz) && blockAt(x + dx, y, z + dz) === 'air'
            && !wouldBlockPlayer(x + dx, y, z + dz);
    });
    if (direction === undefined) return false;
    const [dx, dz] = BED_DIRECTIONS[direction];
    const headX = x + dx;
    const headZ = z + dz;
    setEditedBlock(x, y, z, bedType(item.colorId, direction, 'foot'));
    setEditedBlock(headX, y, headZ, bedType(item.colorId, direction, 'head'));
    rebuildChunksAround(x, y, z);
    rebuildChunksAround(headX, y, headZ);
    consumeActiveBlock();
    return true;
}

function placeLadder(hit) {
    if (!hit || !isSolidAt(hit.block.x, hit.block.y, hit.block.z)) return;
    const [dx, dy, dz] = [hit.normal.x, hit.normal.y, hit.normal.z];
    if (dy || (!dx && !dz)) return;
    if (currentGameMode === 'survival' && (itemCounts.get('ladder') || 0) <= 0) return;
    const x = hit.block.x + dx;
    const y = hit.block.y;
    const z = hit.block.z + dz;
    if (!inWorldXZ(x, z) || y < 0 || y >= MAX_PLACE_HEIGHT) return;
    const currentType = blockAt(x, y, z);
    if (currentType !== 'air' && !LADDER_TYPES.includes(currentType)) return;
    const faceType = dx > 0 ? 'ladder_east' : dx < 0 ? 'ladder_west' : dz > 0 ? 'ladder_south' : 'ladder_north';
    const currentMask = LADDER_MASK_BY_TYPE[currentType] || 0;
    const nextMask = currentMask | LADDER_MASK_BY_TYPE[faceType];
    if (nextMask === currentMask) return;
    setEditedBlock(x, y, z, LADDER_TYPE_BY_MASK[nextMask]);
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

function openNameTagEditor(npc) {
    if (!npc || npc.dying || nameTagOpen || !worldActive || isDead) return false;
    if (currentGameMode === 'survival' && (itemCounts.get('name_tag') || 0) <= 0) return false;
    nameTagTarget = npc;
    nameTagOpen = true;
    nameTagInput.value = npc.name;
    nameTagStatus.textContent = '';
    nameTagEditor.hidden = false;
    keys.clear();
    resetTouchMovement();
    stopMining();
    if (document.pointerLockElement === canvas) document.exitPointerLock();
    nameTagInput.focus();
    return true;
}

function closeNameTagEditor() {
    if (!nameTagOpen) return;
    nameTagOpen = false;
    nameTagTarget = null;
    nameTagEditor.hidden = true;
    nameTagInput.blur();
}

function saveNameTag() {
    const name = normalizeNpcName(nameTagInput.value);
    if (!name) {
        nameTagStatus.textContent = '请输入名字。';
        return;
    }
    if (!nameTagTarget || !npcs.includes(nameTagTarget) || nameTagTarget.dying || activeItemId() !== 'name_tag') {
        closeNameTagEditor();
        return;
    }
    setNpcName(nameTagTarget, name);
    consumeActiveBlock();
    scheduleWorldSave();
    closeNameTagEditor();
}

function useActiveItem(hit) {
    const item = activeItem();
    if (item?.kind === 'name_tag') return openNameTagEditor(getAimNpc());
    if (item?.kind === 'food') return consumeActiveFood();
    // Use the same voxel hit as the crosshair/mining, including while chunk meshes rebuild.
    if (isCommandBlock(hit?.blockType)) {
        openCommandBlockEditor(hit.block);
        return true;
    }
    if (!item) return false;
    if (item.kind === 'protection') return useProtectionWand(hit);
    if (item.kind === 'spawner') return spawnNpcFromHit(hit);
    if (item.kind === 'ladder') return placeLadder(hit);
    if (item.kind === 'bed') return placeBed(hit);
    if (item.kind === 'block') return placeBlock(hit);
    return false;
}

const dropGeometry = new THREE.BoxGeometry(0.28, 0.28, 0.28);

function dropBaseYAt(x, y, z) {
    let supportY = y - 1;
    while (supportY >= 0 && blockAt(x, supportY, z) === 'air') supportY--;
    return supportY + 1.2;
}

function spawnBlockDrop(blockType, x, y, z) {
    if (!ITEM_DEFINITIONS[blockType]) return;
    const materials = blockMaterials[blockType];
    const mesh = new THREE.Mesh(dropGeometry, [materials[0], materials[1], materials[2], materials[3], materials[4], materials[5] || materials[4]]);
    const baseY = dropBaseYAt(x, y, z);
    mesh.position.set(x + 0.5, baseY, z + 0.5);
    mesh.rotation.set(0.16, Math.random() * Math.PI * 2, -0.1);
    dropGroup.add(mesh);
    droppedItems.push({ mesh, itemId: blockType, baseY, phase: Math.random() * Math.PI * 2 });
}


function spawnItemDrop(itemId, x, y, z) {
    if (!ITEM_DEFINITIONS[itemId]) return;
    const mesh = new THREE.Group();
    const material = itemDropMaterial(itemId);
    for (const rotationY of [0, Math.PI / 2]) {
        const item = ITEM_DEFINITIONS[itemId];
        const geometry = item.atlasTile === undefined ? itemDropGeometry : fabricDropGeometry(item.atlasTile);
        const plane = new THREE.Mesh(geometry, material);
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

function detachLaddersFromWall(x, y, z, createDrop) {
    for (const faceType of LADDER_FACE_TYPES) {
        const [dx, , dz] = LADDER_FACE_BY_TYPE[faceType].normal;
        const ladderX = x + dx;
        const ladderZ = z + dz;
        const currentType = blockAt(ladderX, y, ladderZ);
        const faceMask = LADDER_MASK_BY_TYPE[faceType];
        const currentMask = LADDER_MASK_BY_TYPE[currentType] || 0;
        if (!(currentMask & faceMask)) continue;
        if (currentGameMode !== 'creative' && isProtected(ladderX, y, ladderZ, faceType)) continue;
        const remainingMask = currentMask & ~faceMask;
        if (!setEditedBlock(ladderX, y, ladderZ, remainingMask ? LADDER_TYPE_BY_MASK[remainingMask] : 'air')) continue;
        rebuildChunksAround(ladderX, y, ladderZ);
        if (createDrop) spawnItemDrop('ladder', ladderX, y, ladderZ);
    }
}

function removeBlock(hit, createDrop = currentGameMode === 'survival') {
    if (!hit) return;
    const blockType = blockAt(hit.block.x, hit.block.y, hit.block.z);
    if (blockType === 'air') return;
    const bed = bedInfo(blockType);
    if (bed) {
        const [dx, dz] = BED_DIRECTIONS[bed.direction];
        const pairX = hit.block.x + (bed.part === 'foot' ? dx : -dx);
        const pairZ = hit.block.z + (bed.part === 'foot' ? dz : -dz);
        const pairType = bedType(bed.colorId, bed.direction, bed.part === 'foot' ? 'head' : 'foot');
        const hasPair = blockAt(pairX, hit.block.y, pairZ) === pairType;
        if (currentGameMode !== 'creative' && (isProtected(hit.block.x, hit.block.y, hit.block.z)
            || (hasPair && isProtected(pairX, hit.block.y, pairZ)))) return;
        setEditedBlock(hit.block.x, hit.block.y, hit.block.z, 'air');
        rebuildChunksAround(hit.block.x, hit.block.y, hit.block.z);
        detachLaddersFromWall(hit.block.x, hit.block.y, hit.block.z, createDrop);
        if (hasPair) {
            detachLaddersFromWall(pairX, hit.block.y, pairZ, createDrop);
        }
        if (createDrop) spawnItemDrop(`${bed.colorId}_bed`, hit.block.x, hit.block.y, hit.block.z);
        return;
    }
    const heldItem = activeItem();
    const usedAxe = heldItem && heldItem.kind === 'tool' && heldItem.toolType === 'axe';
    let nextType = 'air';
    if (LADDER_TYPES.includes(blockType)) {
        const faceType = ladderFaceFromNormal(blockType, hit.normal) || ladderFaces(blockType)[0];
        if (currentGameMode !== 'creative' && isProtected(hit.block.x, hit.block.y, hit.block.z, faceType)) return;
        const nextMask = LADDER_MASK_BY_TYPE[blockType] & ~LADDER_MASK_BY_TYPE[faceType];
        nextType = nextMask ? LADDER_TYPE_BY_MASK[nextMask] : 'air';
    } else if (currentGameMode !== 'creative' && isProtected(hit.block.x, hit.block.y, hit.block.z)) {
        return;
    }
    if (!setEditedBlock(hit.block.x, hit.block.y, hit.block.z, nextType)) return;
    rebuildChunksAround(hit.block.x, hit.block.y, hit.block.z);
    if (createDrop && LADDER_TYPES.includes(blockType)) {
        spawnItemDrop('ladder', hit.block.x, hit.block.y, hit.block.z);
    } else if (createDrop && !isCommandBlock(blockType) && (blockType !== 'stone' || hasStoneDropTool())) {
        spawnBlockDrop(blockType, hit.block.x, hit.block.y, hit.block.z);
    }
    if (createDrop && blockType === 'pine_leaves' && usedAxe && Math.random() < 1 / 3) {
        spawnItemDrop('apple', hit.block.x, hit.block.y, hit.block.z);
    }
    if (!LADDER_TYPES.includes(blockType)) {
        detachLaddersFromWall(hit.block.x, hit.block.y, hit.block.z, createDrop);
    }
}

function useProtectionWand(hit) {
    if (activeItemId() !== 'protection_wand' || currentGameMode !== 'creative') return false;
    if (!hit) return true;
    normalizeLadderProtection(hit.block.x, hit.block.y, hit.block.z, hit.blockType);
    const faceType = LADDER_TYPES.includes(hit.blockType) ? ladderFaceFromNormal(hit.blockType, hit.normal) : null;
    const key = keyOf(hit.block.x, hit.block.y, hit.block.z);
    const oldMask = protectedBlocks.get(key);
    if (faceType) {
        const mask = (oldMask || 0) ^ LADDER_MASK_BY_TYPE[faceType];
        if (mask) protectedBlocks.set(key, mask);
        else protectedBlocks.delete(key);
    } else if (oldMask === undefined) protectedBlocks.set(key, 0);
    else protectedBlocks.delete(key);
    protectionFrameRevision++;
    inventoryStatus.textContent = isProtected(hit.block.x, hit.block.y, hit.block.z, faceType)
        ? '方块已保护。' : '方块保护已解除。';
    addChatMessage(inventoryStatus.textContent);
    scheduleWorldSave();
    return true;
}

function miningTimeMultiplier(item, blockType) {
    if (!item || item.kind !== 'tool') return 1;
    const isWood = /^(pine|maple)_(wood|planks|leaves)$/.test(blockType) || Boolean(bedInfo(blockType));
    const isSoil = blockType === 'dirt' || blockType === 'grass';
    if (item.toolType === 'shears') return blockType.endsWith('_wool') ? 0.2 : 1 / 1.1;
    if (item.toolType === 'axe' && isWood) return item.tier === 'stone' ? 0.7 : 0.8;
    if (item.toolType === 'pickaxe' && blockType.endsWith('_wool')) return 1 / 1.1;
    if (item.toolType === 'pickaxe' && ['stone', 'stone_bricks', 'sandstone', 'red_bricks'].includes(blockType)) return item.tier === 'stone' ? 0.7 : 0.85;
    if (item.toolType === 'pickaxe' && isSoil) return item.tier === 'stone' ? 0.7 : 0.8;
    return 1;
}

function miningMultiplier(blockType) {
    return miningTimeMultiplier(activeItem(), blockType);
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


function updateMining(now) {
    if (currentGameMode !== 'survival' || !miningHeld || inventoryOpen || commandOpen || settingsOpen || commandBlockEditorOpen || isDead
        || (document.pointerLockElement !== canvas && touchMiningPointerId === null)) {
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

function compileCommandBlock(key, source, preserveOnError = false) {
    if (!commandRuntime || !source.trim()) {
        commandBlockAsts.delete(key);
        return !source.trim();
    }
    try {
        commandBlockAsts.set(key, commandRuntime.parse(source));
        commandBlockErrors.delete(key);
        return true;
    } catch (error) {
        if (!preserveOnError) commandBlockAsts.delete(key);
        commandBlockErrors.set(key, error.message);
        return false;
    }
}

function openCommandBlockEditor(block) {
    if (!worldActive || isDead || settingsOpen || inventoryOpen || commandOpen) return;
    commandBlockEditorOpen = true;
    commandBlockEditorKey = keyOf(block.x, block.y, block.z);
    commandBlockTrigger.value = blockAt(block.x, block.y, block.z) === 'command_block_once' ? 'once' : 'repeat';
    commandBlockSource.value = commandBlockScripts.get(commandBlockEditorKey) || '';
    commandBlockStatus.textContent = commandBlockErrors.get(commandBlockEditorKey) || '选择触发方式后点击“保存代码”。';
    commandBlockEditor.hidden = false;
    keys.clear();
    resetTouchMovement();
    stopMining();
    if (document.pointerLockElement === canvas) document.exitPointerLock();
    commandBlockSource.focus();
}

function closeCommandBlockEditor() {
    if (!commandBlockEditorOpen) return;
    commandBlockEditorOpen = false;
    commandBlockEditorKey = null;
    commandBlockEditor.hidden = true;
    commandBlockImport.value = '';
}

function saveCommandBlockSource() {
    if (!commandBlockEditorOpen || !commandBlockEditorKey) return;
    const source = commandBlockSource.value;
    if (source.length > 100_000) {
        commandBlockStatus.textContent = '代码不能超过 100000 个字符。';
        return;
    }
    if (!commandRuntime) {
        commandBlockStatus.textContent = '解释器还未加载完成。';
        return;
    }
    if (!compileCommandBlock(commandBlockEditorKey, source, true)) {
        commandBlockStatus.textContent = commandBlockErrors.get(commandBlockEditorKey) || '语法错误';
        return;
    }
    const [x, y, z] = parseKey(commandBlockEditorKey);
    const blockType = commandBlockTrigger.value === 'once' ? 'command_block_once' : 'command_block';
    if (!isCommandBlock(blockAt(x, y, z))) {
        commandBlockStatus.textContent = '命令方块已不存在。';
        return;
    }
    if (blockAt(x, y, z) !== blockType) {
        // A placed command block replaces air, including after reloading a building world.
        if (!editOriginalBlocks.has(commandBlockEditorKey)) editOriginalBlocks.set(commandBlockEditorKey, 'air');
        setEditedBlock(x, y, z, blockType);
        rebuildChunksAround(x, y, z);
    }
    if (source.trim()) commandBlockScripts.set(commandBlockEditorKey, source);
    else commandBlockScripts.delete(commandBlockEditorKey);
    if (blockType === 'command_block_once') commandBlocksRunOnce.add(commandBlockEditorKey);
    else commandBlocksRunOnce.delete(commandBlockEditorKey);
    commandBlockStatus.textContent = blockType === 'command_block_once'
        ? '已保存：下次进入世界时运行一次。'
        : '已保存：代码每 0.2 秒从头运行一次。';
    scheduleWorldSave();
}

function commandBlockWorldAdapter() {
    const validPosition = (pos) => Number.isSafeInteger(pos.x) && Number.isSafeInteger(pos.y)
        && Number.isSafeInteger(pos.z) && inWorldXZ(pos.x, pos.z) && pos.y >= 0 && pos.y < MAX_PLACE_HEIGHT;
    return {
        getPlayers: () => [{ id: 'local' }],
        getPlayerPosition: (id) => {
            if (id !== undefined && id !== 'local') throw new Error('玩家不存在');
            return { x: Math.floor(player.pos.x), y: Math.floor(player.pos.y - 0.01), z: Math.floor(player.pos.z) };
        },
        setBlock: (pos, blockType) => {
            if (!validPosition(pos) || !BLOCK_DEFINITIONS[blockType]) return false;
            const key = keyOf(pos.x, pos.y, pos.z);
            if (blockAt(pos.x, pos.y, pos.z) === blockType) return true;
            if (currentGameMode !== 'creative' && isProtected(pos.x, pos.y, pos.z)) return false;
            if (!setEditedBlock(pos.x, pos.y, pos.z, blockType)) return false;
            commandBlockDirty.add(key);
            return true;
        },
        getBlockPositions: (blockType) => {
            if (!BLOCK_DEFINITIONS[blockType]) return [];
            const positions = new Map();
            for (const [key, type] of worldEdits) if (type === blockType) positions.set(key, parseKey(key));
            for (const [key, type] of worldBlocks) {
                if (type === blockType && !worldEdits.has(key)) positions.set(key, parseKey(key));
            }
            return [...positions.values()].map(([x, y, z]) => ({ x, y, z }));
        },
        removeBlock: (pos) => {
            if (!validPosition(pos)) return false;
            const key = keyOf(pos.x, pos.y, pos.z);
            if (blockAt(pos.x, pos.y, pos.z) === 'air' && !worldEdits.has(key)) return false;
            if (!setEditedBlock(pos.x, pos.y, pos.z, 'air')) return false;
            commandBlockDirty.add(key);
            return true;
        },
        sendMessage: (message) => addChatMessage(message)
    };
}

function runCommandBlockTick() {
    if (!worldActive || worldLoading || !commandRuntime || !commandBlockAsts.size) return;
    const world = commandBlockWorldAdapter();
    for (const [key, ast] of commandBlockAsts) {
        const blockType = worldEdits.get(key);
        if (!isCommandBlock(blockType)) continue;
        if (blockType === 'command_block_once') {
            if (commandBlocksRunOnce.has(key)) continue;
            commandBlocksRunOnce.add(key);
        }
        try {
            new commandRuntime.OmgInterpreter({
                modules: { blockverse: commandRuntime.createBlockverseModule(world) },
                maxSteps: 10_000,
                maxContainerItems: 10_000,
                output: (text) => { if (text.trim()) addChatMessage(text.trimEnd()); }
            }).run(ast);
            commandBlockErrors.delete(key);
        } catch (error) {
            if (commandBlockErrors.get(key) !== error.message) {
                commandBlockErrors.set(key, error.message);
                addChatMessage(`Command Block ${key}: ${error.message}`, true);
            }
        }
    }
    for (const key of commandBlockDirty) {
        const [x, y, z] = parseKey(key);
        rebuildChunksAround(x, y, z);
    }
    commandBlockDirty.clear();
}

function openChat(prefill = '') {
    if (!worldActive || isDead || inventoryOpen || settingsOpen || commandBlockEditorOpen || nameTagOpen) return;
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

function syncTouchControls() {
    const enabled = isPhoneDevice || gameSettings.touchControls;
    if (touchEnabled === enabled) return;
    if (!enabled) resetTouchMovement();
    touchEnabled = enabled;
    game.classList.toggle('touch-enabled', enabled);
    renderHotbar();
}

function resetTouchMovement() {
    touchMove.x = 0;
    touchMove.y = 0;
    touchJoystickPointerId = null;
    touchJoystickKnob.style.transform = '';
    keys.delete('Space');
    touchLookPointerId = null;
    touchLookStart = null;
    window.clearTimeout(touchHoldTimer);
    touchHoldTimer = 0;
    touchMiningPointerId = null;
    touchSneakEnabled = false;
    touchSprintEnabled = false;
    touchSneakButton.setAttribute('aria-pressed', 'false');
    touchSprintButton.setAttribute('aria-pressed', 'false');
    aimPoint.set(0, 0);
    stopMining();
}

function setPointerAim(x, y) {
    const rect = canvas.getBoundingClientRect();
    aimPoint.set((x - rect.left) / rect.width * 2 - 1, 1 - (y - rect.top) / rect.height * 2);
}

function setupTouchControls() {
    syncTouchControls();
    touchJoystick.addEventListener('pointerdown', (event) => {
        if (!touchEnabled || !worldActive || isDead || inventoryOpen || settingsOpen || commandOpen || commandBlockEditorOpen || nameTagOpen || touchJoystickPointerId !== null) return;
        event.preventDefault();
        touchJoystickPointerId = event.pointerId;
        touchJoystick.setPointerCapture(event.pointerId);
        updateTouchJoystick(event);
    });
    const updateTouchJoystick = (event) => {
        if (event.pointerId !== touchJoystickPointerId) return;
        const rect = touchJoystick.getBoundingClientRect();
        const radius = rect.width * 0.35;
        const dx = event.clientX - (rect.left + rect.width / 2);
        const dy = event.clientY - (rect.top + rect.height / 2);
        const scale = Math.min(1, radius / Math.max(1, Math.hypot(dx, dy)));
        touchMove.x = dx * scale / radius;
        touchMove.y = dy * scale / radius;
        touchJoystickKnob.style.transform = `translate(${dx * scale}px, ${dy * scale}px)`;
    };
    touchJoystick.addEventListener('pointermove', updateTouchJoystick);
    for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) {
        touchJoystick.addEventListener(type, (event) => {
            if (event.pointerId !== touchJoystickPointerId) return;
            touchJoystickPointerId = null;
            touchMove.x = touchMove.y = 0;
            touchJoystickKnob.style.transform = '';
        });
    }
    touchSprintButton.addEventListener('click', () => {
        if (!touchEnabled || !worldActive || isDead || inventoryOpen || settingsOpen || commandBlockEditorOpen || nameTagOpen) return;
        touchSprintEnabled = !touchSprintEnabled;
        if (touchSprintEnabled) touchSneakEnabled = false;
        touchSprintButton.setAttribute('aria-pressed', String(touchSprintEnabled));
        touchSneakButton.setAttribute('aria-pressed', String(touchSneakEnabled));
    });
    touchSneakButton.addEventListener('click', () => {
        if (!touchEnabled || !worldActive || isDead || inventoryOpen || settingsOpen || commandBlockEditorOpen || nameTagOpen) return;
        touchSneakEnabled = !touchSneakEnabled;
        if (touchSneakEnabled) touchSprintEnabled = false;
        touchSneakButton.setAttribute('aria-pressed', String(touchSneakEnabled));
        touchSprintButton.setAttribute('aria-pressed', String(touchSprintEnabled));
    });
    let jumpPointerId = null;
    touchJumpButton.addEventListener('pointerdown', (event) => {
        if (!touchEnabled || !worldActive || isDead || inventoryOpen || settingsOpen || commandBlockEditorOpen || nameTagOpen || jumpPointerId !== null) return;
        event.preventDefault();
        jumpPointerId = event.pointerId;
        touchJumpButton.setPointerCapture(event.pointerId);
        keys.add('Space');
        const now = performance.now();
        jumpQueuedUntil = now + JUMP_BUFFER_MS;
        if (currentGameMode === 'creative' && !ladderContactAtPlayer(player.pos)) {
            if (now - lastSpaceTapAt <= DOUBLE_SPACE_WINDOW_MS) {
                player.flying = !player.flying;
                player.velocity.y = 0;
                player.onGround = false;
                fallPeakY = player.pos.y;
                lastSpaceTapAt = -Infinity;
            } else lastSpaceTapAt = now;
        }
    });
    for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) {
        touchJumpButton.addEventListener(type, (event) => {
            if (event.pointerId !== jumpPointerId) return;
            jumpPointerId = null;
            keys.delete('Space');
            jumpQueuedUntil = 0;
        });
    }
    touchSettingsButton.addEventListener('click', openSettings);
    canvas.addEventListener('pointerdown', (event) => {
        if (!touchEnabled || event.pointerType !== 'touch' || !worldActive || isDead || inventoryOpen || commandOpen || settingsOpen || commandBlockEditorOpen || nameTagOpen) return;
        event.preventDefault();
        if (touchLookPointerId !== null) return;
        lastTouchAt = performance.now();
        touchLookPointerId = event.pointerId;
        touchLookStart = { x: event.clientX, y: event.clientY, lastX: event.clientX, lastY: event.clientY, dragged: false };
        canvas.setPointerCapture(event.pointerId);
        touchHoldTimer = window.setTimeout(() => {
            if (touchLookPointerId !== event.pointerId || touchLookStart?.dragged) return;
            setPointerAim(touchLookStart.x, touchLookStart.y);
            if (getAimNpc()) return;
            touchMiningPointerId = event.pointerId;
            toolSwingStartedAt = performance.now();
            if (currentGameMode === 'creative') removeBlock(getAimHit(), false);
            else { miningHeld = true; resetMiningTarget(); }
        }, TOUCH_HOLD_MS);
    });
    canvas.addEventListener('pointermove', (event) => {
        if (event.pointerId !== touchLookPointerId || !touchLookStart) return;
        event.preventDefault();
        const state = touchLookStart;
        if (touchMiningPointerId !== null) return;
        if (!state.dragged && Math.hypot(event.clientX - state.x, event.clientY - state.y) >= TOUCH_DRAG_PX) {
            state.dragged = true;
            window.clearTimeout(touchHoldTimer);
        }
        if (state.dragged) {
            const scale = 0.0023 * gameSettings.mouseSensitivity / 100;
            player.yaw -= (event.clientX - state.lastX) * scale;
            player.pitch = Math.max(-MAX_PITCH, Math.min(MAX_PITCH, player.pitch - (event.clientY - state.lastY) * scale));
        }
        state.lastX = event.clientX;
        state.lastY = event.clientY;
    });
    for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) {
        canvas.addEventListener(type, (event) => {
            if (event.pointerId !== touchLookPointerId) return;
            event.preventDefault();
            window.clearTimeout(touchHoldTimer);
            if (type === 'pointerup' && !touchLookStart?.dragged && touchMiningPointerId === null
                && worldActive && !isDead && !inventoryOpen && !settingsOpen && !commandBlockEditorOpen && !nameTagOpen) {
                setPointerAim(event.clientX, event.clientY);
                if (activeItem()?.kind === 'food') useActiveItem(getAimHit());
                else if (activeItem()?.kind === 'name_tag') useActiveItem(getAimHit());
                else {
                    const npc = getAimNpc();
                    if (npc) attackNpc(npc, performance.now());
                    else useActiveItem(getAimHit());
                }
            }
            touchLookPointerId = null;
            touchLookStart = null;
            touchMiningPointerId = null;
            aimPoint.set(0, 0);
            stopMining();
        });
    }
}

function setupInput() {
    document.addEventListener('pointermove', updateCarriedItemPosition);
    canvas.addEventListener('click', (event) => {
        if (event.pointerType === 'touch' || event.sourceCapabilities?.firesTouchEvents) return;
        if (!worldActive || isDead || inventoryOpen || commandOpen || settingsOpen || commandBlockEditorOpen || nameTagOpen) return;
        if (performance.now() - lastTouchAt < 800) return;
        if (document.pointerLockElement !== canvas) {
            // The canvas still supports item use when the browser rejects pointer lock.
            canvas.requestPointerLock()?.catch(() => {});
        }
    });
    document.addEventListener('mousemove', (event) => {
        if (!worldActive || isDead || inventoryOpen || commandOpen || settingsOpen || commandBlockEditorOpen || nameTagOpen || document.pointerLockElement !== canvas) return;
        const mouseScale = 0.0023 * gameSettings.mouseSensitivity / 100;
        player.yaw -= event.movementX * mouseScale;
        player.pitch -= event.movementY * mouseScale;
        player.pitch = Math.max(-MAX_PITCH, Math.min(MAX_PITCH, player.pitch));
    });
    document.addEventListener('keydown', (event) => {
        if (nameTagOpen) {
            if (event.code === 'Escape') {
                event.preventDefault();
                closeNameTagEditor();
            }
            return;
        }
        if (commandBlockEditorOpen) {
            if (event.code === 'Escape') {
                event.preventDefault();
                closeCommandBlockEditor();
            }
            return;
        }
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
        if (event.code === 'Tab') {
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
        if (!event.repeat && (event.code === gameSettings.placeKey || event.code === 'KeyE')) {
            useActiveItem(getAimHit());
        }
        if (event.code === 'Space' && !event.repeat && currentGameMode === 'creative'
            && !ladderContactAtPlayer(player.pos)) {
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
        if (!worldActive || isDead || inventoryOpen || commandOpen || settingsOpen || commandBlockEditorOpen || nameTagOpen || document.pointerLockElement !== canvas) return;
        event.preventDefault();
        selectSlot(selectedSlot + (event.deltaY > 0 ? 1 : -1));
    }, { passive: false });
    window.addEventListener('blur', () => {
        keys.clear();
        resetTouchMovement();
        player.sprinting = false;
        player.sprintArmed = false;
        player.sneaking = false;
        jumpQueuedUntil = 0;
        stopMining();
    });
    canvas.addEventListener('mousedown', (event) => {
        if (event.sourceCapabilities?.firesTouchEvents) return;
        if (!worldActive || isDead || inventoryOpen || commandOpen || settingsOpen || commandBlockEditorOpen || nameTagOpen) return;
        const mouseCode = `Mouse${event.button}`;
        const useItem = mouseCode === gameSettings.placeKey || (event.button === 2 && activeItemId() === 'name_tag');
        if (document.pointerLockElement !== canvas) {
            if (!useItem) return;
            setPointerAim(event.clientX, event.clientY);
            try {
                useActiveItem(getAimHit());
            } finally {
                aimPoint.set(0, 0);
            }
            return;
        }
        keys.add(mouseCode);
        if (mouseCode === gameSettings.sneakKey && !player.flying) {
            player.sneaking = true;
            player.sprinting = false;
            player.sprintArmed = false;
        }
        if (event.button === 0) {
            const now = performance.now();
            const aimedNpc = getAimNpc();
            if (activeItemId() === 'protection_wand') {
                stopMining();
                useProtectionWand(getAimHit());
            } else if (aimedNpc) {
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
        if (useItem) useActiveItem(getAimHit());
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
        if (!settingsOpen || !bindingCaptureName || event.target.closest('[data-binding]')
            || settingsCloseButton.contains(event.target)) return;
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
    commandBlockCloseButton.addEventListener('click', closeCommandBlockEditor);
    nameTagCancel.addEventListener('click', closeNameTagEditor);
    nameTagForm.addEventListener('submit', (event) => {
        event.preventDefault();
        saveNameTag();
    });
    commandBlockSaveButton.addEventListener('click', saveCommandBlockSource);
    commandBlockImportButton.addEventListener('click', () => commandBlockImport.click());
    commandBlockImport.addEventListener('change', async () => {
        const file = commandBlockImport.files?.[0];
        if (!file) return;
        if (file.size > 100_000) {
            commandBlockStatus.textContent = '文件不能超过 100000 字节。';
            return;
        }
        const key = commandBlockEditorKey;
        try {
            const source = await file.text();
            if (commandBlockEditorOpen && commandBlockEditorKey === key) {
                commandBlockSource.value = source;
                commandBlockStatus.textContent = `已导入 ${file.name}，点击“保存代码”生效。`;
            }
        } catch (error) {
            commandBlockStatus.textContent = `导入失败：${error.message}`;
        }
        commandBlockImport.value = '';
    });
    touchControlsInput.addEventListener('change', () => {
        gameSettings.touchControls = touchControlsInput.checked;
        saveGameSettings();
        syncTouchControls();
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

function updateGameplay(delta, now) {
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
        if (!isDead && !inventoryOpen && !commandOpen && !settingsOpen && !commandBlockEditorOpen && !nameTagOpen) {
            updateFaceHighlight();
            updateMining(now);
        } else {
            faceHighlight.visible = false;
            if (commandOpen || settingsOpen || commandBlockEditorOpen || nameTagOpen) resetMiningTarget();
        }
    }
}

initializeWorldStorage();
initializeRendering();
renderInventory();
renderSettings();
resize();
Promise.all([
    import('../../omg-lang/interpreter.js'),
    import('../../omg-lang/modules/blockverse.js')
]).then(([language, module]) => {
    commandRuntime = { OmgInterpreter: language.OmgInterpreter, parse: language.parse,
        createBlockverseModule: module.createBlockverseModule };
    for (const [key, source] of commandBlockScripts) compileCommandBlock(key, source);
}).catch((error) => console.error('OMG-Lang 解释器加载失败。', error));
window.setInterval(runCommandBlockTick, 200);
setupInput();
setupTouchControls();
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
