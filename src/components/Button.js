import { Container, Graphics, Text } from "pixi.js";
import { COLORS } from "../constants";
import { GAME_CONFIG } from "../config/gameConfig";

export default class Button extends Container {
  constructor(text = "", onClick = () => {}) {
    super();

    this._init(text, onClick);
  }

  _init(text = "", onClick = () => {}) {
    this._createBg();
    this._createText(text);
    this.position.set(
      GAME_CONFIG.scene.width / 2,
      GAME_CONFIG.scene.height / 2,
    );
    this.eventMode = "static";
    this.cursor = "pointer";

    this.on("pointerdown", onClick);
  }

  _createBg() {
    const bg = new Graphics();
    bg
      .roundRect(
        0,
        0,
        GAME_CONFIG.button.width,
        GAME_CONFIG.button.height,
        GAME_CONFIG.button.roundness,
      )
      .fill(COLORS.BUTTON_BG);
    bg.pivot.set(bg.width / 2, bg.height / 2);
    this.addChild(bg);
  }

  _createText(value = "") {
    const text = new Text({
      text: value,
      style: {
        fill: COLORS.BUTTON_TEXT,
        fontSize: GAME_CONFIG.button.fontSize,
      },
    });
    text.anchor.set(0.5);
    this.addChild(text);
  }
}
