import { staticFile } from "remotion";

let promise: Promise<void> | null = null;

/**
 * Loads the local woff2 files once, so renders never wait on a network font.
 * Components call `ensureFonts()` inside a delayRender handle.
 */
export const ensureFonts = (): Promise<void> => {
  if (promise) {
    return promise;
  }
  promise = (async () => {
    if (typeof document === "undefined" || !document.fonts) {
      return;
    }
    const faces = [
      new FontFace("Anton", `url(${staticFile("fonts/Anton.woff2")}) format("woff2")`, {
        weight: "400",
      }),
      new FontFace(
        "Inter",
        `url(${staticFile("fonts/Inter.woff2")}) format("woff2")`,
        { weight: "100 900" },
      ),
    ];
    await Promise.all(
      faces.map(async (face) => {
        await face.load();
        document.fonts.add(face);
      }),
    );
    await document.fonts.ready;
  })();
  return promise;
};
