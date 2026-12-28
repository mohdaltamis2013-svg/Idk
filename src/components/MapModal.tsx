import React, { useEffect, useRef } from 'react';
import { MapPin, X, Trash2 } from 'lucide-react';
import {
  BEACH_BOUNDS,
  BEACH_PARKING_BOUNDS,
  BLACKHAWK_PAD_POS,
  getCruiseRoutePoints,
  DC_AIRPORT_BOUNDS,
  DC_AIRPORT_POS,
  DC_MIL_AIRPORT_POS,
  DC_POS,
  GARAGE_POS,
  MILITARY_BASE_POS,
  OIL_RIG_HELIPAD_POS,
  OIL_RIG_POS,
  PLAYER_HOME_POS,
  POLICE_STATION_POS,
  RACE_CORNER_R,
  RACE_STRAIGHT_HALF,
  RACE_TRACK_BOUNDS,
  RACE_TRACK_POS,
  RAILWAY_CENTER_Z,
  RAILWAY_CURVE_EAST_X,
  RAILWAY_CURVE_WEST_X,
  RAILWAY_NORTH_Z,
  RAILWAY_RADIUS,
  RAILWAY_Z,
  RAILTOWN_AVES,
  RAILTOWN_HELIPAD_POS,
  RAILTOWN_MIL_AIRPORT_BOUNDS,
  RAILTOWN_MIL_AIRPORT_POS,
  RAILTOWN_STS,
  RAIL_CROSSINGS_X,
  RESTAURANTS,
  WEAPON_SHOPS,
  WHITE_HOUSE_POS,
} from '../game/types';

export interface MapSnapshot {
  buildings: { x: number; z: number; w: number; d: number; color: string }[];
  roadLines: number[];
  playerX: number;
  playerZ: number;
  playerYaw: number;
  missionX: number | null;
  missionZ: number | null;
  missionLabel: string | null;
  waypointX: number | null;
  waypointZ: number | null;
  waterEdgeX: number;
  cruiseX: number;
  cruiseZ: number;
  cruiseYaw: number;
}

interface MapModalProps {
  data: MapSnapshot;
  waypointDistance: number | null;
  onSetWaypoint: (x: number, z: number) => void;
  onClearWaypoint: () => void;
  onClose: () => void;
}

const WORLD_MIN_X = -1760;
const WORLD_MAX_X = 1080;
const WORLD_MIN_Z = -980;
const WORLD_MAX_Z = 520;

