import { useRef, useEffect, useCallback } from 'react';
import Matter from 'matter-js';
import { COIN_TIERS, getTierConfig } from '../constants/coinTiers';
import { GAME_CONFIG, WALL_THICKNESS } from '../constants/gameConfig';
import { useMergeFallRNStore } from '../stores/mergeFallRNStore';
import { BasketLayout, GameStatus } from '../types/game.types';

const { Engine, World, Bodies, Events, Composite, Body } = Matter;

// IDs currently mid-merge — prevents the same pair from double-merging
const pendingMergeIds = new Set<number>();

export function useGameEngine(basket: BasketLayout) {
  const engineRef = useRef<Matter.Engine | null>(null);
  const rafRef = useRef<number>(0);
  // Ref so the RAF loop always sees the latest gameStatus without stale closures
  const gameStatusRef = useRef<GameStatus>('idle');

  const setRenderCoins = useMergeFallRNStore(s => s.setRenderCoins);
  const addScore = useMergeFallRNStore(s => s.addScore);
  const addMergingId = useMergeFallRNStore(s => s.addMergingId);
  const removeMergingId = useMergeFallRNStore(s => s.removeMergingId);
  const setGameStatus = useMergeFallRNStore(s => s.setGameStatus);

  // Keep gameStatusRef in sync without subscribing inside the loop
  useEffect(() => {
    return useMergeFallRNStore.subscribe(state => {
      gameStatusRef.current = state.gameStatus;
    });
  }, []);

  // ── Engine init ──────────────────────────────────────────────────────────

  useEffect(() => {
    const engine = Engine.create({ gravity: { x: 0, y: GAME_CONFIG.GRAVITY_Y } });
    const wt = WALL_THICKNESS;

    // Static basket walls
    const floor = Bodies.rectangle(
      basket.x + basket.width / 2,
      basket.y + basket.height + wt / 2,
      basket.width + wt * 2,
      wt,
      { isStatic: true, label: 'wall', friction: 0.8 },
    );
    const leftWall = Bodies.rectangle(
      basket.x - wt / 2,
      basket.y + basket.height / 2,
      wt,
      basket.height + wt,
      { isStatic: true, label: 'wall', friction: 0.5 },
    );
    const rightWall = Bodies.rectangle(
      basket.x + basket.width + wt / 2,
      basket.y + basket.height / 2,
      wt,
      basket.height + wt,
      { isStatic: true, label: 'wall', friction: 0.5 },
    );
    World.add(engine.world, [floor, leftWall, rightWall]);

    // ── Collision → merge detection ─────────────────────────────────────

    Events.on(engine, 'collisionStart', event => {
      event.pairs.forEach(pair => {
        const { bodyA, bodyB } = pair;
        if (!bodyA.label.startsWith('coin_') || !bodyB.label.startsWith('coin_')) return;

        const tierA = parseInt(bodyA.label.split('_')[1], 10);
        const tierB = parseInt(bodyB.label.split('_')[1], 10);
        if (tierA !== tierB || tierA >= COIN_TIERS.length) return;
        if (pendingMergeIds.has(bodyA.id) || pendingMergeIds.has(bodyB.id)) return;

        pendingMergeIds.add(bodyA.id);
        pendingMergeIds.add(bodyB.id);
        addMergingId(bodyA.id);
        addMergingId(bodyB.id);

        const idA = bodyA.id;
        const idB = bodyB.id;
        const midX = (bodyA.position.x + bodyB.position.x) / 2;
        const midY = (bodyA.position.y + bodyB.position.y) / 2;
        const newTier = tierA + 1;
        const newConfig = getTierConfig(newTier);
        const scoreGain = newConfig.scoreValue;

        setTimeout(() => {
          // Bodies might have been removed already — guard
          const existing = Composite.allBodies(engine.world).map(b => b.id);
          if (!existing.includes(idA) || !existing.includes(idB)) {
            pendingMergeIds.delete(idA);
            pendingMergeIds.delete(idB);
            removeMergingId(idA);
            removeMergingId(idB);
            return;
          }

          const bA = Composite.allBodies(engine.world).find(b => b.id === idA);
          const bB = Composite.allBodies(engine.world).find(b => b.id === idB);
          if (bA) World.remove(engine.world, bA);
          if (bB) World.remove(engine.world, bB);

          const merged = Bodies.circle(midX, midY, newConfig.radius, {
            restitution: GAME_CONFIG.COIN_RESTITUTION,
            friction: GAME_CONFIG.COIN_FRICTION,
            frictionAir: GAME_CONFIG.COIN_FRICTION_AIR,
            label: `coin_${newTier}`,
          });
          // Give merged coin a small upward nudge so it feels "alive"
          Body.setVelocity(merged, { x: 0, y: -1.5 });
          World.add(engine.world, merged);

          addScore(scoreGain);
          pendingMergeIds.delete(idA);
          pendingMergeIds.delete(idB);
          removeMergingId(idA);
          removeMergingId(idB);
        }, GAME_CONFIG.MERGE_DELAY_MS);
      });
    });

    engineRef.current = engine;
    pendingMergeIds.clear();

    return () => {
      cancelAnimationFrame(rafRef.current);
      Events.off(engine, 'collisionStart');
      Engine.clear(engine);
      engineRef.current = null;
      pendingMergeIds.clear();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [basket.x, basket.y, basket.width, basket.height]);

  // ── Game loop ────────────────────────────────────────────────────────────

  const startLoop = useCallback(() => {
    let gameOverTriggered = false;

    const loop = () => {
      const engine = engineRef.current;
      if (!engine) return;

      Engine.update(engine, GAME_CONFIG.PHYSICS_STEP_MS);

      const bodies = Composite.allBodies(engine.world);
      const coinBodies = bodies.filter(b => b.label.startsWith('coin_'));

      const coins = coinBodies.map(b => {
        const tier = parseInt(b.label.split('_')[1], 10);
        const cfg = getTierConfig(tier);
        return {
          id: b.id,
          tier,
          x: b.position.x,
          y: b.position.y,
          radius: cfg.radius,
          color: cfg.color,
          name: cfg.name,
          symbol: cfg.symbol,
          merging: pendingMergeIds.has(b.id),
        };
      });

      setRenderCoins(coins);

      // Game over: a settled coin's top edge is above basket rim + threshold.
      // Only check during 'idle' — skip while a coin is actively dropping so
      // the freshly-spawned coin (which starts above the rim with speed=0)
      // doesn't immediately trigger a false game-over.
      if (!gameOverTriggered && gameStatusRef.current === 'idle') {
        const overflowCoin = coinBodies.find(b => {
          const tier = parseInt(b.label.split('_')[1], 10);
          const radius = getTierConfig(tier).radius;
          const topEdge = b.position.y - radius;
          const speed = Math.sqrt(b.velocity.x ** 2 + b.velocity.y ** 2);
          return topEdge < basket.y - GAME_CONFIG.GAME_OVER_THRESHOLD_PX && speed < 1.5;
        });

        if (overflowCoin) {
          gameOverTriggered = true;
          cancelAnimationFrame(rafRef.current);
          setGameStatus('gameOver');
          return;
        }
      }

      rafRef.current = requestAnimationFrame(loop);
    };

    rafRef.current = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(rafRef.current);
    };
  }, [setRenderCoins, setGameStatus, basket.y]);

  const stopLoop = useCallback(() => {
    cancelAnimationFrame(rafRef.current);
  }, []);

  // ── Public API ───────────────────────────────────────────────────────────

  const addCoin = useCallback((x: number, y: number, tier: number): number | null => {
    const engine = engineRef.current;
    if (!engine) return null;

    const cfg = getTierConfig(tier);
    const clampedX = Math.max(
      basket.x + cfg.radius,
      Math.min(x, basket.x + basket.width - cfg.radius),
    );

    const body = Bodies.circle(clampedX, y, cfg.radius, {
      restitution: GAME_CONFIG.COIN_RESTITUTION,
      friction: GAME_CONFIG.COIN_FRICTION,
      frictionAir: GAME_CONFIG.COIN_FRICTION_AIR,
      label: `coin_${tier}`,
    });
    // Give the coin a small initial downward nudge so its speed immediately
    // exceeds the game-over speed threshold (1.5) while falling. Without this,
    // a freshly-spawned coin has speed=0 which could trigger overflow detection
    // even before the gameStatus guard kicks in.
    Body.setVelocity(body, { x: 0, y: 3 });
    World.add(engine.world, body);
    return body.id;
  }, [basket.x, basket.width]);

  const clearCoins = useCallback(() => {
    const engine = engineRef.current;
    if (!engine) return;
    Composite.allBodies(engine.world)
      .filter(b => b.label.startsWith('coin_'))
      .forEach(b => World.remove(engine.world, b));
    pendingMergeIds.clear();
  }, []);

  return { engineRef, startLoop, stopLoop, addCoin, clearCoins };
}
