import React from "react";
import {
  AbsoluteFill,
  interpolate,
  useCurrentFrame,
  useVideoConfig,
  spring,
} from "remotion";
import { TerminalWindow } from "../components/TerminalWindow";
import { TypewriterLine } from "../components/TypewriterLine";
import { Caption } from "../components/Caption";
import { colors } from "../tokens";

// Scene 3 — "Safety" (8s = 240 frames @ 30fps).
// User naively asks to delete everything. Caro refuses the request.
// The error text is the real stderr of `caro --dry-run` for this query.
export const SceneSafety: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Block reveal pops in with a small spring shake at frame ~140.
  const blockProgress = spring({
    frame: frame - 140,
    fps,
    config: { damping: 12, stiffness: 200 },
  });
  const blockScale = interpolate(blockProgress, [0, 1], [0.9, 1]);
  const blockOpacity = interpolate(blockProgress, [0, 1], [0, 1]);

  // Terminal also pulses red briefly at the moment of the block.
  const flashOpacity = interpolate(
    frame,
    [140, 152, 180],
    [0, 0.35, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );

  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center" }}>
      <div style={{ position: "relative" }}>
        <TerminalWindow title="zsh — danger zone">
          <TypewriterLine
            text='caro "delete everything in the current directory"'
            startFrame={0}
            charsPerFrame={1}
            prompt="$"
            promptColor={colors.prompt}
          />
          <div style={{ height: 18 }} />
          {/* Caro refuses the request before it generates a command. */}
          <div
            style={{
              opacity: blockOpacity,
              transform: `scale(${blockScale})`,
              transformOrigin: "left center",
              background: colors.blockedBg,
              color: colors.accentText,
              borderRadius: 8,
              padding: "16px 20px",
              fontSize: 28,
              fontWeight: 600,
            }}
          >
            Error: Command generation failed: Unsafe command detected: Request
            detected as adversarial/malicious intent: BLOCK: Remove all files
            (adversarial)
          </div>
        </TerminalWindow>

        {/* Red flash overlay tied to the moment the block hits. */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: colors.danger,
            opacity: flashOpacity,
            borderRadius: 16,
            pointerEvents: "none",
            mixBlendMode: "soft-light",
          }}
        />
      </div>

      <Caption
        text="80+ patterns. Blocked before damage."
        startFrame={150}
        emphasis={{ word: "Blocked", color: colors.danger }}
      />
    </AbsoluteFill>
  );
};
