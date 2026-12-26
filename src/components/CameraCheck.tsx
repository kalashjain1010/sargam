import { useEffect, useRef, useState } from "react";
import { cameraFinding } from "../teacher.ts";

export function CameraCheck({ onFinding }: { onFinding: (line: string) => void }) {
  const video = useRef<HTMLVideoElement>(null);
  const [on, setOn] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!on) return;
    let stream: MediaStream | null = null;
    let timer = 0;
    let last: ImageData | null = null;
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d", { willReadFrequently: true });

    void navigator.mediaDevices
      .getUserMedia({ video: { facingMode: "user" }, audio: false })
      .then((next) => {
        stream = next;
        if (video.current) {
          video.current.srcObject = next;
          void video.current.play();
        }
        timer = window.setInterval(() => {
          const node = video.current;
          if (!node || !ctx || node.videoWidth < 2) return;
          canvas.width = 64;
          canvas.height = 48;
          ctx.drawImage(node, 0, 0, 64, 48);
          const frame = ctx.getImageData(0, 0, 64, 48);
          let bright = 0;
          let motion = 0;
          for (let i = 0; i < frame.data.length; i += 4) {
            const value = ((frame.data[i] ?? 0) + (frame.data[i + 1] ?? 0) + (frame.data[i + 2] ?? 0)) / 3;
            bright += value;
            if (last) {
              const prev = ((last.data[i] ?? 0) + (last.data[i + 1] ?? 0) + (last.data[i + 2] ?? 0)) / 3;
              motion += Math.abs(value - prev);
            }
          }
          const pixels = frame.data.length / 4;
          last = frame;
          const finding = cameraFinding({ bright: bright / pixels, motion: motion / pixels });
          onFinding(`${finding.line} ${finding.fix}`);
        }, 1200);
      })
      .catch(() => {
        setError("The camera stayed off. The lesson still works from the screen and, if you want, the mic.");
        setOn(false);
      });

    return () => {
      window.clearInterval(timer);
      stream?.getTracks().forEach((track) => track.stop());
    };
  }, [on, onFinding]);

  return (
    <div className="camera-check">
      <button type="button" className={`btn ${on ? "secondary" : ""}`} onClick={() => setOn((value) => !value)}>
        {on ? "Turn camera off" : "Let the camera look"}
      </button>
      {error ? <p className="why">{error}</p> : null}
      <video ref={video} className={on ? "camera-view" : "camera-view is-off"} muted playsInline />
      <p className="tiny muted">Camera stays in this browser. It can say the hands are out of view. It will not name a fret.</p>
    </div>
  );
}
