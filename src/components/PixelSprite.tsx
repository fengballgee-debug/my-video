import React from "react";

/**
 * 像素风角色精灵系统
 * 每个精灵定义为字符串数组，每个字符代表一个"像素块"
 * 字符映射: '#' = 主色, '@' = 副色, '*' = 亮色, '.' = 暗色, ' ' = 透明
 */

export interface SpriteDef {
  width: number;
  height: number;
  /** 像素宽高比（通常 1:1） */
  data: string[];
}

// ============================================================
// 精灵数据定义
// ============================================================

/** 站立的人（面向右） */
const PERSON_STAND: SpriteDef = {
  width: 10, height: 16,
  data: [
    "   ####   ",
    "   ####   ",
    "  ######  ",
    "  ######  ",
    "   ####   ",
    "   ####   ",
    "   ####   ",
    "  ######  ",
    "  ######  ",
    "  ##  ##  ",
    "  ##  ##  ",
    "   ####   ",
    "   ####   ",
    "   ####   ",
    "  ##  ##  ",
    "  ##  ##  ",
  ],
};

/** 走路帧1 */
const PERSON_WALK1: SpriteDef = {
  width: 10, height: 16,
  data: [
    "   ####   ",
    "   ####   ",
    "  ######  ",
    "  ######  ",
    "   ####   ",
    "   ####   ",
    "   ####   ",
    "  ######  ",
    "  ######  ",
    "  ##  ##  ",
    "  ##  ##  ",
    "   ####   ",
    "  ##  ##  ",
    "  ##  ##  ",
    " ##    ## ",
    " ##    ## ",
  ],
};

/** 走路帧2 */
const PERSON_WALK2: SpriteDef = {
  width: 10, height: 16,
  data: [
    "   ####   ",
    "   ####   ",
    "  ######  ",
    "  ######  ",
    "   ####   ",
    "   ####   ",
    "   ####   ",
    "  ######  ",
    "  ######  ",
    "  ##  ##  ",
    "  ##  ##  ",
    "  ######  ",
    "  ######  ",
    "  ##  ##  ",
    "  ##  ##  ",
    " ##    ## ",
  ],
};

/** 坐禅的人 */
const PERSON_MEDITATE: SpriteDef = {
  width: 14, height: 10,
  data: [
    "    ####    ",
    "   ######   ",
    "    ####    ",
    "    ####    ",
    "  ########  ",
    " ##  ##  ## ",
    "##   ##   ##",
    "  ##    ##  ",
    " ##      ## ",
    "##        ##",
  ],
};

/** 打伞的人 */
const PERSON_UMBRELLA: SpriteDef = {
  width: 12, height: 16,
  data: [
    "    ####    ",
    "   ######   ",
    "  ########  ",
    "  ########  ",
    "  ########  ",
    "    ####    ",
    "    ####    ",
    "   ######   ",
    "   ######   ",
    "    ####    ",
    "   ######   ",
    "   ######   ",
    "   ##  ##   ",
    "   ##  ##   ",
    "   ##  ##   ",
    "   ##  ##   ",
  ],
};

/** 猫（坐着） */
const CAT_SIT: SpriteDef = {
  width: 10, height: 10,
  data: [
    "  ##  ##  ",
    "  ##  ##  ",
    "  ######  ",
    " ###  ### ",
    "  ######  ",
    "  ##  ##  ",
    "  ######  ",
    "  ######  ",
    "  ######  ",
    " ##    ## ",
  ],
};

/** 飞鸟 */
const BIRD_FLY: SpriteDef = {
  width: 10, height: 6,
  data: [
    " ##    ## ",
    "  ##  ##  ",
    "  ######  ",
    "  ######  ",
    "   ####   ",
    "    ##    ",
  ],
};

/** 鸟帧2（翅膀向下） */
const BIRD_FLY2: SpriteDef = {
  width: 10, height: 8,
  data: [
    "  ##  ##  ",
    "   ####   ",
    "  ######  ",
    "  ######  ",
    "   ####   ",
    " ##    ## ",
    "  ##  ##  ",
    "   ####   ",
  ],
};

/** 像素心形 */
const HEART: SpriteDef = {
  width: 10, height: 8,
  data: [
    "  ##  ##  ",
    " ######## ",
    " ######## ",
    "  ######  ",
    "  ######  ",
    "   ####   ",
    "   ####   ",
    "    ##    ",
  ],
};

/** 星星 */
const STAR: SpriteDef = {
  width: 12, height: 12,
  data: [
    "     ##     ",
    "    ####    ",
    "   ######   ",
    "  ########  ",
    "  ########  ",
    " ########## ",
    " ########## ",
    "  ########  ",
    "   ######   ",
    "  ##@##@##  ",
    " ##@@@@@@## ",
    "##  @@@@  ##",
  ],
};

