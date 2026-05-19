import "./style.css";
import { Application, Sprite, Container } from "pixi.js";
import { AssetLoader } from "./Loader";
import Ship from "./components/Ship";
import Boss from "./components/Boss";
import Popup from "./components/Popup";
import Asteroid from "./components/Asteroid";
import { GAME_CONFIG } from "./config/gameConfig";
import {KEYS, TEXT} from './constants';
import { hitTestCircle, keyboard } from "./utils";
import BulletCounter from './components/BulletCounter.js';
import {Timer} from './components/Timer.js';

class App {
  constructor() {
    this._app = new Application();
    this._loader = null;
    this._ship = null;
    this._bulletCounter = null;
    this._timer = null;
    this._boss = null;
    this._transitionPopup = null;
    this._mainContainer = null;

    this._bullets = [];
    this._asteroids = [];
    this._bossBullets = [];

    this._level = 1;
    this._levelConfig = GAME_CONFIG.level[this._level];
    this._shipVx = 0;
    this._popupTransitionTime = 0;

    this._keyboard = {};
  }

  async init() {
    const {scene: { width, height }} = GAME_CONFIG;
    await this._app.init({
      width,
      height,
    });
    document.querySelector("#app").appendChild(this._app.canvas);

    await this._loadAssets();
    this._createComponents();
  }

  async _loadAssets() {
    this._loader = new AssetLoader();
    await this._loader.load();
  }

  _createComponents() {
    this._createBg();
    this._createMainContainer();
    this._createShip();
    this._createBulletCounter();
    this._createTimer();
    this._createPopup();
  }

  _createBg() {
    const bg = new Sprite(this._loader.get("space"));
    this._app.stage.addChild(bg);
  }

  _createMainContainer() {
    this._mainContainer = this._app.stage.addChild(new Container());
  }

  _createShip() {
    this._ship = this._mainContainer.addChild(new Ship(this._loader.get("ship")));
  }

  _createBulletCounter() {
    this._bulletCounter = this._app.stage.addChild(new BulletCounter(this._levelConfig.maxBullets));
  }

  _createTimer() {
    this._timer = this._app.stage.addChild(new Timer(this._levelConfig.duration));
  }

  _createPopup() {
    this._app.stage.addChild(new Popup("", 0, TEXT.START, () => this._startGame()));
  }

  /* ===================== START GAME ===================== */

  _startGame() {
    this._setupKeyboard();
    this._createAsteroids();
    this._app.ticker.add(this._gameLoop, this);
  }

  _createAsteroids() {
    Array.from({
      length: this._levelConfig.asteroidsCount,
    }).forEach(() => {
      const asteroid = this._mainContainer.addChild(new Asteroid(this._loader.get("asteroid")));
      this._asteroids.push(asteroid);
    });
  }

  _setupKeyboard() {
    this._keyboard.left = keyboard(KEYS.Left);
    this._keyboard.right = keyboard(KEYS.Right);
    this._keyboard.space = keyboard(KEYS.Shoot, () => {
      this._shoot();
    });
  }

  /* ===================== GAME LOOP ===================== */

  _gameLoop({deltaTime = 0}) {
    this._updateShip(deltaTime);
    this._timer.update(deltaTime);
    this._updateBullets(deltaTime, this._bullets);
    this._updateBullets(deltaTime, this._bossBullets);
    this._updateAsteroids(deltaTime);
    this._updateBoss(deltaTime);
    this._checkCollisions();
  }

  /* ===================== TRANSITION ===================== */

  _showTransition() {
    this._popupTransitionTime = 0;
    this._transitionPopup = this._app.stage.addChild(new Popup(TEXT.WIN));
    this._bulletCounter.visible = false;
    this._timer.visible = false;

    this._app.ticker.remove(this._gameLoop, this);
    this._app.ticker.add(this._transition, this);
  }

