import * as THREE from "three";

// Shared between the camera, the lamps, the plane and the paper moments, once per frame.
export const view = {
  now: 0, // the room's own clock, in ms. A late frame slows it down instead of making things jump (Pacer.jsx)
  gap: 16.7, // how long the last frame really took, and how long it should have
  step: 16.7,
  look: new THREE.Vector3(0, 3, -10), // what the camera looks at
  eye: new THREE.Vector3(),
  free: false, // the visitor is flying the plane
  glide: null, // 0..1 while the camera travels between stops
  from: 0,
  focus: 0, // focus distance, when something nearer than the card has the scene
  shake: 0, // a knock, dies away on its own
  stir: -1e9, // when something was last poked
  busy: false, // something in frame is moving quickly
  cards: {}, // the job cards that spring up in summer
  words: false, // the letters are standing up
  relight: null, // turn whatever was just added into lit card (Realism.jsx)
  nudge: null,
  prime: null, // build the shaders for a new part before anyone sees it
  warm: null, // put its shapes on the graphics chip, a few at a time
  rehearse: null, // draw everything once, behind the opening page
  opened: false, // the letter has already had its moment
  px: 0, // pointer, -1..1
  py: 0,
  touch: false,
  steerAt: -1e9, // when the visitor last steered
  plane: { pos: new THREE.Vector3(0, 3, 0), dir: new THREE.Vector3(1, 0, 0) },
  sending: false,
  dawn: 0, // 0 lamps off .. 1 lamps on (the opening)
  spark: { pos: new THREE.Vector3(), on: 0 }, // a small warm light for whatever glows at this stop
  fire: new THREE.Vector3(0, -50, 0),
};

const UP = new THREE.Vector3(0, 1, 0);
// a stop's own axes: right and up along the card, n out into the room
export const frameOf = (stop) => {
  const { c, n: nn, shift = [0, 0] } = stop.focus;
  const n = nn ? new THREE.Vector3(...nn).normalize() : new THREE.Vector3(-c[0], 0, -c[2]).normalize();
  const right = new THREE.Vector3().crossVectors(UP, n).normalize();
  return { c: new THREE.Vector3(...c), n, right, up: UP, w: stop.focus.w, h: stop.focus.h, shift };
};
