export function hitTestCircle(cA, cB) {
  const posA = cA.getGlobalPosition();
  const posB = cB.getGlobalPosition();

  const dx = posA.x - posB.x;
  const dy = posA.y - posB.y;

  const distanceSquared = dx * dx + dy * dy;
  const radiusSum = cA.getBounds().width / 2 + cB.getBounds().width / 2;

  return distanceSquared < radiusSum * radiusSum;
}

export function keyboard(value, pressCallback, releaseCallback) {
  const key = {
    value,
    isDown: false,
    isUp: true,
    press: pressCallback,
    release: releaseCallback,
  };

  key.downHandler = (event) => {
    if (event.code === key.value) {
      if (key.isUp && key.press) {
        key.press();
      }
      key.isDown = true;
      key.isUp = false;
      event.preventDefault();
    }
  };

  key.upHandler = (event) => {
    if (event.code === key.value) {
      if (key.isDown && key.release) {
        key.release();
      }
      key.isDown = false;
      key.isUp = true;
      event.preventDefault();
    }
  };

  const downListener = key.downHandler.bind(key);
  const upListener = key.upHandler.bind(key);

  window.addEventListener("keydown", downListener, false);
  window.addEventListener("keyup", upListener, false);

  key.unsubscribe = () => {
    window.removeEventListener("keydown", downListener);
    window.removeEventListener("keyup", upListener);
  };

  return key;
}
