
const COL0 = Object.assign({}, COL);
const BIOMES = [
  {
    key: 'ashen', name: '灰燼隘口', col: {},
    strata: [0x8f8474, 0x3c3f4c, 0x66564a, 0x767a86, 0x70503f, 0x4c4f5c, 0x9a8e7c, 0x55483e],
    hemi: [0x6d83bd, 0x1c1f2a, 1.15], moon: [0xa9c0f6, 1.55], fill: [0x4a5f96, .3], moonPos: [14, 44, -34],
    clear: [.0035, .005, .011], mistAmb: [.05, .08, .14], mist: [-.3, .42, .75, .1], sky: [.012, .022, .045], lift: [.010, .016, .030], sat: .92, expo: 1, sprAmb: [.05, .065, .1],
    cover: [0, .55, .3, .5], coverCol: [1, 1, 1], coverP: [.7, .6, 0, 0],
    wat: [0, 1, 1, 0], watA: [.012, .02, .03], watB: [.3, .4, .5], fall: [0, 1, 1, 0], fallA: [.022, .034, .054], fallB: [.2, .27, .38], spray: 'water',
    relief: [1.7, .5, 1, 0], puddles: 11, ponds: 1, sway: 1, wind: 1,
    wx: { n: [.05, 0], velA: [.35, -.12, .18], swayA: [.5, .5], sizeA: [.03, .055], colA: [.75, .8, .95, 1], alA: [.5, 0, 0], yA: [-1, 9], velB: [0, 0, 0], swayB: [0, 0], sizeB: [.05, .05], colB: [1, 1, 1, 1], alB: [0, 0, 0], yB: [0, 1], amb: [.1, .14, .22] },
    mobs: { ghoul: 1.6, wraith: 1.6, necro: 1.5 }, early: { wraith: 3, necro: 5 }, boss: ['giant', 'ogre'], tints: { wisp: [.75, .6, 1.3] }, wispHex: 0xb090ff,
    trees: [['tree', 13, 2.6, 4.6]], stumps: 6, rocks: 70, tufts: 320, webs: 4,
  },
  {
    key: 'frost', name: '霜降之地',
    col: { stone: 0x6f7b90, stoneD: 0x454e60, stoneL: 0x9aa7b8, earth: 0x4b4a50, earthD: 0x2f3038, grass: 0x5a6068, grassD: 0x40454e, moss: 0x55606a, road: 0x7a808c, roadD: 0x555a66, mud: 0x3a3e48, bark: 0x2e2a2a, tuftA: 0x6f7a80, tuftB: 0xa9b4bc, leaf: 0x1d382f, leafL: 0x2c4f42 },
    strata: [0x7d8aa0, 0x3a4254, 0x5d6678, 0x9fb4c8, 0x4b5468, 0x6a7890, 0xb8cadb, 0x475062],
    hemi: [0x86a8e0, 0x323c50, 1.1], moon: [0xc6dcff, 1.38], fill: [0x5f7fb4, .28], moonPos: [16, 42, -34],
    clear: [.0045, .0075, .015], mistAmb: [.1, .14, .21], mist: [-.3, .5, .7, .12], sky: [.03, .05, .085], lift: [.012, .02, .036], sat: .9, expo: .86, sprAmb: [.1, .125, .17],
    cover: [1, .5, .34, .8], coverCol: [.5, .56, .66], coverP: [.74, .85, .32, 0],
    wat: [1, 0, .3, .35], watA: [.03, .075, .12], watB: [.4, .48, .58], fall: [1, 0, .96, 0], fallA: [.1, .17, .27], fallB: [.46, .58, .72], spray: 'none',
    relief: [1.5, .4, 1.15, 0], puddles: 8, ponds: 2, sway: .8, wind: 1.25, beacon: .8,
    wx: { n: [.68, .16], velA: [.55, -1.5, .3], swayA: [.28, 1.1], sizeA: [.055, .1], colA: [1, 1.05, 1.15, 1], alA: [.95, 0, .12], yA: [-3, 15], velB: [2.6, -1.1, 1.3], swayB: [.5, 1.6], sizeB: [.035, .06], colB: [.95, 1, 1.1, 1], alB: [.6, 0, .5], yB: [-2, 9], amb: [.4, .48, .62] },
    mobs: { wolf: 2.4, golem: 1.8, wraith: 1.3, toad: 0, wisp: .5, slime: .6 }, early: { wolf: 2, golem: 6 }, boss: ['jotun'], tints: { wolf: [1.9, 2.0, 2.2], golem: [.8, 1.05, 1.5], wisp: [.5, .9, 1.5], gargoyle: [.9, 1.1, 1.4], toad: [.8, 1.1, 1.4], brute: [1.3, 1.25, 3.0] }, wispHex: 0x80c0ff,
    trees: [['pine', 17, 2.8, 5.4], ['tree', 4, 2.6, 4.2]], stumps: 4, rocks: 52, tufts: 110, webs: 0,
  },
  {
    key: 'fen', name: '泥沼澤地',
    col: { stone: 0x5c6858, stoneD: 0x384234, stoneL: 0x84907a, earth: 0x3b3a28, earthD: 0x24261a, grass: 0x40582c, grassD: 0x2c3e22, moss: 0x4c682e, road: 0x6c6a56, roadD: 0x48483a, mud: 0x2a281c, bark: 0x2c2820, tuftA: 0x486a30, tuftB: 0x7a8a40, leaf: 0x2a4626, leafL: 0x4c6c34 },
    strata: [0x5a5a40, 0x2c3226, 0x4a4030, 0x66705a, 0x3a3020, 0x44503a, 0x777a5c, 0x33382a],
    hemi: [0x4f9482, 0x1a2218, 1.05], moon: [0xa6e6c4, 1.3], fill: [0x2f6f66, .3], moonPos: [10, 46, -32],
    clear: [.003, .007, .006], mistAmb: [.035, .1, .075], mist: [-.1, .62, 1.1, .12], sky: [.018, .05, .036], lift: [.008, .02, .016], sat: .94, expo: 1.02, sprAmb: [.04, .08, .065],
    cover: [.85, .8, 1.1, .55], coverCol: [.075, .125, .05], coverP: [.92, .3, .4, 0],
    wat: [3, .3, .55, 0], watA: [.012, .026, .012], watB: [.1, .2, .045], fall: [0, .8, .9, 0], fallA: [.016, .034, .018], fallB: [.17, .27, .18], spray: 'water',
    relief: [1.0, .3, .7, 0], puddles: 15, ponds: 4, sway: .6, wind: .7,
    wx: { n: [.045, .09], velA: [.12, .02, .08], swayA: [1.3, .45], sizeA: [.05, .085], colA: [1.3, 1.9, .4, 0], alA: [1, 1.3, 0], yA: [.3, 3.4], velB: [.2, -.07, .12], swayB: [.6, .4], sizeB: [.03, .05], colB: [.7, .95, .7, 1], alB: [.5, 0, 0], yB: [-1, 7], amb: [.09, .2, .15] },
    mobs: { toad: 3.5, wisp: 2.4, spider: 2, brood: 2, slime: 1.6, mummy: 0, bomber: .5 }, early: { toad: 2, wisp: 3, brood: 6 }, boss: ['queen'], tints: { golem: [.75, 1.0, .6], wisp: [.5, 1.4, .7], wolf: [.7, .75, .6], gargoyle: [.8, 1, .8] }, wispHex: 0x70ffa0,
    trees: [['willow', 9, 3.0, 4.6], ['tree', 5, 2.6, 4.4]], stumps: 8, rocks: 42, tufts: 420, webs: 3,
  },
  {
    key: 'ember', name: '焦燼裂谷',
    col: { stone: 0x403c42, stoneD: 0x242228, stoneL: 0x5e5a62, earth: 0x2e2728, earthD: 0x1c1819, grass: 0x3a2f2c, grassD: 0x261e1c, moss: 0x3a3230, road: 0x5e5652, roadD: 0x3c3634, mud: 0x1e1716, bark: 0x15110f, tuftA: 0x3a2c24, tuftB: 0x6a4a30 },
    strata: [0x3a363c, 0x1c1a20, 0x5a2a22, 0x2a262c, 0x6e3a24, 0x242026, 0x4a4650, 0x301a18],
    hemi: [0x5c5470, 0x2c140e, 1.18], moon: [0xc0b0d0, 1.32], fill: [0xd04a20, .2], moonPos: [18, 40, -32],
    clear: [.008, .004, .006], mistAmb: [.09, .05, .05], mist: [-.3, .5, .9, .1], sky: [.02, .006, .002], lift: [.02, .011, .012], sat: .96, expo: 1, sprAmb: [.09, .05, .04],
    cover: [.8, .74, 1.0, .6], coverCol: [.1, .092, .1], coverP: [.97, .4, .4, 0],
    wat: [2, 1, 1.5, .5], watA: [.22, .02, 0], watB: [.03, .026, .03], fall: [2, .45, 1.2, 0], fallA: [2.1, .56, .07], fallB: [.2, .02, .008], spray: 'lava',
    relief: [1.9, .7, 1.1, 0], puddles: 0, ponds: 2, sway: .7, wind: .9, bankGlow: 1, vein: 1,
    wx: { n: [.26, .12], velA: [.3, -.42, .16], swayA: [.5, .7], sizeA: [.035, .07], colA: [.3, .28, .3, 1], alA: [.85, 0, 0], yA: [-3, 14], velB: [.2, .85, .12], swayB: [.7, .9], sizeB: [.03, .05], colB: [2.6, .9, .14, 0], alB: [1, 2.2, .3], yB: [-2, 10], amb: [.5, .3, .26] },
    mobs: { bomber: 2.4, gargoyle: 2, golem: 1.8, toad: 0, slime: .5, wisp: 1.4 }, early: { bomber: 2, gargoyle: 4, golem: 6 }, boss: ['colossus'], tints: { golem: [1.5, .5, .26], wolf: [.75, .45, .4], wisp: [1.5, .6, .2], gargoyle: [1.2, .7, .6], toad: [1.2, .7, .5] }, wispHex: 0xff8030,
    trees: [['charred', 11, 2.6, 4.4]], stumps: 4, rocks: 80, tufts: 40, webs: 0,
  },
  {
    key: 'dunes', name: '暮色高台',
    col: { stone: 0xb08e6c, stoneD: 0x7a5c48, stoneL: 0xd4b48c, earth: 0xa88c66, earthD: 0x7c6448, grass: 0xbca27a, grassD: 0x927856, moss: 0x7a7444, road: 0xa89478, roadD: 0x786652, mud: 0x64503a, bark: 0x4c3a28, tuftA: 0x8a8048, tuftB: 0xc0a860, leaf: 0x38582e, leafL: 0x66863e },
    strata: [0xb8845c, 0x8e5a40, 0xd6b080, 0x744a38, 0xc89866, 0x9c6a4c, 0xe4cca0, 0x805640],
    hemi: [0x6a6fc0, 0x3c3040, 1.1], moon: [0xd6c8ff, 1.5], fill: [0x2f8f9a, .34], moonPos: [26, 24, -36],
    clear: [.006, .005, .014], mistAmb: [.07, .07, .13], mist: [-.3, .4, .5, .1], sky: [.03, .03, .06], lift: [.014, .012, .03], sat: .95, expo: .9, sprAmb: [.08, .075, .11],
    cover: [.9, .76, .9, .6], coverCol: [.42, .33, .22], coverP: [.95, .5, .25, .05],
    wat: [0, 1, 1, 0], watA: [.008, .04, .045], watB: [.3, .4, .4], fall: [0, 1, 1, 0], fallA: [.02, .06, .07], fallB: [.24, .36, .38], spray: 'water',
    relief: [1.4, .25, .8, .55], puddles: 0, ponds: 2, sway: 1.3, wind: 1.2, beacon: .62,
    wx: { n: [.1, .22], velA: [.5, -.05, .25], swayA: [.6, .5], sizeA: [.03, .05], colA: [.95, .78, .6, 1], alA: [.5, 0, 0], yA: [-1, 8], velB: [4.2, -.1, 1.9], swayB: [.25, 1.2], sizeB: [.025, .045], colB: [.9, .72, .55, 1], alB: [.42, 0, .9], yB: [-.5, 4.5], amb: [.3, .22, .3] },
    mobs: { mummy: 3, scarab: 2.4, spider: .6, bomber: 1.3, ghoul: 1.3, toad: 0, slime: .4 }, early: { mummy: 4, scarab: 2 }, boss: ['king'], tints: { golem: [1.5, 1.1, .72], wolf: [1.5, 1.2, .8], wisp: [1.4, 1.0, .4], gargoyle: [1.5, 1.2, .9], toad: [1.3, 1.1, .7] }, wispHex: 0xffc060,
    trees: [['palm', 9, 3.0, 4.6], ['tree', 2, 2.4, 3.4]], stumps: 2, rocks: 44, tufts: 150, webs: 0,
  },
  {
    key: 'blood', name: '血月古堡',
    col: { stone: 0x4c3c44, stoneD: 0x2c2028, stoneL: 0x725862, earth: 0x35252b, earthD: 0x20151a, grass: 0x42262e, grassD: 0x2b181f, moss: 0x4e2630, road: 0x625058, roadD: 0x40333a, mud: 0x2a181e, bark: 0x23161a, tuftA: 0x5c2630, tuftB: 0x8f3a44, leaf: 0x5a1822, leafL: 0x8a2834 },
    strata: [0x523640, 0x2a1a22, 0x6e2a34, 0x3e2a34, 0x7a343e, 0x281820, 0x664852, 0x3a1c24],
    hemi: [0xb45468, 0x2a1218, 1.12], moon: [0xff7888, 1.48], fill: [0x9e2a42, .32], moonPos: [20, 38, -34],
    clear: [.011, .003, .005], mistAmb: [.12, .038, .055], mist: [-.25, .48, .85, .12], sky: [.035, .008, .014], lift: [.02, .008, .012], sat: .98, expo: .98, sprAmb: [.1, .04, .05],
    cover: [.6, .55, .45, .5], coverCol: [.22, .06, .08], coverP: [.82, .5, .2, 0],
    wat: [0, 1, 1, 0], watA: [.05, .008, .012], watB: [.38, .12, .16], fall: [0, 1, 1, 0], fallA: [.09, .018, .024], fallB: [.42, .16, .2], spray: 'water',
    relief: [1.65, .48, 1.05, 0], puddles: 10, ponds: 2, sway: 1.0, wind: 1.05,
    wx: { n: [.16, .1], velA: [.42, -.28, .22], swayA: [.8, .6], sizeA: [.045, .075], colA: [1.3, .3, .38, 1], alA: [.85, 0, 0], yA: [-2, 12], velB: [.2, .4, .12], swayB: [.7, .7], sizeB: [.03, .05], colB: [2.2, .35, .45, 0], alB: [.9, 1.4, .1], yB: [-1, 9], amb: [.36, .12, .16] },
    mobs: { bloodbat: 3.0, bloodknight: 2.4, crimson: 2.6, bloodmage: 1.8, bat: 1.4, ghoul: 1.5, wraith: 1.2 }, early: { bloodbat: 2, crimson: 3, bloodknight: 4, bloodmage: 6 }, boss: ['vamplord'], tints: { bat: [1.5, .5, .6], ghoul: [1.5, .55, .65], wisp: [1.6, .35, .45] }, wispHex: 0xff5068,
    trees: [['tree', 12, 2.8, 4.8], ['willow', 4, 2.8, 4.2]], stumps: 5, rocks: 60, tufts: 260, webs: 3,
  },
  {
    key: 'crystal', name: '晶耀深淵',
    col: { stone: 0x4c5884, stoneD: 0x2b3252, stoneL: 0x7c8cc0, earth: 0x303656, earthD: 0x1d2038, grass: 0x34466e, grassD: 0x222e4d, moss: 0x3b5882, road: 0x626c96, roadD: 0x424a6c, mud: 0x242a44, bark: 0x282644, tuftA: 0x486ea8, tuftB: 0x82b4f0, leaf: 0x2a4686, leafL: 0x4e7ad0 },
    strata: [0x586698, 0x2a3052, 0x484e82, 0x7a8ac2, 0x3a3e6c, 0x5264a0, 0x90a8dc, 0x323860],
    hemi: [0x7898f2, 0x201c42, 1.15], moon: [0xb4c8ff, 1.45], fill: [0x7a4cd8, .35], moonPos: [14, 46, -34],
    clear: [.004, .004, .016], mistAmb: [.07, .07, .19], mist: [-.2, .45, .78, .11], sky: [.016, .018, .058], lift: [.012, .014, .036], sat: 1.02, expo: .96, sprAmb: [.07, .08, .16],
    cover: [.7, .6, .4, .55], coverCol: [.14, .18, .36], coverP: [.85, .6, .3, 0],
    wat: [0, 1, 1, 0], watA: [.018, .028, .075], watB: [.3, .45, .72], fall: [0, 1, 1, 0], fallA: [.035, .055, .12], fallB: [.38, .55, .86], spray: 'water',
    relief: [1.8, .55, 1.15, .3], puddles: 8, ponds: 3, sway: .75, wind: .85,
    wx: { n: [.14, .14], velA: [.18, .32, .12], swayA: [1.0, .6], sizeA: [.04, .07], colA: [.7, 1.2, 2.4, 0], alA: [1.0, 1.8, .1], yA: [.2, 11], velB: [.22, -.15, .15], swayB: [.8, .5], sizeB: [.035, .06], colB: [1.4, .75, 2.4, 0], alB: [.9, 1.4, 0], yB: [-1, 10], amb: [.16, .18, .4] },
    mobs: { crystalgolem: 2.5, arcanewraith: 2.4, starwisp: 2.8, crystalbug: 2.6, golem: 1.4, wisp: 1.5, gargoyle: 1.2 }, early: { starwisp: 2, crystalbug: 2, arcanewraith: 4, crystalgolem: 6 }, boss: ['crystaltitan'], tints: { golem: [.7, .9, 1.7], wisp: [.8, 1.1, 1.9], gargoyle: [.8, .9, 1.6] }, wispHex: 0x90b8ff,
    trees: [['pine', 11, 2.8, 5.0], ['charred', 4, 2.6, 4.0]], stumps: 4, rocks: 78, tufts: 190, webs: 0,
  },
  {
    key: 'blight', name: '瘟疫枯林',
    col: { stone: 0x525c48, stoneD: 0x31382a, stoneL: 0x768266, earth: 0x363a24, earthD: 0x202416, grass: 0x465824, grassD: 0x2e3b18, moss: 0x587228, road: 0x5e6248, roadD: 0x3e4230, mud: 0x262a18, bark: 0x24261a, tuftA: 0x5c7c26, tuftB: 0x90aa38, leaf: 0x425c1e, leafL: 0x6c8c2c },
    strata: [0x545c3c, 0x2a3220, 0x4c4e2e, 0x68744c, 0x383e24, 0x485630, 0x7c8654, 0x303622],
    hemi: [0x7eb252, 0x1c2414, 1.08], moon: [0xc4ea8a, 1.32], fill: [0x528e34, .32], moonPos: [12, 44, -32],
    clear: [.004, .008, .003], mistAmb: [.06, .13, .04], mist: [-.1, .65, 1.15, .14], sky: [.024, .052, .016], lift: [.012, .024, .009], sat: .98, expo: 1.0, sprAmb: [.06, .11, .04],
    cover: [.88, .82, 1.0, .55], coverCol: [.1, .16, .04], coverP: [.92, .35, .35, 0],
    wat: [3, .4, .6, 0], watA: [.022, .052, .012], watB: [.18, .38, .06], fall: [0, .9, .95, 0], fallA: [.035, .075, .018], fallB: [.26, .46, .1], spray: 'water',
    relief: [1.25, .4, .85, 0], puddles: 14, ponds: 3, sway: .7, wind: .75,
    wx: { n: [.14, .12], velA: [.18, .12, .12], swayA: [1.2, .5], sizeA: [.045, .08], colA: [.95, 2.0, .35, 0], alA: [.95, 1.4, 0], yA: [.2, 5.5], velB: [.25, -.12, .15], swayB: [.7, .4], sizeB: [.035, .06], colB: [.7, 1.1, .45, 1], alB: [.6, 0, 0], yB: [-1, 8], amb: [.14, .26, .09] },
    mobs: { plaguerat: 3.0, toxicslime: 2.5, plaguebomber: 2.2, venomtoad: 2.4, rotbrute: 2.2, rat: 1.4, slime: 1.4, toad: 1.4 }, early: { plaguerat: 2, toxicslime: 3, plaguebomber: 4, venomtoad: 5, rotbrute: 7 }, boss: ['plaguelord'], tints: { slime: [.9, 1.5, .4], toad: [.9, 1.4, .4], brute: [.8, 1.4, .5] }, wispHex: 0x98ff48,
    trees: [['willow', 8, 3.0, 4.8], ['charred', 6, 2.6, 4.2]], stumps: 9, rocks: 48, tufts: 360, webs: 4,
  },
  {
    key: 'storm', name: '雷鳴高地',
    col: { stone: 0x525e74, stoneD: 0x2e3646, stoneL: 0x7e8ca4, earth: 0x353c4a, earthD: 0x202530, grass: 0x3a4a5a, grassD: 0x263240, moss: 0x3e5668, road: 0x626c7c, roadD: 0x424a58, mud: 0x242a34, bark: 0x22262e, tuftA: 0x486274, tuftB: 0x7496ac, leaf: 0x243e48, leafL: 0x385e6a },
    strata: [0x58667e, 0x2c3444, 0x465268, 0x7686a0, 0x3a4458, 0x506078, 0x8ea0ba, 0x303848],
    hemi: [0x6e98d8, 0x1a2232, 1.15], moon: [0xb8d8ff, 1.5], fill: [0x4c82d8, .38], moonPos: [16, 44, -34],
    clear: [.003, .006, .014], mistAmb: [.06, .1, .18], mist: [-.25, .5, .82, .13], sky: [.016, .028, .06], lift: [.01, .018, .034], sat: .95, expo: .94, sprAmb: [.07, .1, .16],
    cover: [.65, .6, .4, .5], coverCol: [.16, .24, .34], coverP: [.8, .55, .25, 0],
    wat: [0, 1.2, 1.1, 0], watA: [.015, .03, .055], watB: [.35, .52, .72], fall: [0, 1.2, 1.1, 0], fallA: [.03, .05, .09], fallB: [.42, .62, .85], spray: 'water',
    relief: [1.95, .65, 1.2, .25], puddles: 14, ponds: 2, sway: 1.45, wind: 1.55,
    wx: { n: [.6, .14], velA: [1.4, -3.6, .7], swayA: [.15, .6], sizeA: [.035, .06], colA: [.75, .92, 1.2, 1], alA: [.85, 0, .6], yA: [-2, 15], velB: [2.4, -.5, 1.1], swayB: [.6, 1.2], sizeB: [.035, .06], colB: [.8, 1.35, 2.6, 0], alB: [.9, 1.5, .4], yB: [-1, 10], amb: [.24, .32, .48] },
    mobs: { stormgarg: 2.8, stormwolf: 2.8, thunderdrum: 2.2, wisp: 2.0, starwisp: 1.8, wolf: 1.4, gargoyle: 1.4 }, early: { stormwolf: 2, stormgarg: 3, thunderdrum: 5 }, boss: ['stormlord'], tints: { wolf: [.8, 1.1, 1.8], gargoyle: [.8, 1.1, 1.7], wisp: [.6, 1.2, 2.0] }, wispHex: 0x70d0ff,
    trees: [['pine', 14, 2.8, 5.2], ['tree', 4, 2.6, 4.0]], stumps: 5, rocks: 68, tufts: 220, webs: 0,
  },
  {
    key: 'abyss', name: '虛空冥域',
    col: { stone: 0x3e344e, stoneD: 0x221b2e, stoneL: 0x62527a, earth: 0x261f34, earthD: 0x161220, grass: 0x2e2440, grassD: 0x1d162a, moss: 0x3c2856, road: 0x524668, roadD: 0x342c44, mud: 0x1a1424, bark: 0x1a1422, tuftA: 0x4e3274, tuftB: 0x8a58c2, leaf: 0x341c54, leafL: 0x5c348c },
    strata: [0x46385a, 0x20182e, 0x582c6e, 0x322646, 0x6a3684, 0x1c1428, 0x5e4a7a, 0x2a1a3a],
    hemi: [0x9264d8, 0x181024, 1.16], moon: [0xc89eff, 1.46], fill: [0x8c34c8, .35], moonPos: [18, 42, -34],
    clear: [.007, .003, .014], mistAmb: [.1, .045, .16], mist: [-.25, .52, .92, .12], sky: [.024, .01, .048], lift: [.018, .01, .032], sat: 1.04, expo: .98, sprAmb: [.09, .045, .14],
    cover: [.78, .72, .9, .58], coverCol: [.12, .06, .18], coverP: [.9, .45, .35, 0],
    wat: [2, .8, 1.3, .4], watA: [.12, .02, .22], watB: [.04, .02, .06], fall: [2, .45, 1.1, 0], fallA: [1.3, .35, 2.2], fallB: [.14, .03, .22], spray: 'lava',
    relief: [1.9, .65, 1.15, .2], puddles: 0, ponds: 2, sway: .8, wind: 1.0, bankGlow: 1, vein: 1,
    wx: { n: [.2, .16], velA: [.25, .42, .14], swayA: [.9, .8], sizeA: [.035, .065], colA: [1.5, .55, 2.6, 0], alA: [1.0, 1.8, .2], yA: [-2, 12], velB: [.3, -.32, .16], swayB: [.6, .7], sizeB: [.03, .055], colB: [.32, .24, .42, 1], alB: [.82, 0, 0], yB: [-2, 13], amb: [.32, .16, .44] },
    mobs: { voidwalker: 3.0, abyssknight: 2.6, arcanewraith: 2.0, necro: 1.8, brood: 1.8, wraith: 1.6, starwisp: 1.5 }, early: { voidwalker: 2, abyssknight: 3, arcanewraith: 4, brood: 6 }, boss: ['voidlord'], tints: { necro: [1.1, .7, 1.6], brood: [.9, .5, 1.5], wraith: [1.2, .6, 1.8] }, wispHex: 0xc870ff,
    trees: [['charred', 10, 2.6, 4.6], ['willow', 4, 2.8, 4.2]], stumps: 5, rocks: 75, tufts: 160, webs: 3,
  },
];
const BIOME = { start: 0 };
function biomeFor(index) { return BIOMES[((BIOME.start + index) % BIOMES.length + BIOMES.length) % BIOMES.length]; }
function applyBiomePalette(b) { Object.assign(COL, COL0); for (const k in b.col) COL[k] = C(b.col[k]); }

