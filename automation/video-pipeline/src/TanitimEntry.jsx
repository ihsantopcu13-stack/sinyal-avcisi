import { registerRoot, Composition } from "remotion";
import { TanitimReel, TOTAL_FRAMES } from "./TanitimReel.jsx";

// Ayrı entry — Root.jsx'e dokunmadan tanıtım Reel'ini render etmek için.
const TanitimRoot = () => (
  <Composition id="TanitimReel" component={TanitimReel} fps={30} width={1080} height={1920} durationInFrames={TOTAL_FRAMES} />
);

registerRoot(TanitimRoot);
