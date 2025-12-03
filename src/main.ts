import * as PIXI from "pixi.js";

const REEL_STRING =
  "SYM01,SYM05,SYM01,SYM03,SYM04,SYM03,SYM02,SYM04,SYM03,SYM06,SYM03,SYM01,SYM06,SYM01,SYM02,SYM01,SYM02,SYM02,SYM02,SYM01,SYM02,SYM01,SYM04,SYM01,SYM03,SYM06,SYM01,SYM03,SYM02,SYM05,SYM03,SYM01,SYM02,SYM02,SYM02,SYM01,SYM04,SYM01,SYM04,SYM01,SYM03,SYM02,SYM04,SYM04,SYM05,SYM02,SYM03,SYM01,SYM01,SYM01,SYM04,SYM05,SYM02,SYM02,SYM02,SYM01,SYM05,SYM06,SYM01,SYM03,SYM04,SYM02,SYM05,SYM02,SYM01,SYM05,SYM01,SYM02,SYM01,SYM01,SYM01,SYM04,SYM04,SYM03,SYM03,SYM05,SYM05,SYM04,SYM02,SYM05,SYM02,SYM01,SYM03,SYM02,SYM03,SYM01,SYM04,SYM03,SYM04,SYM02,SYM03,SYM04,SYM01,SYM01,SYM01,SYM02,SYM06,SYM03,SYM02,SYM03,SYM01,SYM05";
const STRIP = REEL_STRING.split(",");
const SYMBOL_SIZE: number = 150;
const SPIN_TIME: number = 2400;

const wait = (ms: number) => new Promise((res) => setTimeout(res, ms));
function pMod(n: number, m: number) {
  return ((n % m) + m) % m;
}

class Reel extends PIXI.Container {
  private cells: {
    container: PIXI.Container;
    symbol: PIXI.Sprite;
    bg: PIXI.Sprite;
    winBg: PIXI.Sprite;
  }[] = [];

  private textures: any;
  public positionPx: number = 0;

  constructor(textures: any, width: number, height: number) {
    super();
    this.textures = textures;

    const maskGraphic = new PIXI.Graphics()
      .rect(0, 0, width, height)
      .fill(0xff0000);
    this.addChild(maskGraphic);
    this.mask = maskGraphic;

    for (let i = 0; i < 5; i++) {
      const cellContainer = new PIXI.Container();
      cellContainer.x = width / 2;

      const bg = new PIXI.Sprite(textures.reel);
      bg.anchor.set(0.5);
      bg.width = SYMBOL_SIZE;
      bg.height = SYMBOL_SIZE;

      const winBg = new PIXI.Sprite(textures.winBg);
      winBg.anchor.set(0.5);
      winBg.width = SYMBOL_SIZE;
      winBg.height = SYMBOL_SIZE;
      winBg.alpha = 0;

      const symbol = new PIXI.Sprite(textures.star);
      symbol.anchor.set(0.5);

      cellContainer.addChild(bg, winBg, symbol);
      this.addChild(cellContainer);

      this.cells.push({ container: cellContainer, symbol, bg, winBg });
    }

    this.renderSymbols();
  }

  public renderSymbols() {
    const totalHeight = 5 * SYMBOL_SIZE;
    const centerOffset = SYMBOL_SIZE / 2;

    this.cells.forEach((cell, i) => {
      const rawY = i * SYMBOL_SIZE + this.positionPx;
      const y = pMod(rawY, totalHeight);
      cell.container.y = y - SYMBOL_SIZE + centerOffset;

      const loopCount = Math.floor((rawY - y) / totalHeight);
      const absoluteIndex = Math.floor(rawY / SYMBOL_SIZE);
      const symbolIndex = pMod(i - loopCount, STRIP.length);

      const symName = STRIP[symbolIndex];
      if (
        this.textures[symName] &&
        cell.symbol.texture !== this.textures[symName]
      ) {
        cell.symbol.texture = this.textures[symName];
      }
    });
  }

  public resetBgs() {
    this.cells.forEach((c) => (c.winBg.alpha = 0));
  }

