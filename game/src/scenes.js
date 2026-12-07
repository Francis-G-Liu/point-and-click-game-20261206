// scenes.js — the five painted places of the night: the workshop, the gear
// room, the cellar, the belfry and the dawn dock. Each painter reads the
// puzzle flags so the world visibly changes as Noor mends it.

import { roundRect, glow, woodWall, stoneWall, drawGear, drawBell, rainOverlay, lightningFlash, vignette, drawElian, drawPico } from "./paint.js";

const FLOOR = 440;

function paintWorkshop(ctx, t, state) {
  woodWall(ctx);
  const f = state.flags;
  // Storm window, left
  ctx.fillStyle = "#16233d";
  roundRect(ctx, 60, 90, 150, 160, 6);
  ctx.fill();
  ctx.strokeStyle = "#241708";
  ctx.lineWidth = 8;
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(135, 90);
  ctx.lineTo(135, 250);
  ctx.moveTo(60, 170);
  ctx.lineTo(210, 170);
  ctx.stroke();
  ctx.save();
  ctx.beginPath();
  ctx.rect(64, 94, 142, 152);
  ctx.clip();
  ctx.strokeStyle = "rgba(180,205,240,0.55)";
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  for (let i = 0; i < 26; i++) {
    const x = 66 + ((i * 53 + t * 140) % 140);
    const y = 96 + ((i * 37 + t * 300) % 148);
    ctx.moveTo(x, y);
    ctx.lineTo(x - 3, y + 12);
  }
  ctx.stroke();
  ctx.restore();
  // Stopped wall clock, 11:47
  ctx.fillStyle = "#2c1f10";
  ctx.beginPath();
  ctx.arc(640, 150, 44, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#efe3c2";
  ctx.beginPath();
  ctx.arc(640, 150, 36, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#2c1f10";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(640, 150);
  ctx.lineTo(640 + 20 * Math.sin((11.78 / 12) * Math.PI * 2), 150 - 20 * Math.cos((11.78 / 12) * Math.PI * 2));
  ctx.moveTo(640, 150);
  ctx.lineTo(640 + 30 * Math.sin((47 / 60) * Math.PI * 2), 150 - 30 * Math.cos((47 / 60) * Math.PI * 2));
  ctx.stroke();
  if (f.gearsTurning) {
    ctx.strokeStyle = "#b0413e";
    ctx.lineWidth = 1.6;
    const s = (t % 60) / 60;
    ctx.beginPath();
    ctx.moveTo(640, 150);
    ctx.lineTo(640 + 32 * Math.sin(s * Math.PI * 2), 150 - 32 * Math.cos(s * Math.PI * 2));
    ctx.stroke();
  }
  // Workbench
  ctx.fillStyle = "#5d4023";
  ctx.fillRect(430, 298, 400, 16);
  ctx.fillStyle = "#4a3319";
  ctx.fillRect(448, 314, 18, 126);
  ctx.fillRect(794, 314, 18, 126);
  ctx.fillRect(430, 380, 400, 10);
  // Drawer (open once levered)
  ctx.fillStyle = f.drawerOpen ? "#6d4c2a" : "#543b1e";
  ctx.fillRect(600, 316, 120, 36);
  ctx.fillStyle = "#2c1f10";
  ctx.beginPath();
  ctx.arc(660, 334, 5, 0, Math.PI * 2);
  ctx.fill();
  if (f.drawerOpen) {
    ctx.fillStyle = "#7d5a30";
    ctx.fillRect(600, 352, 120, 10);
    if (!f.tookKey) {
      ctx.fillStyle = "#e3bc63";
      ctx.beginPath();
      ctx.arc(648, 348, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillRect(652, 345, 16, 5);
    }
  }
  // Toolbox
  ctx.fillStyle = "#7a3327";
  roundRect(ctx, 470, 264, 92, 36, 5);
  ctx.fill();
  ctx.fillStyle = "#5d271d";
  ctx.fillRect(470, 280, 92, 5);
  ctx.strokeStyle = "#3d1a12";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(516, 264, 16, Math.PI, 0);
  ctx.stroke();
  if (!f.tookScrewdriver) {
    ctx.strokeStyle = "#c8ccd4";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(492, 266);
    ctx.lineTo(510, 250);
    ctx.stroke();
    ctx.fillStyle = "#b0413e";
    ctx.fillRect(484, 264, 10, 8);
  }
  // Bench lamp and scattered gears
  glow(ctx, 585, 262, 130, "rgba(255,205,90,0.5)", 0.55);
  ctx.fillStyle = "#2c2416";
  ctx.fillRect(580, 268, 10, 30);
  ctx.fillStyle = "#ffd76a";
  ctx.beginPath();
  ctx.moveTo(568, 268);
  ctx.lineTo(602, 268);
  ctx.lineTo(594, 248);
  ctx.lineTo(576, 248);
  ctx.closePath();
  ctx.fill();
  drawGear(ctx, 752, 282, 16, 9, t * 0.2, "#9a7b3f", "#5d4a24");
  drawGear(ctx, 726, 290, 11, 8, -t * 0.3, "#7d6534", "#4c3c1e");
  // Stove with kettle, left
  ctx.fillStyle = "#23262e";
  roundRect(ctx, 92, 330, 118, 110, 8);
  ctx.fill();
  ctx.fillStyle = "#15171d";
  roundRect(ctx, 112, 356, 78, 52, 6);
  ctx.fill();
  glow(ctx, 151, 384, 46, "rgba(255,140,50,0.75)", 0.8);
  ctx.fillStyle = "#ff9a3c";
  ctx.beginPath();
  ctx.ellipse(151, 390, 22, 12 + Math.sin(t * 7) * 2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#3c4048";
  ctx.beginPath();
  ctx.ellipse(150, 322, 26, 14, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(138, 304, 24, 10);
  if (!f.tookMatches) {
    ctx.fillStyle = "#c4553b";
    ctx.fillRect(196, 316, 20, 12);
    ctx.fillStyle = "#efe3c2";
    ctx.fillRect(200, 312, 3, 6);
    ctx.fillRect(206, 312, 3, 6);
  }
  // Dried fish on a string
  if (!f.tookFish) {
    ctx.strokeStyle = "#cbb98a";
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(252, 238);
    ctx.lineTo(252, 258);
    ctx.stroke();
    ctx.fillStyle = "#a8b6c4";
    ctx.beginPath();
    ctx.ellipse(252, 276, 9, 20, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(252, 256);
    ctx.lineTo(242, 244);
    ctx.lineTo(262, 244);
    ctx.closePath();
    ctx.fill();
  }
  // Trapdoor in the floor
  ctx.fillStyle = f.trapdoorOpen ? "#0d0a06" : "#3d2a14";
  ctx.beginPath();
  ctx.moveTo(330, 452);
  ctx.lineTo(436, 452);
  ctx.lineTo(452, 492);
  ctx.lineTo(314, 492);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "#1f1408";
  ctx.lineWidth = 3;
  ctx.stroke();
  if (!f.trapdoorOpen) {
    ctx.fillStyle = "#8a8f99";
    ctx.beginPath();
    ctx.arc(383, 470, 6, 0, Math.PI * 2);
    ctx.fill();
  }
  // Stairs door, right
  ctx.fillStyle = "#33220f";
  roundRect(ctx, 862, 196, 80, 244, 6);
  ctx.fill();
  ctx.strokeStyle = "#1f1408";
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = "#c9a45c";
  ctx.beginPath();
  ctx.arc(876, 322, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#e8dcc0";
  ctx.font = "13px Georgia, serif";
  ctx.fillText("GEAR ROOM ↑", 856, 186);
  // Elian at the bench, Pico by the stove
  drawElian(ctx, 782, FLOOR, t);
  drawPico(ctx, 262, FLOOR, t);
  lightningFlash(ctx, t);
}

function paintGearRoom(ctx, t, state) {
  stoneWall(ctx);
  const f = state.flags;
  const turning = f.gearsTurning;
  const a = turning ? t * 0.5 : 0;
  // Round storm window
  ctx.fillStyle = "#16233d";
  ctx.beginPath();
  ctx.arc(150, 124, 46, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#14181f";
  ctx.lineWidth = 7;
  ctx.stroke();
  // The great gear train
  drawGear(ctx, 300, 238, 96, 14, a, "#8a6d35", "#4c3c1e");
  drawGear(ctx, 612, 256, 80, 12, -a * 1.2, "#7d6534", "#45371c");
  if (f.cogInstalled) {
    drawGear(ctx, 465, 185, 63, 11, a * 1.5, "#a8843f", "#5d4a24");
  } else if (!f.boltLoose) {
    // The cracked cog, still bolted on
    drawGear(ctx, 465, 185, 63, 11, 0.4, "#6e5a33", "#3d2f14");
    ctx.strokeStyle = "#1c1508";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(440, 140);
    ctx.lineTo(468, 182);
    ctx.lineTo(452, 220);
    ctx.stroke();
  } else {
    // Bare axle waiting for the spare
    ctx.fillStyle = "#9aa1ad";
    ctx.beginPath();
    ctx.arc(465, 185, 14, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#5a6068";
    ctx.lineWidth = 3;
    ctx.stroke();
  }
  // The rusty bolt on the hub
  if (!f.boltLoose) {
    ctx.fillStyle = f.boltOiled ? "#b08a4a" : "#8a4a26";
    ctx.beginPath();
    ctx.arc(465, 185, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#3d2f14";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(457, 185);
    ctx.lineTo(473, 185);
    ctx.stroke();
  }
  // Three dials: sun, moon, star wheels
  const glyphs = ["☀", "☾", "★"];
  for (let i = 0; i < 3; i++) {
    const cx = 300 + i * 120;
    const cy = 398;
    ctx.fillStyle = "#2c2416";
    ctx.beginPath();
    ctx.arc(cx, cy, 36, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#c9a45c";
    ctx.beginPath();
    ctx.arc(cx, cy, 30, 0, Math.PI * 2);
    ctx.fill();
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate((state.dials[i] * Math.PI) / 2);
    ctx.fillStyle = "#2c2416";
    ctx.font = "26px Georgia, serif";
    ctx.textAlign = "center";
    ctx.fillText(glyphs[i], 0, -8);
    ctx.beginPath();
    ctx.moveTo(0, -26);
    ctx.lineTo(6, -14);
    ctx.lineTo(-6, -14);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    ctx.textAlign = "left";
  }
  // Engraved plate
  ctx.fillStyle = "#54432a";
  roundRect(ctx, 688, 148, 156, 92, 6);
  ctx.fill();
  ctx.strokeStyle = "#2c2416";
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = "#e8dcc0";
  ctx.font = "17px Georgia, serif";
  ctx.fillText("☀  ☾  ★", 724, 186);
  ctx.font = "12px Georgia, serif";
  ctx.fillText("first the sun wakes,", 706, 208);
  ctx.fillText("then the moon, then the star", 700, 226);
  // Wrench on its hook below the plate, oil can on the shelf
  if (!f.tookWrench) {
    ctx.strokeStyle = "#b9c0cb";
    ctx.lineWidth = 7;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(724, 272);
    ctx.lineTo(740, 316);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(722, 266, 9, 0.6, 5.2);
    ctx.stroke();
  }
  ctx.fillStyle = "#4a3319";
  ctx.fillRect(800, 330, 120, 10);
  if (!f.tookOil) {
    ctx.fillStyle = "#7a4a26";
    roundRect(ctx, 836, 292, 34, 38, 5);
    ctx.fill();
    ctx.fillStyle = "#c9a45c";
    ctx.beginPath();
    ctx.moveTo(848, 292);
    ctx.lineTo(866, 276);
    ctx.lineTo(872, 282);
    ctx.lineTo(858, 294);
    ctx.closePath();
    ctx.fill();
  }
  // Doors: down to the workshop, up to the belfry
  ctx.fillStyle = "#241a30";
  roundRect(ctx, 36, 214, 78, 226, 6);
  ctx.fill();
  ctx.fillStyle = "#e8dcc0";
  ctx.font = "12px Georgia, serif";
  ctx.fillText("WORKSHOP ↓", 30, 204);
  ctx.fillStyle = "#33220f";
  roundRect(ctx, 864, 196, 80, 244, 6);
  ctx.fill();
  ctx.fillStyle = "#e8dcc0";
  ctx.fillText("BELFRY ↑", 872, 186);
  lightningFlash(ctx, t);
}

function paintCellar(ctx, t, state) {
  stoneWall(ctx);
  const f = state.flags;
  const lit = f.lanternLit;
  // Shelves with jars, left
  ctx.fillStyle = "#3d2a14";
  ctx.fillRect(150, 210, 170, 10);
  ctx.fillRect(150, 300, 170, 10);
  const jarColors = ["#6d7f5e", "#7a5a3a", "#54687f", "#7f5460"];
  for (let i = 0; i < 4; i++) {
    ctx.fillStyle = jarColors[i];
    roundRect(ctx, 162 + i * 40, 176, 26, 34, 5);
    ctx.fill();
    roundRect(ctx, 168 + i * 38, 268, 22, 32, 5);
    ctx.fill();
  }
  // The keeper's logbook on the shelf
  ctx.fillStyle = "#5d271d";
  ctx.fillRect(196, 282, 30, 18);
  ctx.fillStyle = "#efe3c2";
  ctx.fillRect(199, 285, 24, 4);
  // Ladder up to the workshop
  ctx.strokeStyle = "#6d4c2a";
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(84, 160);
  ctx.lineTo(84, 440);
  ctx.moveTo(126, 160);
  ctx.lineTo(126, 440);
  ctx.stroke();
  ctx.lineWidth = 4;
  for (let y = 190; y < 440; y += 36) {
    ctx.beginPath();
    ctx.moveTo(84, y);
    ctx.lineTo(126, y);
    ctx.stroke();
  }
  // The nailed crate
  ctx.fillStyle = "#6d4c2a";
  ctx.fillRect(400, 336, 140, 104);
  ctx.strokeStyle = "#3d2a14";
  ctx.lineWidth = 4;
  ctx.strokeRect(400, 336, 140, 104);
  ctx.beginPath();
  ctx.moveTo(400, 388);
  ctx.lineTo(540, 388);
  ctx.stroke();
  if (f.crateOpen) {
    ctx.fillStyle = "#7d5a30";
    ctx.save();
    ctx.translate(400, 336);
    ctx.rotate(-0.5);
    ctx.fillRect(0, -14, 140, 14);
    ctx.restore();
    if (!f.tookCog) drawGear(ctx, 470, 344, 26, 10, 0.3, "#a8843f", "#5d4a24");
  } else {
    ctx.fillStyle = "#9aa1ad";
    for (const nx of [412, 470, 528]) {
      ctx.beginPath();
      ctx.arc(nx, 348, 3, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  // Lantern on its stool
  ctx.fillStyle = "#3d2a14";
  ctx.fillRect(596, 372, 52, 8);
  ctx.fillRect(604, 380, 8, 60);
  ctx.fillRect(632, 380, 8, 60);
  if (!f.tookLantern) {
    ctx.fillStyle = "#2c2416";
    roundRect(ctx, 606, 330, 32, 42, 4);
    ctx.fill();
    ctx.fillStyle = "#4a4234";
    roundRect(ctx, 612, 338, 20, 26, 3);
    ctx.fill();
  }
  // Spare rope on its wall hook
  if (!f.tookRope) {
    ctx.strokeStyle = "#cbb98a";
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.arc(716, 262, 30, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(716, 262, 19, 0, Math.PI * 2);
    ctx.stroke();
  }
  // The dark corner: wire glints only under lantern light
  const dark = ctx.createLinearGradient(790, 0, 960, 0);
  dark.addColorStop(0, "rgba(4,5,10,0)");
  dark.addColorStop(1, "rgba(4,5,10,0.88)");
  ctx.fillStyle = dark;
  ctx.fillRect(790, 0, 170, 540);
  if (lit && !f.tookWire) {
    ctx.strokeStyle = "#e8a04c";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(872, 386, 20, 0.4, 5.6);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(872, 386, 12, 1.2, 6.4);
    ctx.stroke();
    glow(ctx, 872, 386, 60, "rgba(255,205,90,0.4)", 0.4);
  }
  // Darkness veil, lifted around a lit lantern
  if (!lit) {
    ctx.fillStyle = "rgba(4,6,12,0.45)";
    ctx.fillRect(0, 0, 960, 540);
  }
}

function paintBelfry(ctx, t, state) {
  const f = state.flags;
  // Night sky and the fogged harbor below
  const sky = ctx.createLinearGradient(0, 0, 0, 540);
  sky.addColorStop(0, "#101a30");
  sky.addColorStop(0.62, "#1c2c47");
  sky.addColorStop(1, "#0c1220");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, 960, 540);
  ctx.fillStyle = "rgba(230,238,250,0.8)";
  for (let i = 0; i < 40; i++) {
    const x = (i * 173) % 960;
    const y = (i * 61) % 200;
    ctx.fillRect(x, y, 2, 2);
  }
  ctx.fillStyle = "#e9eef7";
  ctx.beginPath();
  ctx.arc(838, 84, 26, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#101a30";
  ctx.beginPath();
  ctx.arc(826, 76, 22, 0, Math.PI * 2);
  ctx.fill();
  // Distant harbor lights and the Petrel's lamp in the fog
  ctx.fillStyle = "rgba(255,205,90,0.85)";
  for (let i = 0; i < 9; i++) ctx.fillRect(120 + i * 84, 392 + (i % 3) * 8, 4, 4);
  const shipX = f.gearsTurning ? 640 : 700;
  glow(ctx, shipX, 372, 46, "rgba(255,220,130,0.6)", 0.55);
  ctx.fillStyle = "#0a0f1c";
  ctx.beginPath();
  ctx.moveTo(shipX - 44, 386);
  ctx.lineTo(shipX + 44, 386);
  ctx.lineTo(shipX + 30, 398);
  ctx.lineTo(shipX - 30, 398);
  ctx.closePath();
  ctx.fill();
  ctx.fillRect(shipX - 3, 352, 6, 34);
  ctx.fillStyle = "#ffd76a";
  ctx.fillRect(shipX - 4, 346, 8, 8);
  ctx.fillStyle = "rgba(190,205,230,0.16)";
  ctx.fillRect(0, 360, 960, 60);
  // Stone arches and the beam
  ctx.fillStyle = "#2b3247";
  ctx.fillRect(0, 0, 120, 540);
  ctx.fillRect(840, 0, 120, 540);
  ctx.fillRect(0, 0, 960, 64);
  ctx.fillStyle = "#3d2a14";
  ctx.fillRect(120, 92, 720, 22);
  // Weather vane silhouette
  ctx.strokeStyle = "#0c1220";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(180, 92);
  ctx.lineTo(180, 40);
  ctx.moveTo(156, 52);
  ctx.lineTo(204, 52);
  ctx.stroke();
  // Pigeons on the beam
  for (let i = 0; i < 3; i++) {
    const px = 250 + i * 46;
    const bob = Math.sin(t * 3 + i * 2) * 1.6;
    ctx.fillStyle = "#7d8aa0";
    ctx.beginPath();
    ctx.ellipse(px, 84 + bob, 11, 7, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(px + 9, 78 + bob, 4.6, 0, Math.PI * 2);
    ctx.fill();
  }
  // The great bell and its rope
  const swing = f.ending === "bell" ? Math.sin(t * 2.4) * 0.16 : Math.sin(t * 0.6) * 0.012;
  drawBell(ctx, 480, 112, 1.15, swing);
  ctx.strokeStyle = f.ropeNew ? "#e3cf9e" : "#9a8a68";
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(480, 252);
  if (f.ropeNew) {
    ctx.lineTo(480, 432);
  } else {
    ctx.quadraticCurveTo(472, 330, 484, 398);
    ctx.stroke();
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(484, 398);
    ctx.lineTo(476, 416);
    ctx.moveTo(484, 398);
    ctx.lineTo(488, 418);
    ctx.moveTo(484, 398);
    ctx.lineTo(496, 410);
  }
  ctx.stroke();
  if (f.ropeNew && f.ropeReinforced) {
    ctx.strokeStyle = "#e8a04c";
    ctx.lineWidth = 2.4;
    for (let y = 380; y < 420; y += 8) {
      ctx.beginPath();
      ctx.moveTo(474, y);
      ctx.lineTo(486, y + 5);
      ctx.stroke();
    }
  }
  // Floor and stairs down
  ctx.fillStyle = "#1d2231";
  ctx.fillRect(0, 440, 960, 100);
  ctx.fillStyle = "#241a30";
  roundRect(ctx, 36, 214, 78, 226, 6);
  ctx.fill();
  ctx.fillStyle = "#e8dcc0";
  ctx.font = "12px Georgia, serif";
  ctx.fillText("GEAR ROOM ↓", 26, 204);
  rainOverlay(ctx, t, 0.7);
  lightningFlash(ctx, t);
}

function paintDock(ctx, t, state) {
  const f = state.flags;
  // Dawn
  const sky = ctx.createLinearGradient(0, 0, 0, 400);
  sky.addColorStop(0, "#31456e");
  sky.addColorStop(0.55, "#b4714f");
  sky.addColorStop(1, "#e8a35c");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, 960, 400);
  glow(ctx, 700, 356, 190, "rgba(255,190,100,0.65)", 0.7);
  ctx.fillStyle = "#ffd76a";
  ctx.beginPath();
  ctx.arc(700, 360, 30, 0, Math.PI * 2);
  ctx.fill();
  // Water with dawn sparkle
  const water = ctx.createLinearGradient(0, 380, 0, 540);
  water.addColorStop(0, "#4a5a7d");
  water.addColorStop(1, "#22304d");
  ctx.fillStyle = water;
  ctx.fillRect(0, 380, 960, 160);
  ctx.strokeStyle = "rgba(255,220,150,0.5)";
  ctx.lineWidth = 2;
  for (let i = 0; i < 22; i++) {
    const y = 392 + (i % 6) * 16;
    const x = 560 + ((i * 67 + t * 30) % 320);
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + 22, y);
    ctx.stroke();
  }
  // The Petrel, safe at her mooring
  ctx.fillStyle = "#141c2e";
  ctx.beginPath();
  ctx.moveTo(520, 392);
  ctx.lineTo(780, 392);
  ctx.lineTo(748, 420);
  ctx.lineTo(552, 420);
  ctx.closePath();
  ctx.fill();
  ctx.fillRect(640, 300, 8, 92);
  ctx.fillStyle = "#efe3c2";
  ctx.beginPath();
  ctx.moveTo(648, 306);
  ctx.lineTo(648, 384);
  ctx.lineTo(712, 384);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#ffd76a";
  ctx.fillRect(644, 292, 10, 10);
  ctx.fillStyle = "#141c2e";
  ctx.font = "15px Georgia, serif";
  ctx.fillText("PETREL", 606, 410);
  // Pier planks
  ctx.fillStyle = "#3d2a14";
  ctx.fillRect(0, 440, 960, 100);
  ctx.strokeStyle = "rgba(0,0,0,0.45)";
  ctx.lineWidth = 2;
  for (let x = 30; x < 960; x += 64) {
    ctx.beginPath();
    ctx.moveTo(x, 440);
    ctx.lineTo(x - 12, 540);
    ctx.stroke();
  }
  // Harbor lantern post — lit in the light ending
  ctx.fillStyle = "#1c1c22";
  ctx.fillRect(238, 300, 8, 140);
  ctx.fillRect(228, 268, 28, 34);
  if (state.ending === "light") {
    ctx.fillStyle = "#ffd76a";
    ctx.fillRect(233, 273, 18, 24);
    glow(ctx, 242, 285, 90, "rgba(255,205,90,0.6)", 0.6);
  } else {
    ctx.fillStyle = "#3a3f4a";
    ctx.fillRect(233, 273, 18, 24);
  }
  // Elian and Pico share the dawn
  drawElian(ctx, 356, FLOOR, t, true);
  drawPico(ctx, 420, FLOOR, t);
  // Gulls
  ctx.strokeStyle = "rgba(20,28,46,0.8)";
  ctx.lineWidth = 2;
  for (let i = 0; i < 3; i++) {
    const gx = 180 + i * 90 + Math.sin(t * 0.5 + i) * 14;
    const gy = 120 + i * 26 + Math.cos(t * 0.8 + i) * 5;
    const flap = Math.sin(t * 6 + i * 2) * 5;
    ctx.beginPath();
    ctx.moveTo(gx - 12, gy + flap);
    ctx.quadraticCurveTo(gx, gy - 5, gx + 12, gy + flap);
    ctx.stroke();
  }
}

const PAINTERS = {
  workshop: paintWorkshop,
  gearroom: paintGearRoom,
  cellar: paintCellar,
  belfry: paintBelfry,
  dock: paintDock,
};

export function paintScene(ctx, sceneId, t, state) {
  const painter = PAINTERS[sceneId] || paintWorkshop;
  painter(ctx, t, state);
  vignette(ctx);
}

export const SCENE_NAMES = {
  workshop: "The Workshop",
  gearroom: "The Gear Room",
  cellar: "The Cellar",
  belfry: "The Belfry",
  dock: "The Dock at Dawn",
};