/** 音符 */
const MUSIC_NOTE: SpriteDef = {
  width: 6, height: 10,
  data: [
    "  ##  ",
    "  ##  ",
    "  ##  ",
    "  ##  ",
    "  ####",
    "  ####",
    "  ####",
    "  ####",
    " #### ",
    "####  ",
  ],
};

/** 月亮 */
const MOON: SpriteDef = {
  width: 10, height: 10,
  data: [
    "   #####  ",
    "  ##   ## ",
    " ##     ##",
    " ##     ##",
    " ##    ## ",
    " ##   ##  ",
    " ##  ##   ",
    " ## ##    ",
    "  ####    ",
    "   ##     ",
  ],
};

/** 萤火虫/余烬粒子（小光点 + 光晕） */
const FIREFLY: SpriteDef = {
  width: 5, height: 5,
  data: [
    "  #  ",
    " #*# ",
    " #*# ",
    " #*# ",
    "  #  ",
  ],
};

/** 树叶/花瓣 */
const LEAF: SpriteDef = {
  width: 6, height: 6,
  data: [
    "  ##  ",
    " #### ",
    "######",
    " #### ",
    "  ##  ",
    "  ##  ",
  ],
};

/** 光柱/光线（垂直光束） */
const LIGHT_RAY: SpriteDef = {
  width: 4, height: 12,
  data: [
    " ** ",
    " ** ",
    " ** ",
    " ** ",
    " ## ",
    " ## ",
    " ## ",
    " ## ",
    " ## ",
    " .# ",
    " .# ",
    " .# ",
  ],
};

/** 跑步帧1（动态姿势） */
const PERSON_RUN1: SpriteDef = {
  width: 12, height: 16,
  data: [
    "    ####    ",
    "   ######   ",
    "    ####    ",
    "    ####    ",
    "   ######   ",
    "   ######   ",
    "    ####    ",
    "   ######   ",
    "  ##    ##  ",
    " ##      ## ",
    "  ##    ##  ",
    "   ##  ##   ",
    "   ##  ##   ",
    "  ##    ##  ",
    " ##      ## ",
    "##        ##",
  ],
};

/** 跑步帧2（交替姿势） */
const PERSON_RUN2: SpriteDef = {
  width: 12, height: 16,
  data: [
    "    ####    ",
    "   ######   ",
    "    ####    ",
    "    ####    ",
    "   ######   ",
    "   ######   ",
    "    ####    ",
    "   ######   ",
    "  ##    ##  ",
    " ##      ## ",
    "  ##    ##  ",
    "  ##    ##  ",
    "  ##    ##  ",
    " ##      ## ",
    " ##      ## ",
    "  ##    ##  ",
  ],
};

// ============================================================
// 精灵渲染组件
// ============================================================

interface PixelSpriteProps {
  sprite: SpriteDef;
  /** 每个像素块的尺寸 */
  pixelSize?: number;
  /** 主色 */
  color?: string;
  /** 副色 */
  accentColor?: string;
  /** 亮色 */
  lightColor?: string;
  /** 暗色 */
  darkColor?: string;
  /** 水平翻转 */
  flipX?: boolean;
  style?: React.CSSProperties;
}

export const PixelSprite: React.FC<PixelSpriteProps> = ({
  sprite,
  pixelSize = 3,
  color = "#ffffff",
  accentColor = "#ffcc00",
  lightColor = "#ffffff",
  darkColor = "#555555",
  flipX = false,
  style,
}) => {
  const rects: React.ReactNode[] = [];

  sprite.data.forEach((row, y) => {
    for (let x = 0; x < row.length; x++) {
      const ch = row[x];
      if (ch === " ") continue;

      let fill = color;
      if (ch === "@") fill = accentColor;
      else if (ch === "*") fill = lightColor;
      else if (ch === ".") fill = darkColor;

      const drawX = flipX ? (sprite.width - 1 - x) * pixelSize : x * pixelSize;

      rects.push(
        <rect
          key={`${x}-${y}`}
          x={drawX}
          y={y * pixelSize}
          width={pixelSize}
          height={pixelSize}
          fill={fill}
          shapeRendering="crispEdges"
        />
      );
    }
  });

  return (
    <svg
      width={sprite.width * pixelSize}
      height={sprite.height * pixelSize}
      viewBox={`0 0 ${sprite.width * pixelSize} ${sprite.height * pixelSize}`}
      style={{ display: "block", imageRendering: "pixelated", ...style }}
      shapeRendering="crispEdges"
    >
      {rects}
    </svg>
  );
};

// ============================================================
// 导出所有精灵定义
// ============================================================
export const SPRITES = {
  PERSON_STAND,
  PERSON_WALK1,
  PERSON_WALK2,
  PERSON_RUN1,
  PERSON_RUN2,
  PERSON_MEDITATE,
  PERSON_UMBRELLA,
  CAT_SIT,
  BIRD_FLY,
  BIRD_FLY2,
  HEART,
  STAR,
  MUSIC_NOTE,
  MOON,
  FIREFLY,
  LEAF,
  LIGHT_RAY,
} as const;
