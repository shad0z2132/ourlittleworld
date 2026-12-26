export const stages = [
  "Adunăm amintirile noastre...",
  "Redescoperim momentele frumoase...",
  "Așezăm sentimentele printre pagini...",
  "Pregătim ceva scris din suflet...",
  "E timpul să descoperi povestea noastră.",
];

export default function BookLoader({ progress = 0, startMusic }: { progress?: number; startMusic?: () => void }) {
  return (
    <div className="bookLoader">
      <div className="loaderBook" aria-hidden="true">
        <span>G &amp; P</span><i>♥</i>
      </div>
      <p className="loaderNote">Dacă aș putea să îți ofer toate gândurile mele, toate sentimentele și toate cuvintele pe care uneori nu știu să ți le spun, probabil ar arăta așa…</p>
      <div className="loaderStatus">
        <progress aria-label="Deschiderea poveștii" max={100} value={progress} />
        <small>{stages[Math.floor(progress / 25)]}</small>
        {startMusic && <button className="loaderMusic" onClick={startMusic}>♫ Pornește muzica</button>}
      </div>
    </div>
  );
}
