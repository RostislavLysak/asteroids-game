import { Container, Graphics, Sprite } from "pixi.js";
import { GAME_CONFIG } from "../config/gameConfig";
import { COLORS } from "../constants";
import { Bullet } from "./Bullet";

export default class Boss extends Container {
  constructor(texture) {
    super();
    this._hitCircle = null;
    this._hpBar = null;
    this._maxHp = GAME_CONFIG.boss.hp;
    this._currentHp = this._maxHp;
    this._lastShot = 0;
    this._targetX = 0;
    this._movePause = 0;

    this._init(texture);
  }

  _init(texture) {
    this._createSprite(texture);
    this._createHitCircle();
    this._createHealthBar();
    this.position.set(GAME_CONFIG.scene.width / 2, GAME_CONFIG.boss.yPosition);
    this._pickTarget();
  }

  _createSprite(texture) {
    const sprite = new Sprite(texture);
    sprite.anchor.set(0.5);
    this.addChild(sprite);
  }

  _createHitCircle() {
    this._hitCircle = new Graphics();
    this._hitCircle
      .circle(0, 0, GAME_CONFIG.boss.radius)
      .fill();
    this._hitCircle.alpha = 0;
    this.addChild(this.hitCircle);
  }

  _createHealthBar() {
    this._createHealthBarBg();
    this._createHealthBarInner();
  }

  _createHealthBarBg() {
    const {
      healthBarBorderWidth,
      healthBarHeight,
      healthBarWidth,
      yPosition,
      healthBarPadding,
    } = GAME_CONFIG.boss;

    const hpBarBg = new Graphics();
    hpBarBg
      .rect(0, 0, healthBarWidth, healthBarHeight)
      .fill(COLORS.HP_BAR_BG)
      .stroke({ color: COLORS.TEXT, width: healthBarBorderWidth });
    hpBarBg.pivot.set(hpBarBg.width / 2, hpBarBg.height / 2);
    hpBarBg.position.y = -this.height / 2 + yPosition + healthBarPadding;
    this.addChild(hpBarBg);
  }

  _createHealthBarInner() {
    const {
      healthBarBorderWidth,
      healthBarHeight,
      healthBarWidth,
      yPosition,
      healthBarPadding,
    } = GAME_CONFIG.boss;
    const padding = healthBarBorderWidth / 2;
    const innerWidth =
      (this.hp / this._maxHp) * (healthBarWidth - healthBarBorderWidth);
    this._hpBar = new Graphics();
    this._hpBar
      .rect(
        -padding,
        -padding,
        Math.max(0, innerWidth),
        healthBarHeight - healthBarBorderWidth,
      )
      .fill(COLORS.HP_BAR);
    this._hpBar.pivot.set(this._hpBar.width / 2, this._hpBar.height / 2);
    this._hpBar.position.y = -this.height / 2 + yPosition + healthBarPadding;
    this.addChild(this._hpBar);
  }

  _updateHp() {
    const { healthBarBorderWidth, healthBarHeight, healthBarWidth } =
      GAME_CONFIG.boss;
    const padding = healthBarBorderWidth / 2;
    const innerWidth =
      (this.hp / this._maxHp) * (healthBarWidth - healthBarBorderWidth);
    this._hpBar.clear();
    this._hpBar
      .rect(
        -padding,
        -padding,
        Math.max(0, innerWidth),
        healthBarHeight - healthBarBorderWidth,
      )
      .fill(COLORS.HP_BAR);
  }

  _pickTarget() {
    const halfWidth = this.width / 2;
    this._targetX =
      halfWidth + Math.random() * (GAME_CONFIG.scene.width - halfWidth * 2);
  }

  update(deltaTime = 0) {
    if (!deltaTime) return;
    if (this._movePause > 0) {
      this._movePause -= deltaTime / 60;
      return;
    }
    const dx = this._targetX - this.x;
    const step = GAME_CONFIG.boss.speed * deltaTime;
    if (Math.abs(dx) <= step) {
      const { moveMinPause, moveMaxPause } = GAME_CONFIG.boss;
      this.x = this._targetX;
      this._movePause =
        moveMinPause + Math.random() * (moveMaxPause - moveMinPause);
      this._pickTarget();
    } else {
      this.x += Math.sign(dx) * step;
    }
  }

  takeDamage(value = 0) {
    this._currentHp = Math.max(0, this.hp - value);
    this._updateHp();
  }

  canShoot(deltaTime = 0) {
    this._lastShot += deltaTime / 60;
    if (this._lastShot >= GAME_CONFIG.boss.shootInterval) {
      this._lastShot = 0;
      return true;
    }
    return false;
  }

  shoot() {
    return new Bullet({
      x: this.x,
      y: this.height / 2 + GAME_CONFIG.bossBullet.padding,
      radius: GAME_CONFIG.bossBullet.radius,
      speed: GAME_CONFIG.bossBullet.speed,
      color: COLORS.BOSS_BULLET,
      direction: 1,
    });
  }

  remove() {
    this.destroy({ children: true });
  }

  get hitCircle() {
    return this._hitCircle;
  }

  get hp() {
    return this._currentHp;
  }
}
