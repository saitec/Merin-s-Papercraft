import { Component, Suspense, useEffect, useRef } from "react";
import { useThree } from "@react-three/fiber";
import People from "./models/Moving_Characters";
import Winter from "./models/Scene_1_Winter";
import Spring from "./models/Scene_2_Spring";
import Summer from "./models/Scene_3_Summer";
import Fall from "./models/Scene_4_Fall";
import { PARTS } from "./parts";
import { forget, putPicture, useRoomPart } from "./utils/assets";
import { view } from "./realism/view";
import { useRoomStore } from "../store/useRoomStore";
import { useExperienceStore } from "../store/useExperienceStore";

// The four quarters of the room and the people in it. Each is loaded, lit, and put on the graphics
// chip in small bites, and only then shown, so nothing ever stutters or flashes in half-built.
// One that can't be fetched is tried again later; the rest of the room carries on without it.

const MODELS = { winter: Winter, spring: Spring, summer: Summer, fall: Fall, people: People };
const nap = (ms) => new Promise((r) => setTimeout(r, ms));
const frame = () => new Promise((r) => requestAnimationFrame(r));

const Part = ({ name }) => {
  const root = useRef();
  const { gl, scene } = useThree();
  const { maps } = useRoomPart(name, PARTS[name]);
  const Model = MODELS[name];
  useEffect(() => {
    let gone = false;
    (async () => {
      const later = useExperienceStore.getState().isSceneReady;
      for (const m of maps) {
        await putPicture(gl, m, later, frame);
        await frame();
        if (gone) return;
      }
      const room = useRoomStore.getState();
      if (later) {
        view.relight?.();
        await Promise.race([view.prime?.(root.current), nap(4000)]);
        // the shapes, about as many corners at a time as fit between two frames
        const shapes = new Set();
        root.current?.traverse((o) => o.geometry && shapes.add(o.geometry));
        let bite = [];
        let size = 0;
        for (const g of shapes) {
          if (gone) return;
          bite.push(g);
          size += g.attributes.position.count;
          if (size < 30000) continue;
          await frame();
          view.warm?.(bite);
          bite = [];
          size = 0;
        }
        if (bite.length) view.warm?.(bite);
        // step in while the camera is resting
        while (view.glide !== null && !gone) await frame();
        if (gone) return;
        root.current.visible = true;
        view.nudge?.();
        return room.partDone(name);
      }
      root.current.visible = true;
      view.relight?.();
      room.partDone(name);
      if (!["winter", "people"].every((p) => useRoomStore.getState().up.includes(p))) return;
      await Promise.race([view.prime?.(scene), nap(4000)]);
      if (gone) return;
      view.rehearse?.();
      useExperienceStore.getState().setIsSceneReady(true);
    })();
    return () => {
      gone = true;
    };
  }, [name, maps, gl, scene]);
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