  _transition({deltaTime = 0}) {
    this._popupTransitionTime += deltaTime / 60;

    if (this._popupTransitionTime >= GAME_CONFIG.levelTransition) {
      this._transitionPopup.remove();
      this._transitionPopup = null;
      this._setNextLevel();
      this._app.ticker.remove(this._transition, this);
      this._app.ticker.add(this._gameLoop, this);
    }
  }

  _setNextLevel() {
    this._level++;
    this._levelConfig = GAME_CONFIG.level[this._level];
    this._bulletCounter.setBullets(this._levelConfig.maxBullets);
    this._timer.setTime(this._levelConfig.duration);
    this._bulletCounter.visible = true;
    this._timer.visible = true;
    this._boss = this._mainContainer.addChild(new Boss(this._loader.get("boss")));
  }

  /* ===================== SHIP ===================== */

  _shoot() {
    if (!this._bulletCounter.hasBullets) return;
    const bullet = this._ship.shoot();
    this._bulletCounter.spendBullet();
    this._bullets.push(bullet);
    this._mainContainer.addChild(bullet);
  }

  _updateShip(deltaTime = 0) {
    this._updateVx();
    this._ship.move(deltaTime * this._shipVx);
    this._limitShipMovementX();
  }

  _updateVx() {
    const { acceleration } = GAME_CONFIG.ship;
    if (this._keyboard.left.isDown) {
      this._shipVx -= acceleration;
    } else if (this._keyboard.right.isDown) {
      this._shipVx += acceleration;
    } else {
      this._slowDownShipVx();
    }
    this._limitMaxShipVx();
  }

  _limitMaxShipVx() {
    const { maxSpeed } = GAME_CONFIG.ship;
    this._shipVx = Math.max(-maxSpeed, Math.min(maxSpeed, this._shipVx));
  }

  _slowDownShipVx() {
    const { deceleration } = GAME_CONFIG.ship;
    if (this._shipVx > 0) this._shipVx -= deceleration;
    if (this._shipVx < 0) this._shipVx += deceleration;
    if (Math.abs(this._shipVx) < deceleration) {
      this._shipVx = 0;
    }
  }

  _limitShipMovementX() {
    const halfWidth = this._ship.width / 2;
    if (this._ship.x - halfWidth <= 0) {
      this._ship.x = halfWidth;
      this._shipVx = 0;
    }
    if (this._ship.x + halfWidth >= GAME_CONFIG.scene.width) {
      this._ship.x = GAME_CONFIG.scene.width - halfWidth;
      this._shipVx = 0;
    }
  }

  /* ===================== BOSS ===================== */

  _updateBoss(deltaTime = 0) {
    if (!this._boss || !this._boss.parent) return;
    this._boss.update(deltaTime);
    if (this._boss.canShoot(deltaTime)) {
      const bullet = this._boss.shoot();
      this._bossBullets.push(bullet);
      this._mainContainer.addChild(bullet);
    }
  }

  /* ===================== BULLETS ===================== */

  _updateBullets(deltaTime = 0, bulletsArr = []) {
    bulletsArr.forEach((bullet, i) => {
      bullet.update(deltaTime);
      if (bullet.isOffScreen()) {
        bullet.remove();
        bulletsArr.splice(i, 1);

        if (this._isGameOver()) {
          this._gameOver();
        }
      }
    });
  }

  /* ===================== ASTEROIDS ===================== */

  _updateAsteroids(deltaTime = 0) {
    this._asteroids.forEach((asteroid) => {
      asteroid.update(deltaTime);
    });
  }

  /* ===================== COLLISION ===================== */

  _checkCollisions() {
    this._checkBulletAsteroidCollisions();
    this._checkBulletBossCollisions();
    this._checkBulletBulletCollisions();
    this._checkBossBulletsCollision();
  }

