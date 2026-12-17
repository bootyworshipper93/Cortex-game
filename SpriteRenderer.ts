export type SpriteImageSource = HTMLImageElement | HTMLCanvasElement;

export function getSpriteSourceDimensions(
  src: SpriteImageSource | null | undefined,
): {width: number; height: number} | null {
  if (!src) return null;
  if (src instanceof HTMLCanvasElement) {
    return src.width > 0 && src.height > 0
      ? {width: src.width, height: src.height}
      : null;
  }
  return src.complete && src.naturalWidth > 0 && src.naturalHeight > 0
    ? {width: src.naturalWidth, height: src.naturalHeight}
    : null;
}

export interface SpriteActionConfig {
  imageUrl: string;
  totalFrames: number;
  frameWidth: number;
  frameHeight: number;
  fps: number;
  loop?: boolean;
  /** Optional horizontal frame index list to cycle (e.g. [1, 2] for Step A / Step B). */
  frameSequence?: number[];
  /** Optional explicit total horizontal slices for exact fractional strip division. */
  stripSlices?: number;
  /** Optional explicit grid column/row counts for exact fractional 2D sprite sheet slicing (e.g. 2x2). */
  gridCols?: number;
  gridRows?: number;
}

export interface SpriteAnimationState {
  currentAction: string;
  currentFrame: number;
  timer: number;
}

export class SpriteRenderer {
  private configs: Record<string, SpriteActionConfig>;

  constructor(configs: Record<string, SpriteActionConfig>) {
    this.configs = configs;
  }

  /**
   * Advances the animation state based on delta time.
   */
  getNextState(
    currentState: SpriteAnimationState,
    deltaTime: number,
  ): SpriteAnimationState {
    const config = this.configs[currentState.currentAction];
    if (!config || config.fps <= 0) return currentState;

    const seqLength = config.frameSequence?.length ?? config.totalFrames;
    if (seqLength <= 1) return currentState;

    const nextState = {...currentState};
    nextState.timer += deltaTime;
    const frameDuration = 1 / config.fps;

    if (nextState.timer >= frameDuration) {
      const framesToAdvance = Math.floor(nextState.timer / frameDuration);
      nextState.timer %= frameDuration;
      const prevFrame = nextState.currentFrame;
      nextState.currentFrame = (prevFrame + framesToAdvance) % seqLength;

      if (config.loop === false && nextState.currentFrame < prevFrame) {
        nextState.currentFrame = seqLength - 1;
      }
    }
    return nextState;
  }

  /**
   * Resolves the concrete source frame index inside the strip/sheet.
   */
  resolveSourceFrameIndex(state: SpriteAnimationState): number {
    const config = this.configs[state.currentAction];
    if (!config) return 0;
    if (config.frameSequence && config.frameSequence.length > 0) {
      const idx =
        ((state.currentFrame % config.frameSequence.length) +
          config.frameSequence.length) %
        config.frameSequence.length;
      return config.frameSequence[idx];
    }
    return state.currentFrame;
  }

  /**
   * Draws the sprite frame to the canvas using preloaded images and nearest-neighbor sampling.
   * Uses exact equal-thirds slicing when `stripSlices` is provided so frames stay locked
   * to a fixed relative anchor inside each slice with zero per-frame recentering drift.
   */
  draw(
    ctx: CanvasRenderingContext2D,
    state: SpriteAnimationState,
    x: number,
    y: number,
    width: number,
    height: number,
    loadedImages: Record<string, SpriteImageSource | null>,
  ) {
    const config = this.configs[state.currentAction];
    if (!config) return;

    const img = loadedImages[config.imageUrl];
    const dims = getSpriteSourceDimensions(img);

    if (!img || !dims) {
      ctx.fillStyle = '#36e6c2';
      ctx.fillRect(x, y, width, height);
      return;
    }

    const frameIdx = this.resolveSourceFrameIndex(state);
    let sourceX: number;
    let sourceY: number;
    let sourceW: number;
    let sourceH: number;

    if (
      config.gridCols &&
      config.gridCols > 0 &&
      config.gridRows &&
      config.gridRows > 0
    ) {
      sourceW = dims.width / config.gridCols;
      sourceH = dims.height / config.gridRows;
      const col = frameIdx % config.gridCols;
      const row = Math.floor(frameIdx / config.gridCols);
      sourceX = col * sourceW;
      sourceY = row * sourceH;
    } else if (config.stripSlices && config.stripSlices > 0) {
      sourceW = dims.width / config.stripSlices;
      sourceH = dims.height;
      sourceX = frameIdx * sourceW;
      sourceY = 0;
    } else {
      const framesPerRow = Math.max(
        1,
        Math.floor(dims.width / config.frameWidth),
      );
      sourceW = config.frameWidth;
      sourceH = config.frameHeight;
      sourceX = (frameIdx % framesPerRow) * config.frameWidth;
      sourceY = Math.floor(frameIdx / framesPerRow) * config.frameHeight;
    }

    ctx.drawImage(
      img,
      sourceX,
      sourceY,
      sourceW,
      sourceH,
      x,
      y,
      width,
      height,
    );
  }
}
