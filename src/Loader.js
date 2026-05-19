import { Assets } from "pixi.js";
import { ASSETS } from "./config/assetsConfig";

export class AssetLoader {
  constructor() {
    this.assets = {};
  }
  async load() {
    const entries = Object.entries(ASSETS);
    const pairs = await Promise.all(
      entries.map(async ([key, path]) => {
        const texture = await Assets.load(path);
        return [key, texture];
      }),
    );
    this.assets = Object.fromEntries(pairs);
    return this.assets;
  }

  get(key) {
    return this.assets[key];
  }
}
