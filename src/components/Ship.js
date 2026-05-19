import { Container, Graphics, Sprite } from "pixi.js";
import { GAME_CONFIG } from "../config/gameConfig";
import { Bullet } from "./Bullet";
import { COLORS } from "../constants";

export default class Ship extends Container {
  constructor(texture) {
    super();
    this._hitCircle = null;
    this._init(texture);
  }

  _init(texture) {
    this._createSprite(texture);
    this._createHitCircle();
    this._setPosition();
  }

  _createSprite(texture) {
    const sprite = new Sprite(texture);
    sprite.anchor.set(0.5);
    this.addChild(sprite);
  }

  _createHitCircle() {
    this._hitCircle = new Graphics();
    this._hitCircle.circle(0, 0, GAME_CONFIG.ship.radius);
    this._hitCircle.fill();
    this._hitCircle.alpha = 0;
    this.addChild(this._hitCircle);
  }

  _setPosition() {
    this.position.set(
      GAME_CONFIG.scene.width / 2,
      GAME_CONFIG.scene.height - GAME_CONFIG.ship.yOffset,
    );
  }
  shoot() {
    return new Bullet({
      x: this.x,
      y: this.y - this.height / 2,
      radius: GAME_CONFIG.shipBullet.radius,
      speed: GAME_CONFIG.shipBullet.speed,
      color: COLORS.SHIP_BULLET,
      direction: -1,
    });
  }

  move(vx) {
    this.x += vx;
  }

  get hitCircle() {
    return this._hitCircle;
  }
}