  _checkBulletAsteroidCollisions() {
    for (let i = 0; i < this._asteroids.length; i++) {
      const asteroid = this._asteroids[i];

      for (let j = 0; j < this._bullets.length; j++) {
        const bullet = this._bullets[j];

        if (!hitTestCircle(bullet.hitCircle, asteroid.hitCircle)) continue;

        asteroid.remove();
        bullet.remove();
        this._asteroids.splice(i, 1);
        this._bullets.splice(j, 1);

        if (this._isGameOver()) {
          this._gameOver();
        } else if (!this._asteroids.length) {
          this._showTransition();
        }

        break;
      }
    }
  }

  _checkBulletBossCollisions() {
    if (!this._boss) return;

    for (let i = 0; i < this._bullets.length; i++) {
      const bullet = this._bullets[i];
      if (!hitTestCircle(bullet.hitCircle, this._boss.hitCircle)) continue;

      bullet.remove();
      this._bullets.splice(i, 1);
      this._boss.takeDamage(GAME_CONFIG.ship.damage);

      if (this._isGameOver()) {
        this._gameOver(this._boss.hp <= 0);
        this._boss.remove();
        this._boss = null;
        break;
      }
    }
  }

  _checkBulletBulletCollisions() {
    this._bullets.forEach((bullet, i) => {
      this._bossBullets.forEach((bossBullet, j) => {
        if (!hitTestCircle(bullet.hitCircle, bossBullet.hitCircle)) return;

        bullet.remove();
        bossBullet.remove();
        this._bullets.splice(i, 1);
        this._bossBullets.splice(j, 1);
      });
    });
  }

  _checkBossBulletsCollision() {
    this._bossBullets.forEach((bullet, i) => {
      if (hitTestCircle(bullet.hitCircle, this._ship.hitCircle)) {

        bullet.remove();
        this._bossBullets.splice(i, 1);
        this._gameOver();
      }
    });
  }

  _isGameOver() {
    const noBulletsLeft = !this._bullets.length && !this._bulletCounter.hasBullets;
    const isBossAlive = this._boss && this._boss.hp > 0;
    const isTimeOver = this._timer.time <= 0;

    return noBulletsLeft && (this._asteroids.length > 0 || isBossAlive) || this._boss && !isBossAlive || isTimeOver;
  }

  /* ===================== RESTART GAME ===================== */

  _gameOver(isWin = false) {
    this._app.ticker.remove(this._gameLoop, this);
    const title = isWin ? TEXT.WIN : TEXT.LOSE;
    this._app.stage.addChild(new Popup(title, GAME_CONFIG.gameOverPopup.alpha, TEXT.RESTART, () => this._restartGame()));
    this._removeListeners();
  }

  _restartGame() {
    this._resetGame();
    this._startGame();
  }

  _resetGame() {
    this._removeListeners();

    this._destroyObjects(this._bullets);
    this._destroyObjects(this._bossBullets);
    this._destroyObjects(this._asteroids);

    this._bullets = [];
    this._asteroids = [];
    this._bossBullets = [];

    this._level = 1;
    this._levelConfig = GAME_CONFIG.level[this._level];
    this._shipVx = 0;
    this._popupTransitionTime = 0;

    this._bulletCounter.setBullets(this._levelConfig.maxBullets);
    this._timer.setTime(this._levelConfig.duration);

    this._ship.position.set(
        GAME_CONFIG.scene.width / 2,
        GAME_CONFIG.scene.height - GAME_CONFIG.ship.yOffset,
    );

    if (this._transitionPopup) {
      this._transitionPopup.remove();
      this._transitionPopup = null;
    }

    if (this._boss) {
      this._boss.remove();
      this._boss = null;
    }
  }

  _destroyObjects(objects = []) {
    objects.forEach((object) => {
      object.destroy({children: true});
    });
  }

  _removeListeners() {
    Object.values(this._keyboard).forEach((key) => {
      key.unsubscribe();
    });
    this._keyboard = {};
  }
}

const app = new App();

app.init();