export const MapModal: React.FC<MapModalProps> = ({
  data,
  waypointDistance,
  onSetWaypoint,
  onClearWaypoint,
  onClose,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Convert between world coords and canvas pixels (aspect-preserving fit)
  const getTransform = (cw: number, ch: number) => {
    const ww = WORLD_MAX_X - WORLD_MIN_X;
    const wz = WORLD_MAX_Z - WORLD_MIN_Z;
    const pad = 20;
    const scale = Math.min((cw - pad * 2) / ww, (ch - pad * 2) / wz);
    const ox = (cw - ww * scale) / 2;
    const oy = (ch - wz * scale) / 2;
    return {
      scale,
      toPx: (wx: number, wzz: number): [number, number] => [
        ox + (wx - WORLD_MIN_X) * scale,
        oy + (wzz - WORLD_MIN_Z) * scale,
      ],
      toWorld: (px: number, py: number): [number, number] => [
        WORLD_MIN_X + (px - ox) / scale,
        WORLD_MIN_Z + (py - oy) / scale,
      ],
    };
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const draw = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.floor(rect.width * dpr));
      canvas.height = Math.max(1, Math.floor(rect.height * dpr));
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const cw = rect.width;
      const ch = rect.height;
      const { scale, toPx } = getTransform(cw, ch);

      // Base background
      ctx.fillStyle = '#0c1821';
      ctx.fillRect(0, 0, cw, ch);

      // Mainland landmass
      const [landL, landT] = toPx(WORLD_MIN_X, WORLD_MIN_Z);
      const [waterX] = toPx(data.waterEdgeX, 0);
      const [, landB] = toPx(0, WORLD_MAX_Z);
      ctx.fillStyle = '#182b23';
      ctx.fillRect(landL, landT, Math.max(0, waterX - landL), landB - landT);

      // Pacific Ocean / Elliott Bay water east of seawall
      const [waterR] = toPx(WORLD_MAX_X, 0);
      ctx.fillStyle = '#0f3f69';
      ctx.fillRect(waterX, landT, Math.max(0, waterR - waterX), landB - landT);

      // Emerald Beach parking lot + golden sand strip + turquoise shallow surf + ocean voyage route
      const [bpX, bpY] = toPx(BEACH_PARKING_BOUNDS.minX, BEACH_PARKING_BOUNDS.minZ);
      ctx.fillStyle = '#3b4252';
      ctx.fillRect(
        bpX,
        bpY,
        (BEACH_PARKING_BOUNDS.maxX - BEACH_PARKING_BOUNDS.minX) * scale,
        (BEACH_PARKING_BOUNDS.maxZ - BEACH_PARKING_BOUNDS.minZ) * scale
      );
      const [bX, bY] = toPx(BEACH_BOUNDS.minX, BEACH_BOUNDS.minZ);
      ctx.fillStyle = '#e2be76';
      ctx.fillRect(
        bX,
        bY,
        (BEACH_BOUNDS.maxX - BEACH_BOUNDS.minX) * scale,
        (BEACH_BOUNDS.maxZ - BEACH_BOUNDS.minZ) * scale
      );
      ctx.fillStyle = 'rgba(34,211,238,0.38)';
      ctx.fillRect(
        bX + (BEACH_BOUNDS.maxX - BEACH_BOUNDS.minX) * scale,
        bY,
        24 * scale,
        (BEACH_BOUNDS.maxZ - BEACH_BOUNDS.minZ) * scale
      );

      const routePts = getCruiseRoutePoints(84);
      ctx.save();
      ctx.strokeStyle = 'rgba(125,211,252,0.75)';
      ctx.lineWidth = Math.max(1.5, 2.5 * scale);
      ctx.setLineDash([6, 4]);
      ctx.beginPath();
      routePts.forEach(([rx, rz], idx) => {
        const [px, py] = toPx(rx, rz);
        if (idx === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      });
      ctx.closePath();
      ctx.stroke();
      ctx.restore();

      // Waterfront heli pier & container port pier (flush along east edge of x=180 side road)
      ctx.fillStyle = '#475569';
      const [hpX, hpY] = toPx(188, -81);
      ctx.fillRect(hpX, hpY, 40 * scale, 42 * scale);
      const [cpX, cpY] = toPx(188, -16);
      ctx.fillRect(cpX, cpY, 42 * scale, 68 * scale);

      // Sea-Tac Airport parking lot ground & roadway approach from x=180 side road
      ctx.fillStyle = '#334155';
      const [pkX, pkY] = toPx(198, 68);
      ctx.fillRect(pkX, pkY, 30 * scale, 268 * scale);
      ctx.fillStyle = '#2b313a';
      const [rmpX, rmpY] = toPx(188, 104);
      ctx.fillRect(rmpX, rmpY, 39 * scale, 164 * scale);
      ctx.fillStyle = '#475569';
      for (const [rz, rw] of [[120, 16], [180, 22], [240, 22]] as [number, number][]) {
        const [erX, erY] = toPx(188, rz - rw * 0.5);
        ctx.fillRect(erX, erY, 40 * scale, rw * scale);
      }

      // Sea-Tac Airport deck + far east UH-60 Black Hawk military pad
      const [apX, apY] = toPx(226, 64);
      ctx.fillStyle = '#334155';
      ctx.fillRect(apX, apY, 212 * scale, 272 * scale);
      const [mcX, mcY] = toPx(427, 313);
      ctx.fillRect(mcX, mcY, 58 * scale, 46 * scale);
      const [mhX, mhY] = toPx(BLACKHAWK_PAD_POS.x - 30, BLACKHAWK_PAD_POS.z - 30);
      ctx.fillRect(mhX, mhY, 60 * scale, 60 * scale);

      // Single main runway (09/27)
      ctx.fillStyle = '#0f172a';
      const [r1x, r1y] = toPx(342, 80);
      ctx.fillRect(r1x, r1y, 32 * scale, 240 * scale);

      // Joint Base Puget (Military Base) tarmac compound + paved access road to Beacon Hill
      const [mbRdX, mbRdY] = toPx(MILITARY_BASE_POS.x - 9, 240);
      ctx.fillStyle = '#475569';
      ctx.fillRect(mbRdX, mbRdY, 18 * scale, (MILITARY_BASE_POS.z - 56 - 240) * scale);
      const [mbX, mbY] = toPx(MILITARY_BASE_POS.x - 72, MILITARY_BASE_POS.z - 56);
      ctx.fillStyle = '#3f4a3c';
      ctx.fillRect(mbX, mbY, 144 * scale, 112 * scale);
      ctx.strokeStyle = '#a3e635';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(mbX, mbY, 144 * scale, 112 * scale);
      // Base UH-60 helipad circle on east apron
      const [mbHx, mbHz] = toPx(MILITARY_BASE_POS.x + 42, MILITARY_BASE_POS.z - 4);
      ctx.strokeStyle = '#f59e0b';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(mbHx, mbHz, 14 * scale, 0, Math.PI * 2);
      ctx.stroke();

      // Washington, D.C. White House South Lawn & National Mall
      const [whLX, whLY] = toPx(WHITE_HOUSE_POS.x - 50, WHITE_HOUSE_POS.z - 54);
      ctx.fillStyle = '#2d5a27';
      ctx.fillRect(whLX, whLY, 100 * scale, 90 * scale);
      ctx.strokeStyle = '#e2e8f0';
      ctx.lineWidth = 1;
      ctx.strokeRect(whLX, whLY, 100 * scale, 90 * scale);
      const [mallLX, mallLY] = toPx(DC_POS.x - 50, -51);
      ctx.fillStyle = '#2f612a';
      ctx.fillRect(mallLX, mallLY, 100 * scale, 42 * scale);
      const [poolX, poolY] = toPx(DC_POS.x - 29, -41);
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(poolX, poolY, 14 * scale, 22 * scale);

      // Washington, D.C. streets + connector highways from Seattle
      ctx.strokeStyle = '#475569';
      ctx.lineWidth = Math.max(2, 10 * scale);
      for (const cz of [-300, -240, -120, -60, 0, 60]) {
        const [cl, cy] = toPx(-1048, cz);
        const [cr] = toPx(cz === -300 || cz === 60 ? -732 : -600, cz);
        ctx.beginPath();
        ctx.moveTo(cl, cy);
        ctx.lineTo(cr, cy);
        ctx.stroke();
      }
      for (const ax of [-1040, -980, -920, -800, -740]) {
        const [px, yt] = toPx(ax, -308);
        const [, yb] = toPx(ax, 68);
        ctx.beginPath();
        ctx.moveTo(px, yt);
        ctx.lineTo(px, yb);
        ctx.stroke();
      }

      // Giant Washington, D.C. International Airport & Joint Base Andrews Military Airfield
      const [dcaComX, dcaComY] = toPx(-1415, DC_AIRPORT_BOUNDS.minZ);
      ctx.fillStyle = '#334155';
      ctx.fillRect(dcaComX, dcaComY, 305 * scale, (DC_AIRPORT_BOUNDS.maxZ - DC_AIRPORT_BOUNDS.minZ) * scale);
      const [dcaMilX, dcaMilY] = toPx(DC_AIRPORT_BOUNDS.minX, DC_AIRPORT_BOUNDS.minZ);
      ctx.fillStyle = '#3f4a3c';
      ctx.fillRect(dcaMilX, dcaMilY, 275 * scale, (DC_AIRPORT_BOUNDS.maxZ - DC_AIRPORT_BOUNDS.minZ) * scale);
      ctx.strokeStyle = '#a3e635';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(dcaMilX, dcaMilY, 275 * scale, (DC_AIRPORT_BOUNDS.maxZ - DC_AIRPORT_BOUNDS.minZ) * scale);
      ctx.fillStyle = '#0f172a';
      for (const rx of [-1305, -1375, -1485]) {
        const [drX, drY] = toPx(rx - 18, -360);
        ctx.fillRect(drX, drY, 36 * scale, 560 * scale);
      }

      // Trimmed Seattle road grid (top 3 northern rows removed; clipped cleanly at z = -420 & west of Elliott Bay)
      ctx.strokeStyle = '#475569';
      ctx.lineWidth = Math.max(2, 10 * scale);
      for (const r of data.roadLines) {
        if (r < data.waterEdgeX) {
          const [rx, ry1] = toPx(r, -420);
          const [, ry2] = toPx(r, 258);
          ctx.beginPath();
          ctx.moveTo(rx, ry1);
          ctx.lineTo(rx, ry2);
          ctx.stroke();
        }

        if (r >= -420) {
          const [rx1, rz] = toPx(-616, r);
          const [rx2] = toPx(196, r);
          ctx.beginPath();
          ctx.moveTo(rx1, rz);
          ctx.lineTo(rx2, rz);
          ctx.stroke();
        }
      }

      // Railtown (Cedar Creek Junction) crossing avenues & streets inside the curved loop
      ctx.strokeStyle = '#475569';
      ctx.lineWidth = Math.max(2, 9 * scale);
      for (const ax of RAILTOWN_AVES) {
        const [axPx, ayTop] = toPx(ax, RAILTOWN_STS[0]);
        const [, ayBot] = toPx(ax, -420);
        ctx.beginPath();
        ctx.moveTo(axPx, ayTop);
        ctx.lineTo(axPx, ayBot);
        ctx.stroke();
      }
      for (const sz of RAILTOWN_STS) {
        const [sxL, sy] = toPx(RAILTOWN_AVES[0] - 8, sz);
        const [sxR] = toPx(RAILTOWN_AVES[RAILTOWN_AVES.length - 1] + 8, sz);
        ctx.beginPath();
        ctx.moveTo(sxL, sy);
        ctx.lineTo(sxR, sy);
        ctx.stroke();
      }

      // Railtown Military Base Airport tarmac & E-W Runway 09/27
      const [rmaX, rmaY] = toPx(RAILTOWN_MIL_AIRPORT_BOUNDS.minX, RAILTOWN_MIL_AIRPORT_BOUNDS.minZ);
      ctx.fillStyle = '#3f4a3c';
      ctx.fillRect(
        rmaX,
        rmaY,
        (RAILTOWN_MIL_AIRPORT_BOUNDS.maxX - RAILTOWN_MIL_AIRPORT_BOUNDS.minX) * scale,
        (RAILTOWN_MIL_AIRPORT_BOUNDS.maxZ - RAILTOWN_MIL_AIRPORT_BOUNDS.minZ) * scale
      );
      ctx.strokeStyle = '#a3e635';
      ctx.lineWidth = 1.4;
      ctx.strokeRect(
        rmaX,
        rmaY,
        (RAILTOWN_MIL_AIRPORT_BOUNDS.maxX - RAILTOWN_MIL_AIRPORT_BOUNDS.minX) * scale,
        (RAILTOWN_MIL_AIRPORT_BOUNDS.maxZ - RAILTOWN_MIL_AIRPORT_BOUNDS.minZ) * scale
      );
      ctx.fillStyle = '#0f172a';
      const [rmaRwX, rmaRwY] = toPx(RAILTOWN_MIL_AIRPORT_POS.x - 118, -755);
      ctx.fillRect(rmaRwX, rmaRwY, 236 * scale, 26 * scale);

      // Endless curved North Freight Railway loop (on empty grass land north of roads, clear of ocean)
      const [rwX, rSouthY] = toPx(RAILWAY_CURVE_WEST_X, RAILWAY_Z);
      const [reX, rNorthY] = toPx(RAILWAY_CURVE_EAST_X, RAILWAY_NORTH_Z);
      const [, rCenterY] = toPx(RAILWAY_CURVE_WEST_X, RAILWAY_CENTER_Z);
      const rRadPx = RAILWAY_RADIUS * scale;
      ctx.strokeStyle = '#cbd5e1';
      ctx.lineWidth = Math.max(2, 4 * scale);
      ctx.setLineDash([5, 3]);
      ctx.beginPath();
      ctx.moveTo(rwX, rSouthY);
      ctx.lineTo(reX, rSouthY);
      ctx.arc(reX, rCenterY, rRadPx, Math.PI / 2, -Math.PI / 2, true);
      ctx.lineTo(rwX, rNorthY);
      ctx.arc(rwX, rCenterY, rRadPx, -Math.PI / 2, Math.PI / 2, true);
      ctx.closePath();
      ctx.stroke();
      ctx.setLineDash([]);

      // Active railroad grade crossing markers (yellow-black bars)
      ctx.fillStyle = '#facc15';
      for (const cx of RAIL_CROSSINGS_X) {
        const [kx, ky] = toPx(cx, RAILWAY_Z);
        ctx.fillRect(kx - 4, ky - 2.5, 8, 5);
      }

      // Buildings
      for (const b of data.buildings) {
        const [bx, bz] = toPx(b.x, b.z);
        ctx.fillStyle = b.color;
        ctx.fillRect(bx - (b.w * scale) / 2, bz - (b.d * scale) / 2, Math.max(1.5, b.w * scale), Math.max(1.5, b.d * scale));
      }

      // District labels (subtle crisp cartography)
      ctx.fillStyle = 'rgba(226,232,240,0.62)';
      ctx.font = 'bold 10px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      const labels: [string, number, number][] = [
        ['SHORELINE', -180, -395],
        ['RAILTOWN', -390, -898],
        ['MIL AIRFIELD (C-130)', RAILTOWN_MIL_AIRPORT_POS.x, -896],
        ['BALLARD', -450, -60],
        ['DOWNTOWN', 30, -30],
        ['SPACE NEEDLE', -30, -110],
        ['SEA-TAC', 332, 200],
        ['EMERALD BEACH', 252, -340],
        ['PACIFIC OCEAN', 690, -340],
        ['ELLIOTT BAY', 390, -40],
        ['BEACON HILL', -180, 215],
        ['MILITARY BASE', MILITARY_BASE_POS.x, MILITARY_BASE_POS.z + 38],
        ['WASHINGTON, D.C.', -890, -328],
        ['WHITE HOUSE', WHITE_HOUSE_POS.x, WHITE_HOUSE_POS.z - 64],
        ['D.C. INTL AIRPORT', -1262, -428],
        ['ANDREWS MIL AIRFIELD', DC_MIL_AIRPORT_POS.x, -428],
      ];
      for (const [txt, lx, lz] of labels) {
        const [px, pz] = toPx(lx, lz);
        ctx.fillText(txt, px, pz);
      }

      // Helper badge renderer
      const drawBadge = (
        wx: number,
        wz: number,
        bg: string,
        label: string,
        shape: 'square' | 'circle' = 'square',
        radius = 9
      ) => {
        const [bx, bz] = toPx(wx, wz);
        ctx.fillStyle = bg;
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1.5;
        if (shape === 'circle') {
          ctx.beginPath();
          ctx.arc(bx, bz, radius, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        } else {
          ctx.fillRect(bx - radius, bz - radius, radius * 2, radius * 2);
          ctx.strokeRect(bx - radius, bz - radius, radius * 2, radius * 2);
        }
        ctx.fillStyle = '#ffffff';
        ctx.font = `bold ${label.length > 1 ? 8 : 10}px sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(label, bx, bz + 0.5);
      };

      // Bayside Garage (G)
      drawBadge(GARAGE_POS.x, GARAGE_POS.z, '#d97706', 'G', 'square', 8);

      // Starter House (H)
      drawBadge(PLAYER_HOME_POS.x, PLAYER_HOME_POS.z, '#0284c7', 'H', 'square', 10);

      // 6 Restaurants (R)
      for (const rest of RESTAURANTS) {
        drawBadge(rest.x, rest.z, '#f97316', 'R', 'circle', 8);
      }

      // 5 Weapon Shops (W)
      for (const shop of WEAPON_SHOPS) {
        drawBadge(shop.x, shop.z, '#10b981', 'W', 'square', 8.5);
      }

      // Far Sea-Tac UH-60 Black Hawk Pad (BH)
      drawBadge(BLACKHAWK_PAD_POS.x, BLACKHAWK_PAD_POS.z, '#e11d48', 'BH', 'circle', 10);

      // Railtown Upper Building Bell 506 Rooftop Helipad (506)
      drawBadge(RAILTOWN_HELIPAD_POS.x, RAILTOWN_HELIPAD_POS.z, '#0284c7', '506', 'circle', 9.5);

      // Railtown Military Airfield (RMA — C-130 Hercules)
      drawBadge(RAILTOWN_MIL_AIRPORT_POS.x, RAILTOWN_MIL_AIRPORT_POS.z, '#4d7c0f', 'RMA', 'square', 10.5);

      // Sikorsky SH-3 Sea King Helipads (SK) — Sea-Tac & D.C. International Airport
      drawBadge(300, 90, '#e85d04', 'SK', 'circle', 9);
      drawBadge(-1210, -355, '#e85d04', 'SK', 'circle', 9);

      // Joint Base Puget Military Base (MB)
      drawBadge(MILITARY_BASE_POS.x, MILITARY_BASE_POS.z, '#4d7c0f', 'MB', 'square', 11);
      drawBadge(POLICE_STATION_POS.x, POLICE_STATION_POS.z, '#1d4ed8', 'PD', 'square', 11);

      // Emerald Stadium Race Track oval + badge (RT)
      {
        const [rtX, rtY] = toPx(RACE_TRACK_BOUNDS.minX, RACE_TRACK_BOUNDS.minZ);
        const rtW = (RACE_TRACK_BOUNDS.maxX - RACE_TRACK_BOUNDS.minX) * scale;
        const rtH = (RACE_TRACK_BOUNDS.maxZ - RACE_TRACK_BOUNDS.minZ) * scale;
        ctx.fillStyle = '#256c32';
        ctx.fillRect(rtX, rtY, rtW, rtH);
        ctx.strokeStyle = '#94a3b8';
        ctx.lineWidth = 1;
        ctx.strokeRect(rtX, rtY, rtW, rtH);
        const [rcx, rcy] = toPx(RACE_TRACK_POS.x, RACE_TRACK_POS.z);
        const rhs = RACE_STRAIGHT_HALF * scale;
        const rr = RACE_CORNER_R * scale;
        ctx.strokeStyle = '#f8fafc';
        ctx.lineWidth = Math.max(2.6, 18 * scale);
        ctx.beginPath();
        ctx.moveTo(rcx - rhs, rcy + rr);
        ctx.lineTo(rcx + rhs, rcy + rr);
        ctx.arc(rcx + rhs, rcy, rr, Math.PI / 2, -Math.PI / 2, true);
        ctx.lineTo(rcx - rhs, rcy - rr);
        ctx.arc(rcx - rhs, rcy, rr, -Math.PI / 2, Math.PI / 2, true);
        ctx.closePath();
        ctx.stroke();
        ctx.strokeStyle = '#1e293b';
        ctx.lineWidth = Math.max(1.8, 12 * scale);
        ctx.stroke();
        drawBadge(RACE_TRACK_POS.x, RACE_TRACK_POS.z, '#f59e0b', 'RT', 'circle', 10.5);
      }

      // Pacific Offshore Oil Rig & SH-3 Sea King Helipad (OR)
      drawBadge(OIL_RIG_POS.x, OIL_RIG_POS.z, '#ea580c', 'OR', 'square', 11);
      drawBadge(OIL_RIG_HELIPAD_POS.x, OIL_RIG_HELIPAD_POS.z, '#e85d04', 'SK', 'circle', 8);

      // The White House · Washington, D.C. (WH)
      drawBadge(WHITE_HOUSE_POS.x, WHITE_HOUSE_POS.z - 22, '#1e3a8a', 'WH', 'square', 11);

      // Washington, D.C. International Airport (DCA) & Military Airfield (JBA)
      drawBadge(DC_AIRPORT_POS.x + 125, DC_AIRPORT_POS.z, '#0284c7', 'DCA', 'square', 11);
      drawBadge(DC_MIL_AIRPORT_POS.x, DC_MIL_AIRPORT_POS.z, '#4d7c0f', 'JBA', 'square', 11);

      // Live Costa Concordia Cruise Ship marker & label on the ocean
      {
        const [csx, csz] = toPx(data.cruiseX, data.cruiseZ);
        ctx.save();
        ctx.translate(csx, csz);
        ctx.rotate(-data.cruiseYaw);
        ctx.fillStyle = '#f8fafc';
        ctx.strokeStyle = '#0f2a5c';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(0, 12);
        ctx.lineTo(5.8, -8);
        ctx.lineTo(-5.8, -8);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#facc15';
        ctx.fillRect(-3.2, -3.5, 6.4, 5.2);
        ctx.restore();

        ctx.fillStyle = '#fef08a';
        ctx.strokeStyle = 'rgba(15,23,42,0.88)';
        ctx.lineWidth = 3;
        ctx.font = 'bold 9.5px sans-serif';
        ctx.textAlign = 'center';
        ctx.strokeText('COSTA CONCORDIA', csx, csz - 15);
        ctx.fillText('COSTA CONCORDIA', csx, csz - 15);
      }

      // Active Mission golden route + star
      const [plx, plz] = toPx(data.playerX, data.playerZ);
      if (data.missionX !== null && data.missionZ !== null) {
        const [mx, mz] = toPx(data.missionX, data.missionZ);
        ctx.strokeStyle = 'rgba(250,204,21,0.85)';
        ctx.lineWidth = 2.5;
        ctx.setLineDash([6, 5]);
        ctx.beginPath();
        ctx.moveTo(plx, plz);
        ctx.lineTo(mx, mz);
        ctx.stroke();
        ctx.setLineDash([]);
        drawBadge(data.missionX, data.missionZ, '#eab308', 'M', 'circle', 10);
      }

      // Custom Waypoint cyan route + pin
      if (data.waypointX !== null && data.waypointZ !== null) {
        const [wx, wz] = toPx(data.waypointX, data.waypointZ);
        ctx.strokeStyle = 'rgba(56,189,248,0.92)';
        ctx.lineWidth = 2.5;
        ctx.setLineDash([6, 5]);
        ctx.beginPath();
        ctx.moveTo(plx, plz);
        ctx.lineTo(wx, wz);
        ctx.stroke();
        ctx.setLineDash([]);

        ctx.fillStyle = '#38bdf8';
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(wx, wz, 8, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#0f172a';
        ctx.font = 'bold 9px sans-serif';
        ctx.fillText('P', wx, wz + 0.5);
      }

      // Player heading arrow
      ctx.save();
      ctx.translate(plx, plz);
      ctx.rotate(-data.playerYaw + Math.PI);
      ctx.fillStyle = '#22c55e';
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, -10);
      ctx.lineTo(7, 7);
      ctx.lineTo(0, 3);
      ctx.lineTo(-7, 7);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    };

    draw();
    window.addEventListener('resize', draw);
    return () => window.removeEventListener('resize', draw);
  }, [data]);

  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const { toWorld } = getTransform(rect.width, rect.height);
    const [wx, wz] = toWorld(e.clientX - rect.left, e.clientY - rect.top);
    onSetWaypoint(wx, wz);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/95 flex flex-col p-3 sm:p-5 select-none">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-white/10">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded bg-sky-500/20 border border-sky-400/50 flex items-center justify-center text-sky-300">
            <MapPin size={18} />
          </div>
          <div>
            <h2 className="text-sm sm:text-base font-bold tracking-wider uppercase text-white leading-tight">
              Seattle Interactive Map
            </h2>
            <p className="text-[11px] text-slate-400">
              Tap or click anywhere to drop a GPS waypoint pin
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {data.waypointX !== null && data.waypointZ !== null && (
            <button
              onClick={onClearWaypoint}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded bg-sky-500/20 border border-sky-400/50 text-sky-200 hover:bg-sky-500/30 text-xs font-semibold cursor-pointer"
            >
              <Trash2 size={13} />
              Clear Pin {waypointDistance !== null ? `(${waypointDistance}m)` : ''}
            </button>
          )}
          <button
            onClick={onClose}
            className="flex items-center gap-1 px-3 py-1.5 rounded bg-white/10 hover:bg-white/20 text-white text-xs font-semibold cursor-pointer"
          >
            <X size={15} />
            Close
          </button>
        </div>
      </div>

      {/* Map Canvas */}
      <div className="flex-1 min-h-0 my-2 relative rounded-lg overflow-hidden border border-white/15 bg-slate-900">
        <canvas
          ref={canvasRef}
          onClick={handleCanvasClick}
          className="w-full h-full block cursor-crosshair touch-manipulation"
        />
      </div>

      {/* Legend Bar */}
      <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1.5 pt-1 text-[11px] font-medium text-slate-200">
        <span className="flex items-center gap-1.5">
          <span className="inline-flex w-4 h-4 items-center justify-center rounded-sm bg-sky-600 text-[9px] font-bold text-white">H</span>
          My House
        </span>
        <span className="flex items-center gap-1.5">
          <span className="inline-flex w-4 h-4 items-center justify-center rounded-full bg-orange-500 text-[9px] font-bold text-white">R</span>
          Restaurants ({RESTAURANTS.length})
        </span>
        <span className="flex items-center gap-1.5">
          <span className="inline-flex w-4 h-4 items-center justify-center rounded-sm bg-emerald-500 text-[9px] font-bold text-white">W</span>
          Weapon Shops ({WEAPON_SHOPS.length})
        </span>
        <span className="flex items-center gap-1.5">
          <span className="inline-flex w-4 h-4 items-center justify-center rounded-sm bg-amber-600 text-[9px] font-bold text-white">G</span>
          Garage
        </span>
        <span className="flex items-center gap-1.5">
          <span className="inline-flex w-5 h-4 items-center justify-center rounded-full bg-rose-600 text-[8px] font-bold text-white">BH</span>
          UH-60 Black Hawk
        </span>
        <span className="flex items-center gap-1.5">
          <span className="inline-flex w-5 h-4 items-center justify-center rounded-sm bg-lime-700 border border-lime-300/70 text-[8px] font-bold text-white">MB</span>
          Military Base
        </span>
        <span className="flex items-center gap-1.5">
          <span className="inline-flex w-5 h-4 items-center justify-center rounded-full bg-amber-500 text-[8px] font-bold text-slate-950">RT</span>
          Stadium Race Track
        </span>
        <span className="flex items-center gap-1.5">
          <span className="inline-flex w-5 h-4 items-center justify-center rounded-sm bg-orange-600 border border-amber-300/80 text-[8px] font-bold text-white">OR</span>
          Oil Rig (SH-3)
        </span>
        <span className="flex items-center gap-1.5">
          <span className="inline-flex w-5 h-4 items-center justify-center rounded-sm bg-blue-900 border border-white/80 text-[8px] font-bold text-white">WH</span>
          White House (D.C.)
        </span>
        <span className="flex items-center gap-1.5">
          <span className="inline-flex w-6 h-4 items-center justify-center rounded-sm bg-sky-600 border border-white/80 text-[8px] font-bold text-white">DCA</span>
          D.C. Airport (B757)
        </span>
        <span className="flex items-center gap-1.5">
          <span className="inline-flex w-6 h-4 items-center justify-center rounded-sm bg-lime-700 border border-lime-300/70 text-[8px] font-bold text-white">JBA</span>
          D.C. Military Airfield (F-22 / F-18)
        </span>
        <span className="flex items-center gap-1.5">
          <span className="inline-flex w-4 h-4 items-center justify-center rounded-sm bg-yellow-400 border border-blue-950 text-[8px] font-black text-blue-950">C</span>
          Costa Concordia
        </span>
        <span className="flex items-center gap-1.5">
          <span className="inline-flex w-6 h-4 items-center justify-center rounded-full bg-sky-600 border border-yellow-400 text-[7px] font-bold text-white">506</span>
          Bell 506 Helipad (Railtown)
        </span>
        <span className="flex items-center gap-1.5">
          <span className="inline-flex w-6 h-4 items-center justify-center rounded-sm bg-lime-700 border border-lime-300/70 text-[7px] font-bold text-white">RMA</span>
          Railtown Mil Airfield (C-130)
        </span>
        <span className="flex items-center gap-1.5">
          <span className="inline-flex w-4 h-4 items-center justify-center rounded-full bg-yellow-500 text-[9px] font-bold text-slate-900">M</span>
          Mission
        </span>
        <span className="flex items-center gap-1.5">
          <span className="inline-flex w-4 h-4 items-center justify-center rounded-full bg-sky-400 text-[9px] font-bold text-slate-950">P</span>
          Custom Pin
        </span>
      </div>
    </div>
  );
};
