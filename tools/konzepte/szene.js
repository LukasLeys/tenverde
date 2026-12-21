// Kleine Bühne für gerenderte 3D-Szenen: isometrische Kamera, weiches Licht, Schatten.
import * as T from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
export { T, RoundedBoxGeometry };

export function buehne({ hoehe = 20, von = [20, 20, 20], ziel = [0, 0, 0], versatz = [0, 0], sonne = [-9, 18, 8], staerke = 2.6, himmel = '#ffffff', erde = '#c8c8d8', umgebung = 1.5 }) {
  const g = new T.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
  g.setPixelRatio(1.25 * 1.6); g.setSize(1440, 900); g.shadowMap.enabled = true; g.shadowMap.type = T.PCFSoftShadowMap;
  g.domElement.style.cssText = 'position:absolute;inset:0;width:1440px;height:900px'; document.body.prepend(g.domElement);
  const s = new T.Scene(), a = 1440 / 900, k = new T.OrthographicCamera(-hoehe * a / 2, hoehe * a / 2, hoehe / 2, -hoehe / 2, -100, 200);
  k.left -= versatz[0]; k.right -= versatz[0]; k.top -= versatz[1]; k.bottom -= versatz[1]; k.updateProjectionMatrix();
  k.position.set(...von); k.lookAt(...ziel); k.updateMatrixWorld();
  s.add(new T.HemisphereLight(himmel, erde, umgebung));
  const l = new T.DirectionalLight('#fff4e2', staerke); l.position.set(...sonne); l.castShadow = true; l.shadow.mapSize.set(4096, 4096); l.shadow.radius = 5; l.shadow.bias = -0.0004; l.shadow.normalBias = 0.03;
  Object.assign(l.shadow.camera, { left: -22, right: 22, top: 22, bottom: -22, near: -40, far: 80 }); s.add(l);
  const m = (f, o = {}) => new T.MeshStandardMaterial({ color: f, roughness: .72, ...o });
  const setz = (geo, mat, x = 0, y = 0, z = 0, eltern = s) => { const e = new T.Mesh(geo, mat); e.position.set(x, y, z); e.castShadow = e.receiveShadow = true; eltern.add(e); return e; };
  const quader = (b, h, t, mat, x, y, z, eltern, r = 0) => setz(r ? new RoundedBoxGeometry(b, h, t, 4, r) : new T.BoxGeometry(b, h, t), mat, x, y, z, eltern);
  /** Bildpunkt (CSS-Pixel) eines Punktes in der Szene. */
  const punkt = (x, y, z) => { const v = new T.Vector3(x, y, z).project(k); return [(v.x + 1) * 720, (1 - v.y) * 450]; };
  return { g, s, k, m, setz, quader, punkt, zeichne: () => { g.render(s, k); window.wartet = false; } };
}
