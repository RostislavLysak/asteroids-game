export const GAME_CONFIG = {
  scene: {
    width: 1280,
    height: 720,
  },
  level: {
    1: {
      maxBullets: 10,
      duration: 60,
      fontSize: 24,
      asteroidsCount: 10,
    },
    2: {
      maxBullets: 10,
      duration: 60,
      fontSize: 24,
    },
  },
  ship: {
    yOffset: 100,
    maxSpeed: 20,
    acceleration: 1.2,
    deceleration: 1,
    radius: 45,
    damage: 1,
  },
  asteroid: {
    minSpeed: 2,
    maxSpeed: 7,
    minScale: 0.15,
    maxScale: 0.35,
    driftRange: 0.8,
    rotationSpeed: 0.04,
    hitCircleRadius: 250,
  },
  boss: {
    hp: 4,
    speed: 3,
    yPosition: 140,
    shootInterval: 2,
    moveMinPause: 0.25,
    moveMaxPause: 0.7,
    radius: 100,
    healthBarWidth: 120,
    healthBarBorderWidth: 4,
    healthBarHeight: 20,
    healthBarPadding: -95,
  },
  bullet: {
    radius: 3,
    speed: 3,
  },
  shipBullet: {
    radius: 5,
    speed: 12,
  },
  bossBullet: {
    radius: 8,
    speed: 5,
    padding: 20,
  },
  timer: {
    duration: 60,
    fontSize: 24,
    yOffset: 20,
    xOffset: 20,
  },
  bulletCounter: {
    position: 20,
    fontSize: 24,
    maxBullets: 5,
    bulletValue: 1,
  },
  button: {
    width: 240,
    height: 70,
    roundness: 10,
    fontSize: 24,
  },
  popup: {
    fontSize: 48,
  },
  levelTransition: 1.5,
  gameOverPopup: {
    alpha: 0.5
  }
};
