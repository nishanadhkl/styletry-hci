export default function MannequinControls({ options, gender, setGender, shapes, shape, setShape }) {
  return (
    <div className="mannequin-options">
      {options.length > 1 && <div role="group" aria-label="Mannequin">
        {options.map(([key, { label }]) =>
          <button key={key} aria-pressed={gender === key} onClick={() => setGender(key)}>{label}</button>)}
      </div>}
      <div role="group" aria-label="Mannequin shape">
        {Object.entries(shapes).map(([key, { label }]) =>
          <button key={key} aria-pressed={shape === key} onClick={() => setShape(key)}>{label}</button>)}
      </div>
    </div>
  );
}
