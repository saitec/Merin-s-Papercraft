import { Component, Suspense, useEffect, useRef } from "react";
import { useThree } from "@react-three/fiber";
import People from "./models/Moving_Characters";
import Winter from "./models/Scene_1_Winter";
import Spring from "./models/Scene_2_Spring";
import Summer from "./models/Scene_3_Summer";
import Fall from "./models/Scene_4_Fall";
import { PARTS } from "./parts";
import { forget, useRoomPart } from "./utils/assets";
import { view } from "./realism/view";
import { useRoomStore } from "../store/useRoomStore";
import { useExperienceStore } from "../store/useExperienceStore";

// The four quarters of the room and the people in it. Each is loaded, put on the graphics chip one
// picture per frame, lit, and only then shown, so nothing ever stutters or flashes in half-built.
// One that can't be fetched is tried again later; the rest of the room carries on without it.

const MODELS = { winter: Winter, spring: Spring, summer: Summer, fall: Fall, people: People };
const frame = () => new Promise((r) => requestAnimationFrame(r));

const Part = ({ name }) => {
  const root = useRef();
  const { gl, scene, camera } = useThree();
  const { maps } = useRoomPart(name, PARTS[name]);
  const Model = MODELS[name];
  useEffect(() => {
    let gone = false;
    (async () => {
      for (const m of maps) {
        gl.initTexture(m);
        await frame();
        if (gone) return;
      }
      root.current.visible = true;
      view.relight?.();
      const room = useRoomStore.getState();
      room.partDone(name);
      if (useExperienceStore.getState().isSceneReady || !["winter", "people"].every((p) => useRoomStore.getState().up.includes(p))) return;
      await Promise.race([gl.compileAsync(scene, camera).catch(() => {}), new Promise((r) => setTimeout(r, 4000))]);
      if (!gone) useExperienceStore.getState().setIsSceneReady(true);
    })();
    return () => {
      gone = true;
    };
  }, [name, maps, gl, scene, camera]);
  return (
    <group ref={root} visible={false}>
      <Model />
    </group>
  );
};

class Again extends Component {
  state = { failed: false, n: 0 };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch(e) {
    const { name } = this.props;
    console.warn(`Room: ${name} is late`, e);
    const room = useRoomStore.getState();
    // nothing to show at all: carry on with pictures
    if (!useExperienceStore.getState().isExperienceReady && ++this.tries > 1) return room.useStills();
    room.partDone(name, false);
    this.retry = () => {
      clearTimeout(this.timer);
      window.removeEventListener("online", this.retry);
      forget(name, PARTS[name]);
      this.setState((s) => ({ failed: false, n: s.n + 1 }));
    };
    this.timer = setTimeout(this.retry, useExperienceStore.getState().isExperienceReady ? 6000 : 1500);
    window.addEventListener("online", this.retry);
  }
  tries = 0;
  componentWillUnmount() {
    clearTimeout(this.timer);
    window.removeEventListener("online", this.retry);
  }
  render() {
    return this.state.failed ? null : <Suspense fallback={null} key={this.state.n}>{this.props.children}</Suspense>;
  }
}

const Room = () => {
  const open = useRoomStore((s) => s.open);
  return open.map((name) => (
    <Again key={name} name={name}>
      <Part name={name} />
    </Again>
  ));
};

export default Room;
