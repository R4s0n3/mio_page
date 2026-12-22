import HoloLiquidStage from "@/components/holo-liquid-stage";

export default function AsciiAccent({
  className = "",
}: {
  className?: string;
}) {
  return (
    <div className={`w-full ${className}`}>
      <HoloLiquidStage variant="ribbon" />
    </div>
  );
}
