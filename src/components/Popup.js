import { Container, Graphics, Text } from "pixi.js";
import { GAME_CONFIG } from "../config/gameConfig";
import Button from "./Button";
import { COLORS } from "../constants";

export default class Popup extends Container {
  constructor(title = "", backAlpha = 0, buttonText = "", OnClick = () => {}) {
    super();
    this._init(title, backAlpha, buttonText, OnClick);
  }

  _init(title = "", backAlpha = 0, buttonText = "", OnClick = () => {}) {
    this._createBg(backAlpha);
    this._createTitle(title, buttonText);
    this._createButton(buttonText, OnClick, title);
  }

  _createBg(alpha = 0) {
    if (!alpha) return;
    const bg = new Graphics();
    bg
      .rect(0, 0, GAME_CONFIG.scene.width, GAME_CONFIG.scene.height)
      .fill({
        color: COLORS.POPUP,
        alpha: alpha,
      });

    this.addChild(bg);
  }

  _createTitle(text = "", buttonText = "") {
    if (!text) return;

    const title = new Text({
      text,
      style: { fill: COLORS.TEXT, fontSize: GAME_CONFIG.popup.fontSize },
    });
    title.anchor.set(0.5);

    const centerX = GAME_CONFIG.scene.width / 2;
    const centerY = GAME_CONFIG.scene.height / 2;

    const yOffset = buttonText ? -title.height : 0;
    title.position.set(centerX, centerY + yOffset);

    this.addChild(title);
  }

  _createButton(text = "", onClick = () => {}, title = "") {
    if (!text) return;

    const button = new Button(text, () => {
      onClick();
      this.remove();
    });

    const centerX = GAME_CONFIG.scene.width / 2;
    const centerY = GAME_CONFIG.scene.height / 2;

    const yOffset = title ? button.height : 0;
    button.position.set(centerX, centerY + yOffset);

    this.addChild(button);
  }

  remove() {
    this.destroy({ children: true });
  }
}
