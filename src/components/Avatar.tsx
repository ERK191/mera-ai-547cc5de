import { useEffect, useRef } from "react";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { VRMLoaderPlugin, VRMUtils, type VRM } from "@pixiv/three-vrm";
import vrmAsset from "@/assets/Mera.vrm.asset.json";

/** mouthLevel: ref with 0..1 mouth openness, updated by the audio analyser */
export default function Avatar({ mouthLevel }: { mouthLevel: React.MutableRefObject<number> }) {
  const mount = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = mount.current!;
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(el.clientWidth, el.clientHeight);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    el.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(28, el.clientWidth / el.clientHeight, 0.1, 20);
    camera.position.set(0, 1.35, 2.2);
    camera.lookAt(0, 1.25, 0);
    scene.add(new THREE.AmbientLight(0xffffff, 0.9));
    const dir = new THREE.DirectionalLight(0xffffff, 1.6);
    dir.position.set(1, 2, 2);
    scene.add(dir);

    let vrm: VRM | null = null;
    const loader = new GLTFLoader();
    loader.register((p) => new VRMLoaderPlugin(p));
    loader.load(vrmAsset.url, (gltf) => {
      vrm = gltf.userData["vrm"] as VRM;
      VRMUtils.rotateVRM0(vrm);
      // relax T-pose arms
      const h = vrm.humanoid;
      const l = h.getNormalizedBoneNode("leftUpperArm");
      const r = h.getNormalizedBoneNode("rightUpperArm");
      if (l) l.rotation.z = 1.2;
      if (r) r.rotation.z = -1.2;
      vrm.lookAt && (vrm.lookAt.target = camera);
      scene.add(vrm.scene);
    });

    const clock = new THREE.Clock();
    let mouth = 0;
    let blinkT = 3;
    let raf = 0;
    const tick = () => {
      raf = requestAnimationFrame(tick);
      const dt = clock.getDelta();
      const t = clock.elapsedTime;
      if (vrm) {
        const em = vrm.expressionManager;
        mouth += (mouthLevel.current - mouth) * 0.4;
        em?.setValue("aa", Math.min(1, mouth));
        blinkT -= dt;
        const blink = blinkT < 0.12 && blinkT > 0 ? 1 : 0;
        if (blinkT < 0) blinkT = 2 + Math.random() * 4;
        em?.setValue("blink", blink);
        em?.setValue("happy", 0.25);
        const spine = vrm.humanoid.getNormalizedBoneNode("spine");
        if (spine) spine.rotation.z = Math.sin(t * 0.8) * 0.03;
        const head = vrm.humanoid.getNormalizedBoneNode("head");
        if (head) head.rotation.y = Math.sin(t * 0.5) * 0.08;
        vrm.update(dt);
      }
      renderer.render(scene, camera);
    };
    tick();

    const onResize = () => {
      renderer.setSize(el.clientWidth, el.clientHeight);
      camera.aspect = el.clientWidth / el.clientHeight;
      camera.updateProjectionMatrix();
    };
    window.addEventListener("resize", onResize);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", onResize);
      renderer.dispose();
      el.removeChild(renderer.domElement);
    };
  }, [mouthLevel]);

  return <div ref={mount} className="h-full w-full" />;
}
