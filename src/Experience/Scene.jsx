import CustomCamera from "./components/CustomCamera";
import StopProps from "./components/StopProps";
import Room from "./Room";
import Show from "./show/Show";
import WallWords from "./words/WallWords";
import Realism from "./realism/Realism";

const Scene = () => (
  <>
    <CustomCamera />
    <Room />
    <WallWords />
    <StopProps />
    <Show />
    <Realism />
  </>
);

export default Scene;
