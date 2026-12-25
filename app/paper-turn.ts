/** Roll a sheet over the already mounted destination. Only the paper edge
 * and its shadow are redrawn. The photograph and type stay in the DOM. */
export function turnPaper(
  current: HTMLElement,
  commit: () => void,
  backward: boolean,
) {
  const box = current.getBoundingClientRect();
  const scene = current.parentElement!;
  const scroll = current.querySelector(".readingArea")?.scrollTop ?? 0;
  const mobile = matchMedia("(max-width:940px)").matches;
  commit();
  const next = document.querySelector<HTMLElement>(".reader .chapter");
  if (!next) return () => {};
  const nextBox = next.getBoundingClientRect();
  const sheet = backward ? (next.cloneNode(true) as HTMLElement) : current;
  const rect = backward ? nextBox : box;
  const { width: w, height: h } = rect;
  const layer = document.createElement("div");
  layer.className = "paperMotion";
  layer.inert = true;
  layer.setAttribute("aria-hidden", "true");
  const surface = document.createElement("div");
  surface.className = scene.className;
  surface.style.cssText =
    "display:block;position:absolute;inset:0;padding:0;min-height:0;height:100%;background:none;pointer-events:none";
  const setBox = (el: HTMLElement, width: number, height: number) => {
    Object.assign(el.style, {
      position: "absolute",
      inset: "0",
      width: width + "px",
      height: height + "px",
      minHeight: "0",
      maxWidth: "none",
      margin: "0",
      animation: "none",
    });
  };
  Object.assign(layer.style, {
    left: rect.left + "px",
    top: rect.top + "px",
    width: w + "px",
    height: h + "px",
  });
  setBox(sheet, w, h);
  surface.append(sheet);
  layer.append(surface);
  const oldSurface = backward
    ? (surface.cloneNode(false) as HTMLElement)
    : null;
  if (oldSurface) {
    setBox(current, w, h);
    oldSurface.append(current);
    layer.prepend(oldSurface);
  }
  next.closest(".winter")!.append(layer);
  const area = current.querySelector(".readingArea");
  if (area) area.scrollTop = scroll;
  const ns = "http://www.w3.org/2000/svg";
  const curl = document.createElementNS(ns, "svg");
  curl.setAttribute("viewBox", `0 0 ${w} ${h}`);
  curl.innerHTML =
    '<defs><linearGradient id="paper-curl-tone"><stop stop-color="#aa8764"/><stop offset=".18" stop-color="#e4cda6"/><stop offset=".53" stop-color="#fffae9"/><stop offset=".83" stop-color="#f6e8cd"/><stop offset="1" stop-color="#b69a77"/></linearGradient><linearGradient id="paper-curl-shade"><stop stop-color="#422514" stop-opacity=".34"/><stop offset="1" stop-color="#422514" stop-opacity="0"/></linearGradient></defs><path fill="url(#paper-curl-shade)"/><path fill="url(#paper-curl-tone)"/>';
  layer.append(curl);
  const [shadow, paper] = curl.querySelectorAll("path");
  let frame = 0;
  const start = performance.now();
  function draw(now: number) {
    const t = Math.min(1, Math.max(0, (now - start) / 820));
    const eased = t * t * (3 - 2 * t);
    const p = backward ? 1 - eased : eased;
    const wave = Math.sin(Math.PI * p);
    const spine = mobile ? 0 : w / 2;
    const edge = w - (w - spine) * p;
    const tilt = Math.min(h * 0.1, w * 0.13) * wave;
    const top = edge + tilt * 0.46,
      bottom = edge - tilt * 0.54;
    const reach = mobile ? w * 0.28 * wave : (w / 2) * p;
    const lip = Math.min(w * 0.14, 80) * wave;
    const backTop = top - reach,
      backBottom = bottom - reach - lip * 0.32;
    const yLift = Math.min(24, h * 0.045) * wave;
    surface.style.clipPath = `polygon(0 0,${top}px 0,${bottom}px 100%,0 100%)`;
    if (!mobile && p > 0.5)
      surface.style.clipPath = `polygon(0 0,${w * (1 - p)}px 0,${w * (1 - p)}px 100%,0 100%)`;
    shadow.setAttribute(
      "d",
      `M${top} 0 l${lip} 0 L${bottom + lip} ${h} H${bottom}Z`,
    );
    paper.setAttribute(
      "d",
      `M${top},0 Q${top - reach * 0.45},${-yLift} ${backTop},${yLift * 0.3} L${backBottom},${h - yLift * 0.3} Q${bottom - reach * 0.45},${h + yLift} ${bottom},${h} Z`,
    );
    if (!mobile) paper.style.opacity = String(Math.min(1, (1 - p) * 6));
    if (t < 1) frame = requestAnimationFrame(draw);
    else layer.remove();
  }
  draw(start);
  return () => {
    cancelAnimationFrame(frame);
    layer.remove();
  };
}
