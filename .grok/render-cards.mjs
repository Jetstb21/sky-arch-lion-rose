import { chromium } from "playwright";
import { writeFileSync } from "node:fs";

const lines = [
  "Sit until it quiets",
  "Say the smaller truth",
  "Leave a wide margin",
  "Walk without a map",
  "Read the page twice",
  "Keep a low light on",
  "Ask what you know",
  "Stay for the answer",
  "Mend one small thing",
  "Trust the slow return",
  "Begin where you are",
  "Come back inward",
];

function item(n) {
  return `<div class="line"><span class="n">${n}.</span><span class="t">${lines[n - 1]}</span></div>`;
}

function column(from, to) {
  let html = "";
  for (let n = from; n <= to; n++) html += item(n);
  return `<div class="col">${html}</div>`;
}

const ogHtml = `<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8" />
<style>
  @font-face {
    font-family: "Special Elite";
    src: url("./fonts/SpecialElite-Regular.ttf") format("truetype");
    font-weight: 400;
    font-style: normal;
  }
  @font-face {
    font-family: "Courier Prime";
    src: url("./fonts/CourierPrime-Regular.ttf") format("truetype");
    font-weight: 400;
    font-style: normal;
  }
  * { box-sizing: border-box; margin: 0; padding: 0; }
  html, body {
    width: 1200px;
    height: 630px;
    overflow: hidden;
    background: #f3eadf;
    color: #1a1a1a;
  }
  .sheet {
    width: 1200px;
    height: 630px;
    position: relative;
    background: #f3eadf;
  }
  .grain {
    position: absolute;
    inset: 0;
    background-image: url("./paper-grain.png");
    background-repeat: repeat;
    pointer-events: none;
  }
  .content {
    position: relative;
    height: 100%;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    padding: 52px 86px 48px;
    gap: 36px;
  }
  h1 {
    font-family: "Special Elite", "Courier Prime", monospace;
    font-weight: 400;
    font-size: 108px;
    line-height: 0.92;
    letter-spacing: 0.2em;
    padding-left: 0.2em;
    text-align: center;
  }
  .columns {
    width: 100%;
    max-width: 980px;
    display: grid;
    grid-template-columns: 1fr 1fr;
    column-gap: 56px;
    font-family: "Courier Prime", monospace;
    font-size: 25px;
    line-height: 1.78;
  }
  .line { white-space: nowrap; }
  .n {
    display: inline-block;
    width: 2.6em;
  }
</style>
</head>
<body>
  <div class="sheet">
    <div class="grain" aria-hidden="true"></div>
    <div class="content">
      <h1>INWARD</h1>
      <div class="columns">
        ${column(1, 6)}
        ${column(7, 12)}
      </div>
    </div>
  </div>
</body>
</html>`;

const bannerHtml = `<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8" />
<style>
  @font-face {
    font-family: "Special Elite";
    src: url("./fonts/SpecialElite-Regular.ttf") format("truetype");
    font-weight: 400;
    font-style: normal;
  }
  @font-face {
    font-family: "Courier Prime";
    src: url("./fonts/CourierPrime-Regular.ttf") format("truetype");
    font-weight: 400;
    font-style: normal;
  }
  * { box-sizing: border-box; margin: 0; padding: 0; }
  html, body {
    width: 1200px;
    height: 264px;
    overflow: hidden;
    background: #f3eadf;
    color: #1a1a1a;
  }
  .sheet {
    width: 1200px;
    height: 264px;
    position: relative;
    background: #f3eadf;
  }
  .grain {
    position: absolute;
    inset: 0;
    background-image: url("./paper-grain.png");
    background-repeat: repeat;
    pointer-events: none;
  }
  .content {
    position: relative;
    height: 100%;
    padding: 28px 40px 62px 64px;
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    justify-content: flex-start;
  }
  h1 {
    font-family: "Special Elite", "Courier Prime", monospace;
    font-weight: 400;
    font-size: 56px;
    line-height: 1;
    letter-spacing: 0.14em;
    padding-left: 0.02em;
    margin: 0 0 14px;
  }
  .columns {
    display: grid;
    grid-template-columns: max-content max-content;
    column-gap: 28px;
    font-family: "Courier Prime", monospace;
    font-size: 17px;
    line-height: 1.5;
  }
  .line { white-space: nowrap; }
  .n {
    display: inline-block;
    width: 2.15em;
  }
</style>
</head>
<body>
  <div class="sheet">
    <div class="grain" aria-hidden="true"></div>
    <div class="content">
      <h1>INWARD</h1>
      <div class="columns">
        ${column(1, 3)}
        ${column(4, 6)}
      </div>
    </div>
  </div>
</body>
</html>`;

writeFileSync("/workspace/.grok/og-card.html", ogHtml);
writeFileSync("/workspace/.grok/x-banner.html", bannerHtml);

const browser = await chromium.launch({ args: ["--no-sandbox"] });

async function shoot(file, width, height, out) {
  const page = await browser.newPage({
    viewport: { width, height },
    deviceScaleFactor: 2,
  });
  await page.goto(`file:///workspace/.grok/${file}`, { waitUntil: "networkidle" });
  await page.evaluate(() => document.fonts.ready);
  const boxes = await page.evaluate(() => {
    const h1 = document.querySelector("h1").getBoundingClientRect();
    const lines = [...document.querySelectorAll(".line")].map((el) => {
      const r = el.getBoundingClientRect();
      return { text: el.textContent, x: r.x, y: r.y, r: r.right, b: r.bottom, w: r.width, h: r.height };
    });
    return {
      h1: { x: h1.x, y: h1.y, r: h1.right, b: h1.bottom, w: h1.width, h: h1.height, text: document.querySelector("h1").textContent },
      lines,
      vw: window.innerWidth,
      vh: window.innerHeight,
    };
  });
  await page.screenshot({ path: out, type: "png" });
  await page.close();
  return boxes;
}

const ogBoxes = await shoot("og-card.html", 1200, 630, "/workspace/.grok/og-raw.png");
const bannerBoxes = await shoot("x-banner.html", 1200, 264, "/workspace/.grok/x-banner-raw.png");
await browser.close();
console.log(JSON.stringify({ og: ogBoxes, banner: bannerBoxes }, null, 2));
