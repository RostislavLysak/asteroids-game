import { Container, Graphics, Sprite } from "pixi.js";
import { GAME_CONFIG } from "../config/gameConfig";

export default class Asteroid extends Container {
  constructor(texture) {
    super();
    this._hitCircle = null;
    this._vx = 0;
    this._vy = 0;
    this._rotationSpeed = this._getRandomRotationSpeed();

    this._init(texture);
  }

  _init(texture) {
    this._createSprite(texture);
    this._createHitCircle();
    this._setScale();
    this._respawn();
  }

  _getRandomRotationSpeed() {
    return (Math.random() - 0.5) * GAME_CONFIG.asteroid.rotationSpeed;
  }

  _createSprite(texture) {
    const sprite = new Sprite(texture);
    sprite.anchor.set(0.5);
    this.addChild(sprite);
  }

  _createHitCircle() {
    this._hitCircle = new Graphics();
    this._hitCircle.circle(0, 0, GAME_CONFIG.asteroid.hitCircleRadius).fill();
    this._hitCircle.alpha = 0;
    this.addChild(this._hitCircle);
  }

  _setScale() {
    const { minScale, maxScale } = GAME_CONFIG.asteroid;
    const scale = minScale + Math.random() * (maxScale - minScale);
    this.scale.set(scale);
  }

  _respawn() {
    const { minSpeed, maxSpeed, driftRange } = GAME_CONFIG.asteroid;
    const halfWidth = this.width / 2;
    this.x = halfWidth + Math.random() * (GAME_CONFIG.scene.width - this.width);
    this.y = -this.height - Math.random() * GAME_CONFIG.scene.height;
    this._vx = (Math.random() - 0.5) * driftRange;
    this._vy = minSpeed + Math.random() * (maxSpeed - minSpeed);
  }

  _handleScreenBounds() {
    const { width, height } = GAME_CONFIG.scene;
    const halfWidth = this.width / 2;
    if (this.x < halfWidth) {
      this.x = halfWidth;
      this._vx *= -1;
    }
    if (this.x > width - halfWidth) {
      this.x = width - halfWidth;
      this._vx *= -1;
    }
    if (this.y > height + this.height) this._respawn();
  }

  update(deltaTime = 0) {
    this.rotation += deltaTime * this._rotationSpeed;
    this.x += this._vx * deltaTime;
    this.y += this._vy * deltaTime;
    this._handleScreenBounds();
  }

  remove() {
    this.destroy({ children: true });
  }

  get hitCircle() {
    return this._hitCircle;
  }
}
