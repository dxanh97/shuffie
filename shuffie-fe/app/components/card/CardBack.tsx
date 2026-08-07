import { REF_W } from "~/lib/constants";

/**
 * The back reuses the front's chassis exactly — same size, radii, padding,
 * border and shadow — so a flip never shifts the silhouette. Only the well
 * differs: a diagonal weave filling it edge to edge, with no mark of any kind.
 */
export function CardBack({ width }: { width: number }) {
  const k = width / REF_W;
  /* the band scales with the card like every other measurement; scaling the
     pattern on its own would read as a different design at each size */
  const band = 10 * k;

  return (
    <div
      className="absolute inset-0 box-border rotate-y-180 bg-card-rim backface-hidden"
      style={{ borderRadius: 20 * k, padding: 7 * k }}
    >
      <div
        className="box-border h-full w-full border-card-line bg-card-face"
        style={{
          borderRadius: 14 * k,
          borderWidth: Math.max(1, 3 * k),
          padding: 9 * k,
        }}
      >
        <div
          className="h-full w-full overflow-hidden bg-card-well"
          style={{
            borderRadius: 8 * k,
            boxShadow: `inset 0 0 0 ${Math.max(1, 2 * k)}px rgb(0 0 0 / 0.55)`,
            backgroundImage: `repeating-linear-gradient(45deg, var(--color-card-well) 0 ${band}px, var(--color-card-weave) ${band}px ${band * 2}px)`,
            /* anchored, so the stripe phase matches across a fanned hand */
            backgroundPosition: "0 0",
          }}
        />
      </div>
    </div>
  );
}
