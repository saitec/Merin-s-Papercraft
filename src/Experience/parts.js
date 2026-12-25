// The room in the order it is unpacked: the quarter you start in first, then the way the tour
// walks. Asking for a stop further on moves its quarter to the front of the queue.
export const PARTS = {
  winter: ["Scene_1_Winter_1", "Scene_1_Winter_2", "Scene_1_Winter_3", "Scene_1_Winter_4"],
  spring: ["Scene_2_Spring_1", "Scene_2_Spring_2", "Scene_2_Spring_3", "Scene_2_Spring_4"],
  summer: ["Scene_3_Summer_1", "Scene_3_Summer_2", "Scene_3_Summer_3", "Scene_3_Summer_4"],
  fall: ["Scene_4_Fall_1", "Scene_4_Fall_2", "Scene_4_Fall_3"],
  people: ["Moving_Characters_1"],
};
const SPAN = [["winter", 0.235], ["spring", 0.43], ["summer", 0.66], ["fall", 1]];
export const partOf = (stop) => SPAN.find(([, to]) => stop.p < to)[0];