  public animateWin(winningSymbolName: string) {
    const targets: PIXI.Sprite[] = [];
    this.cells.forEach((cell) => {
      const y = cell.container.y;
      if (y > 0 && y < SYMBOL_SIZE * 3 + 50) {
        if (cell.symbol.texture === this.textures[winningSymbolName]) {
          targets.push(cell.winBg);
        }
      }
    });

    let alpha = 0;
    const fader = () => {
      alpha += 0.05;
      targets.forEach((t) => (t.alpha = alpha));
      if (alpha < 1) {
        requestAnimationFrame(fader);
      }
    };
    fader();
  }

  public getVisibleSymbols(): string[] {
    const visibleCells = this.cells.filter((cell) => {
      return cell.container.y > 0 && cell.container.y < SYMBOL_SIZE * 3 + 50;
    });
    visibleCells.sort((a, b) => a.container.y - b.container.y);
    return visibleCells.map((cell) => {
      for (const [key, tex] of Object.entries(this.textures)) {
        if (tex === cell.symbol.texture) return key;
      }
      return "unknown";
    });
  }
}

(async () => {
  const manifest = {
    bundles: [
      {
        name: "game-symbols",
        assets: [
          { alias: "background", src: "/assets/slot_bg.png" },
          { alias: "SYM01", src: "/assets/SYM01.png" },
          { alias: "SYM02", src: "/assets/SYM02.png" },
          { alias: "SYM03", src: "/assets/SYM03.png" },
          { alias: "SYM04", src: "/assets/SYM04.png" },
          { alias: "SYM05", src: "/assets/SYM05.png" },
          { alias: "SYM06", src: "/assets/SYM06.png" },
          { alias: "logo", src: "/assets/EveryMatrix.svg" },
          { alias: "play", src: "/assets/PLAY.png" },
          { alias: "disabled", src: "/assets/PLAY_DISABLED.png" },
          { alias: "reel", src: "/assets/REEL.png" },
          { alias: "winBg", src: "/assets/WIN_BG.png" },
          { alias: "note", src: "/assets/euro.png" },
        ],
      },
    ],
  };

  await PIXI.Assets.init({ manifest });
  const textures = await PIXI.Assets.loadBundle("game-symbols");

  const app = new PIXI.Application();
  globalThis.__PIXI_APP__ = app;
  await app.init({ background: "#202020", resizeTo: window });
  document.body.appendChild(app.canvas);
  const bgSprite = new PIXI.Sprite(textures.background);
  bgSprite.width = app.screen.width;
  bgSprite.height = app.screen.height;
  bgSprite.tint = 0x666666;

  const mWidth = 500;
  const mHeight = 700;

  const machineBody = new PIXI.Graphics();
  machineBody.x = (app.screen.width - mWidth) / 2;
  machineBody.y = (app.screen.height - mHeight) / 2;
  app.stage.addChild(bgSprite);
  app.stage.addChild(machineBody);

  machineBody
    .roundRect(0, 0, mWidth, mHeight, 40)
    .fill({ color: "gray" })
    .stroke({ color: "black", width: 6 });

  const sX = 30,
    sY = 120,
    sW = mWidth - 60,
    sH = SYMBOL_SIZE * 3;

  const screenBg = new PIXI.Graphics()
    .roundRect(sX, sY, sW, sH, 20)
    .fill({ color: "black" })
    .stroke({ color: "gold", width: 4 });
  machineBody.addChild(screenBg);

  const sticker = new PIXI.Graphics();
  sticker
    .ellipse(0, 0, 50, 25)
    .fill({ color: "yellow" })
    .stroke({ color: "orange", width: 3 }).zIndex = 20;
  const logo = new PIXI.Sprite(textures.logo);
  logo.anchor.set(0.5);
  logo.scale.set(0.2);
  sticker.addChild(logo);
  sticker.position.set(mWidth * 0.2, mHeight * 0.9);
  machineBody.addChild(sticker);

  const moneySlotX = mWidth * 0.66;
  const moneySlotY = mHeight * 0.9;

  const moneySlot = new PIXI.Graphics()
    .rect(0, 0, 130, 15)
    .stroke({ color: "#000", width: 5 });
  moneySlot.position.set(moneySlotX, moneySlotY);
  machineBody.addChild(moneySlot);

  const reel = new Reel(textures, sW, sH);
  reel.x = sX;
  reel.y = sY;

  reel.scale.x = 0;
  reel.pivot.x = sW / 2;
  reel.x = sX + sW / 2;
  reel.alpha = 0;

  machineBody.addChild(reel);

  const txtStyle = new PIXI.TextStyle({
    fontFamily: "Montserrat",
    fontSize: 28,
    fill: "white",
    fontWeight: "bold",
    dropShadow: true,
  });

  const note = new PIXI.Sprite(textures.note);
  note.anchor.set(0.5);
  note.scale.set(0.4);
  const noteStartPos = { x: mWidth * 0.8, y: mHeight * 1.1 };
  note.position.set(noteStartPos.x, noteStartPos.y);

  note.eventMode = "static";
  note.cursor = "grab";
  const noteMask = new PIXI.Graphics()
    .rect(0, moneySlotY, mWidth, 500)
    .fill(0xffffff);
  machineBody.addChild(noteMask);
  note.mask = noteMask;
  machineBody.addChild(note);
  let isDragging = false;
  let dragOffset = { x: 0, y: 0 };
  let gameUnlocked = false;
  note.on("pointerdown", (e) => {
    if (gameUnlocked) return;
    isDragging = true;
    note.cursor = "grabbing";
    note.alpha = 0.8;
    const noteGlobal = note.getGlobalPosition();
    dragOffset.x = noteGlobal.x - e.global.x;
    dragOffset.y = noteGlobal.y - e.global.y;
  });

  app.stage.eventMode = "static";
  app.stage.on("globalpointermove", (e) => {
    if (isDragging) {
      const newPos = machineBody.toLocal(e.global);
      note.x = newPos.x + dragOffset.x;
      note.y = newPos.y + dragOffset.y;
    }
  });

  const animateReelEntrance = () => {
    let progress = 0;
    const entranceTicker = (ticker: PIXI.Ticker) => {
      progress += 0.02;
      if (progress >= 1) progress = 1;

      const ease = progress * progress * (3 - 2 * progress);

      reel.scale.x = ease;
      reel.alpha = ease;
      if (progress === 1) {
        app.ticker.remove(entranceTicker);
      }
    };
    app.ticker.add(entranceTicker);
  };

  app.stage.on("pointerup", () => {
    if (!isDragging) return;
    isDragging = false;
    note.cursor = "grab";
    note.alpha = 1;

    const dist = Math.abs(note.x - moneySlotX) + Math.abs(note.y - moneySlotY);

    if (dist < 100) {
      gameUnlocked = true;
      note.eventMode = "none";
      let slideProgress = 0;
      const slideInTicker = () => {
        slideProgress += 0.05;
        note.x += (moneySlotX - note.x) * 0.1;
        note.y -= 5;
        note.scale.set(note.scale.x * 0.95);
        if (slideProgress > 1 && note.y < moneySlotY - 50) {
          app.ticker.remove(slideInTicker);
          note.visible = false;
          animateReelEntrance();
        }
      };
      app.ticker.add(slideInTicker);
    } else {
      note.position.set(noteStartPos.x, noteStartPos.y);
    }
  });

  const lblBalance = new PIXI.Text({ text: "BALANCE: 100 €", style: txtStyle });
  lblBalance.position.set(40, 40);
  machineBody.addChild(lblBalance);

  const lblWin = new PIXI.Text({ text: "WIN: 0 €", style: txtStyle });
  lblWin.anchor.set(0.5);
  lblWin.position.set(380, 55);
  lblWin.style.fill = "#00ff00";
  machineBody.addChild(lblWin);

  const btn = new PIXI.Sprite(textures.play);
  btn.anchor.set(0.5);
  btn.scale.set(0.6);
  btn.position.set(mWidth / 2, mHeight - 64);
  btn.eventMode = "static";
  btn.cursor = "pointer";
  machineBody.addChild(btn);

  let balance = 100;
  let isSpinning = false;
  let stopRequested = false;
  let remainingFrames = 0;
  let velocity = 0;

  const pulseText = (textObj: PIXI.Text) => {
    let time = 0;
    const pulseTicker = (ticker: PIXI.Ticker) => {
      time += 0.1;
      const scale = 1 + Math.sin(time) * 0.2;
      textObj.scale.set(scale);
      if (time > 12) {
        textObj.scale.set(1);
        app.ticker.remove(pulseTicker);
      }
    };
    app.ticker.add(pulseTicker);
  };

  const spawnParticles = (x: number, y: number) => {
    for (let i = 0; i < 30; i++) {
      const p = new PIXI.Graphics()
        .circle(0, 0, 5 + Math.random() * 5)
        .fill({ color: Math.random() * 0xffffff });

      p.x = x;
      p.y = y;
      machineBody.addChild(p);

      const velX = (Math.random() - 0.5) * 10;
      const velY = (Math.random() - 1) * 10;

      const pTicker = () => {
        p.x += velX;
        p.y += velY;
        p.y += 0.5;
        p.alpha -= 0.02;

        if (p.alpha <= 0) {
          machineBody.removeChild(p);
          app.ticker.remove(pTicker);
          p.destroy();
        }
      };
      app.ticker.add(pTicker);
    }
  };

  let state: "IDLE" | "SPINNING" | "LANDING" = "IDLE";

  let targetPosition = 0;

  app.ticker.add(() => {
    if (state === "SPINNING") {
      reel.positionPx += 25;
      reel.renderSymbols();
    }

    if (state === "LANDING") {
      const distance = targetPosition - reel.positionPx;

      if (distance <= 0.5) {
        reel.positionPx = targetPosition;
        state = "IDLE";
      } else {
        const step = Math.max(distance * 0.2, 2);
        reel.positionPx += step;
      }
      reel.renderSymbols();
    }
  });

  btn.on("pointerdown", async () => {
    reel.resetBgs();
    if (state === "SPINNING") {
      stopRequested = true;
      return;
    }
    if (state === "LANDING") return;
    if (!gameUnlocked) {
      alert("Please, insert money to begin!");
      return;
    }

    if (balance < 1) {
      btn.texture = textures.disabled;
      alert("Insuficient balance.");
      return;
    }

    balance -= 1;
    lblBalance.text = `BALANCE: ${balance} €`;
    lblWin.text = "Good Luck!";
    lblWin.scale.set(1);

    state = "SPINNING";
    stopRequested = false;
    reel.resetBgs();
    btn.alpha = 0.5;

    await wait(50);

    const startTime = Date.now();

    while (Date.now() - startTime < SPIN_TIME && !stopRequested) {
      await wait(50);
    }

    if (stopRequested) {
      reel.positionPx += 500 + Math.random() * 1000;
      reel.renderSymbols();
    }

    const currentIdx = Math.ceil(reel.positionPx / SYMBOL_SIZE);

    const extraSpin = 2;
    targetPosition = (currentIdx + extraSpin) * SYMBOL_SIZE;

    state = "LANDING";

    while (state === "LANDING") {
      await wait(500);
    }

    btn.alpha = 1;

    const visible = reel.getVisibleSymbols();
    console.log("Visible:", visible);

    const counts: any = {};
    visible.forEach((s) => (counts[s] = (counts[s] || 0) + 1));

    let winMultiplier = 0;
    let winningSymbol = "";

    for (const s in counts) {
      if (counts[s] === 3) {
        winMultiplier = 3;
        winningSymbol = s;
        break;
      } else if (counts[s] === 2 && winMultiplier < 2) {
        winMultiplier = 2;
        winningSymbol = s;
      }
    }

    if (winMultiplier > 0) {
      const winAmount = 1 * winMultiplier;
      balance += winAmount;
      lblBalance.text = `BALANCE: $${balance}`;
      lblWin.text = `WIN: $${winAmount}!`;

      reel.animateWin(winningSymbol);
      pulseText(lblWin);
      spawnParticles(mWidth / 2, mHeight / 2);
    } else {
      lblWin.text = "WIN: 0 €";
    }
  });
})();
