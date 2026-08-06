import { REF_W } from "~/lib/constants";

/** The shared back: a cross-hatched well with a single diamond. */
export function CardBack({ width }: { width: number }) {
  const k = width / REF_W;
  const line = Math.max(1, 2 * k);
  const step = Math.max(4, 7 * k);

  return (
    <div
      className="bg-card-rim absolute inset-0 box-border rotate-y-180 backface-hidden"
      style={{ borderRadius: 20 * k, padding: 7 * k }}
    >
      <div
        className="border-card-line bg-card-face box-border h-full w-full"
        style={{
          borderRadius: 14 * k,
          borderWidth: Math.max(1, 3 * k),
          padding: 9 * k,
        }}
      >
        <div
          className="bg-card-well relative h-full w-full overflow-hidden"
          style={{
            borderRadius: 8 * k,
            boxShadow: `inset 0 0 0 ${Math.max(1, 2 * k)}px rgb(0 0 0 / 0.55)`,
            backgroundImage: [
              `repeating-linear-gradient(45deg, rgb(243 242 238 / 0.08) 0 ${line}px, transparent ${line}px ${step}px)`,
              `repeating-linear-gradient(-45deg, rgb(0 0 0 / 0.32) 0 ${line}px, transparent ${line}px ${step}px)`,
            ].join(", "),
          }}
        >
          <div
            className="border-card-line/55 absolute top-1/2 left-1/2 rotate-45 border-solid"
            style={{
              width: 62 * k,
              height: 62 * k,
              marginLeft: -31 * k,
              marginTop: -31 * k,
              borderWidth: Math.max(1, 5 * k),
              borderRadius: 6 * k,
            }}
          />
        </div>
      </div>
    </div>
  );
}
