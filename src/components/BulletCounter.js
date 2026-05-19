import { Container, Text } from "pixi.js";
import { COLORS } from "../constants";
import { GAME_CONFIG } from "../config/gameConfig";

export default class BulletCounter extends Container {
  constructor(maxBullets = GAME_CONFIG.bulletCounter.maxBullets) {
    super();
    this._maxBullets = maxBullets;
    this._bulletsLeft = this._maxBullets;
    this._text = null;
    this._init();
  }

  _init() {
    this._text = new Text({
      text: this._getFormattedText(),
      style: {
        fill: COLORS.TEXT,
        fontSize: GAME_CONFIG.bulletCounter.fontSize,
      },
    });
    this.addChild(this._text);
    this.position.set(GAME_CONFIG.bulletCounter.position);
  }

  _updateText() {
    this._text.text = this._getFormattedText();
  }

  _getFormattedText() {
    return `Bullets: ${this._bulletsLeft}/${this._maxBullets}`;
  }

  setBullets(count = 0) {
    this._maxBullets = Number(count);
    this._bulletsLeft = this._maxBullets;
    this._updateText();
  }
  spendBullet() {
    if (this._bulletsLeft === 0) return;
    this._bulletsLeft -= GAME_CONFIG.bulletCounter.bulletValue;
    this._updateText();
  }

  get hasBullets() {
    return this._bulletsLeft > 0;
  }
}
