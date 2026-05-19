import { Container, Text } from "pixi.js";
import { COLORS } from "../constants";
import { GAME_CONFIG } from "../config/gameConfig";

export class Timer extends Container {
  constructor(time = GAME_CONFIG.timer.duration) {
    super();
    this._time = time;
    this._text = null;
    this._init();
  }

  _init() {
    this._text = new Text({
      text: this.time,
      style: { fill: COLORS.TEXT, fontSize: GAME_CONFIG.timer.fontSize },
    });
    this.addChild(this._text);

    this.position.set(
        GAME_CONFIG.scene.width - this.width - GAME_CONFIG.timer.xOffset,
        GAME_CONFIG.timer.yOffset,
    );
  }

  update(deltaTime = 0) {
    if (!deltaTime) return;
    this._time -= deltaTime / 60;
    const roundedTime = Math.ceil(this.time);
    if (this.time === roundedTime) return;
    if (this.time < 0) this._time = 0;
    this._text.text = roundedTime;
  }

  setTime(time = 0) {
    if (!time) return;
    this._time = time;
  }

  get time() {
    return this._time;
  }
}