const LOOK = { cur: null, to: null, bio: null };
function lookOf(b) {
  return { hs: C(b.hemi[0]), hg: C(b.hemi[1]), hi: [b.hemi[2]], mc: C(b.moon[0]), mi: [b.moon[1]], fc: C(b.fill[0]), fi: [b.fill[1]], clear: b.clear.slice(), mAmb: b.mistAmb.slice(), mist: b.mist.slice(), sky: b.sky.slice(), lift: b.lift.slice(), grade: [b.sat, b.expo], amb: b.sprAmb.slice(), wamb: b.wx.amb.slice() };
}
const _lc = new THREE.Color();
function applyLook(L) {
  LT.hemi.color.setRGB(L.hs[0], L.hs[1], L.hs[2]); LT.hemi.groundColor.setRGB(L.hg[0], L.hg[1], L.hg[2]); LT.hemi.intensity = L.hi[0];
  LT.moon.color.setRGB(L.mc[0], L.mc[1], L.mc[2]); LT.moon.intensity = L.mi[0]; LT.fill.color.setRGB(L.fc[0], L.fc[1], L.fc[2]); LT.fill.intensity = L.fi[0];
  R.renderer.setClearColor(_lc.setRGB(L.clear[0], L.clear[1], L.clear[2]), 1);
  const a = R.mats.atmo.uniforms, c = R.mats.comp.uniforms;
  a.uMistAmb.value.set(L.mAmb[0], L.mAmb[1], L.mAmb[2]); a.uMist.value.set(L.mist[0], L.mist[1], L.mist[2], L.mist[3]);
  SH.uSky.value.setRGB(L.sky[0], L.sky[1], L.sky[2]); c.uLift.value.set(L.lift[0], L.lift[1], L.lift[2]); c.uGrade.value.y = L.grade[0]; R.exposure = L.grade[1];
  FX.alpha.mesh.material.uniforms.uAmb.value.set(L.amb[0], L.amb[1], L.amb[2]); WX.u.uAmb.value.set(L.wamb[0], L.wamb[1], L.wamb[2]);
}
function setBiomeLook(B, instant) {
  const b = B.bio; LOOK.bio = b; LOOK.to = lookOf(b);
  if (instant || !LOOK.cur) LOOK.cur = lookOf(b);
  SH.uCover.value.fromArray(b.cover); SH.uCoverCol.value.fromArray(b.coverCol); SH.uCoverP.value.fromArray(b.coverP);
  SH.uWat.value.fromArray(b.wat); SH.uWatA.value.fromArray(b.watA); SH.uWatB.value.fromArray(b.watB); SH.uWind.value = b.sway;
  const f = MAT.fall.uniforms; f.uFP.value.fromArray(b.fall); f.uFA.value.fromArray(b.fallA); f.uFB.value.fromArray(b.fallB);
  setWeather(b.wx, instant);
  const m = B.mirrored, p = b.moonPos; LT.moon.position.set(m ? p[2] : p[0], p[1], m ? p[0] : p[2]); LT.moon.target.position.set(0, 0, 0);
  applyLook(LOOK.cur);
}
function updateBiomeLook(dt) {
  if (!LOOK.cur) return;
  const k = 1 - Math.exp(-dt * 1.6), a = LOOK.cur, b = LOOK.to;
  for (const key in a) { const x = a[key], y = b[key]; for (let i = 0; i < x.length; i++) x[i] += (y[i] - x[i]) * k; }
  applyLook(a); WX.fade = Math.min(1, WX.fade + dt * .5); WX.u.uFade.value = WX.fade;
}
