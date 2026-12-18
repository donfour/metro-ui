import { useState, useRef, useEffect } from "react";
import { Button } from "../components/ui/button";
import { Camera, SwitchCamera, Images } from "lucide-react";
import { AppBar, AppBarButton } from "../components/ui/app-bar";
import { initialPhotos, go } from "./data";

async function database() {
  return new Promise<IDBDatabase>((resolve, reject) => {
    const r = indexedDB.open("metro-phone-media", 1);
    r.onupgradeneeded = () =>
      r.result.createObjectStore("photos", { autoIncrement: true });
    r.onsuccess = () => resolve(r.result);
    r.onerror = () => reject(r.error);
  });
}
export function usePhotos() {
  const [local, set] = useState<{ id: number; url: string }[]>([]);
  const [error, fail] = useState("");
  const urls = useRef(new Set<string>());
  function entry(id: number, b: Blob) {
    const url = URL.createObjectURL(b);
    urls.current.add(url);
    return { id, url };
  }
  useEffect(() => {
    let active = true;
    database()
      .then((db) => {
        const c = db.transaction("photos").objectStore("photos").openCursor(),
          values: typeof local = [];
        c.onsuccess = () => {
          if (!active) return;
          const cur = c.result;
          if (cur) {
            values.push(entry(Number(cur.key), cur.value));
            cur.continue();
          } else set(values);
        };
        db.close();
      })
      .catch(() => fail("Device storage is unavailable."));
    return () => {
      active = false;
      urls.current.forEach((u) => URL.revokeObjectURL(u));
      urls.current.clear();
    };
  }, []);
  async function update(photo: Blob | number) {
    fail("");
    try {
      if (typeof photo !== "number") {
        if (!photo.type.startsWith("image/")) throw Error();
        const bitmap = await createImageBitmap(photo);
        bitmap.close();
      }
      const db = await database();
      const id = await new Promise<number>((resolve, reject) => {
        const tx = db.transaction("photos", "readwrite"),
          store = tx.objectStore("photos");
        const req =
          typeof photo === "number"
            ? store.delete(local[photo - initialPhotos.length].id)
            : store.add(photo);
        tx.oncomplete = () => resolve(Number(req.result));
        tx.onabort = () => reject(tx.error);
        db.close();
      });
      if (typeof photo === "number") {
        const i = photo - initialPhotos.length,
          old = local[i];
        set((list) => list.filter((it) => it.id !== old.id));
        setTimeout(() => {
          URL.revokeObjectURL(old.url);
          urls.current.delete(old.url);
        }, 1500);
      } else {
        const record = entry(id, photo);
        set((list) => [...list, record]);
      }
      go("Photos");
      return true;
    } catch {
      fail(
        "Unable to save changes. Check the image and available device storage.",
      );
      return false;
    }
  }
  return {
    photos: [...initialPhotos, ...local.map((p) => p.url)],
    update,
    error,
  };
}
export function CameraView({
  save,
  error,
  active,
}: {
  save: (b: Blob) => void;
  error: string;
  active: boolean;
}) {
  const video = useRef<HTMLVideoElement>(null),
    file = useRef<HTMLInputElement>(null);
  const [mode, face] = useState(""),
    [problem, fail] = useState(""),
    [ready, setReady] = useState(false);
  useEffect(() => {
    if (!mode || !active) return;
    let stop = false,
      stream: MediaStream | undefined;
    const el = video.current!;
    setReady(false);
    fail("");
    async function start() {
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: { ideal: mode } },
          audio: false,
        });
        if (stop) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        el.srcObject = stream;
        await el.play();
        if (!stop) setReady(true);
      } catch {
        if (!stop) {
          face("");
          fail("Camera unavailable. Allow camera access or choose a photo.");
        }
      }
    }
    start();
    function hide() {
      if (document.hidden) face("");
    }
    document.addEventListener("visibilitychange", hide);
    return () => {
      stop = true;
      stream?.getTracks().forEach((t) => t.stop());
      el.srcObject = null;
      document.removeEventListener("visibilitychange", hide);
    };
  }, [mode, active]);
  function shutter() {
    const el = video.current!;
    const canvas = document.createElement("canvas");
    canvas.width = el.videoWidth;
    canvas.height = el.videoHeight;
    if (!canvas.width) return;
    canvas.getContext("2d")!.drawImage(el, 0, 0);
    canvas.toBlob(
      (blob) => {
        if (blob) {
          face("");
          save(blob);
        }
      },
      "image/jpeg",
      0.92,
    );
  }
  return (
    <>
      <h1 data-metro-item>camera</h1>
      <video
        data-metro-item
        hidden={!mode}
        className="w-full max-h-[48dvh] object-contain bg-black"
        ref={video}
        muted
        playsInline
      />
      {!mode && (
        <>
          <Camera data-metro-item size={90} className="my-10" />
          <p data-metro-item>
            Take a photo or add one from your device. Photos stay in this
            browser.
          </p>
        </>
      )}
      <p role="status">{problem || error}</p>
      <input
        type="file"
        hidden
        accept="image/*"
        ref={file}
        onChange={(e) => {
          const img = e.target.files?.[0];
          if (img) save(img);
          e.target.value = "";
        }}
      />
      <AppBar data-metro-item className="mt-6">
        <AppBarButton
          label={mode ? "capture" : "open camera"}
          disabled={!!mode && !ready}
          onClick={() => (mode ? shutter() : face("environment"))}
        >
          <Camera />
        </AppBarButton>
        {mode && (
          <AppBarButton
            label="switch camera"
            onClick={() => face(mode === "user" ? "environment" : "user")}
          >
            <SwitchCamera />
          </AppBarButton>
        )}
        <AppBarButton label="add photo" onClick={() => file.current?.click()}>
          <Images />
        </AppBarButton>
      </AppBar>
      {mode && <Button onClick={() => face("")}>cancel</Button>}
    </>
  );
}
