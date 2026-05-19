import { Container, Graphics } from "pixi.js";
import { GAME_CONFIG } from "../config/gameConfig";
import { COLORS } from "../constants";

export class Bullet extends Container {
  constructor({ x = 0, y = 0, radius, speed, color, direction }) {
    super();
    this._hitCircle = null;
    this._radius = radius || GAME_CONFIG.bullet.radius;
    this._speed = speed || GAME_CONFIG.bullet.speed;
    this._color = color || COLORS.BULLET;
    this._direction = direction;
    this._init(x, y);
  }

  _init(x, y) {
    this._createBullet();
    this.position.set(x, y);
  }

  _createBullet() {
    this._hitCircle = new Graphics();
    this._hitCircle.circle(0, 0, this._radius).fill(this._color);

    this.addChild(this._hitCircle);
  }

  update(deltaTime = 0) {
    this.y += deltaTime * this._speed * this._direction;
  }

  isOffScreen() {
    return (
      this.y < -this._radius || this.y > GAME_CONFIG.scene.height + this._radius
    );
  }

  remove() {
    this.destroy({ children: true });
  }

  get hitCircle() {
    return this._hitCircle;
  }
}
