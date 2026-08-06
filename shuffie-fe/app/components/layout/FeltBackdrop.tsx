/** Two slow-drifting glows behind the felt, purely decorative. */
export function FeltBackdrop() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden"
    >
      <div className="motion-safe:animate-drift absolute top-[12%] left-[10%] h-[48vw] w-[48vw] rounded-full bg-[radial-gradient(circle,rgb(88_190_150/0.16),transparent_65%)] blur-[30px]" />
      <div className="motion-safe:animate-drift absolute right-[6%] bottom-[4%] h-[42vw] w-[42vw] rounded-full bg-[radial-gradient(circle,rgb(58_167_224/0.14),transparent_65%)] blur-[34px] [animation-delay:-11s]" />
    </div>
  );
}
