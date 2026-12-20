export default function PairingChoice({ item, active, disabled, onChoose }) {
  const { product, variant } = item;
  const image = variant.imageUrl || product.imageUrl;
  return (
    <div className="pairing">
      <button disabled={disabled} aria-pressed={active} onClick={() => onChoose(variant)}>
        {image && <img src={image} alt="" />}
        <span>
          <strong>{product.name}</strong> · {variant.size} · {variant.color}
          {active && <b>✓ Selected</b>}
          <b>Rule-based match score {item.score}/100</b>
          <small>{item.explanation}</small>
        </span>
      </button>
      {active && <label>
        {product.name} options
        <select disabled={disabled} value={variant.id}
          onChange={e => onChoose(product.variants.find(v => String(v.id) === e.target.value))}>
          {product.variants.map(v => <option key={v.id} value={v.id}>
            {v.size} · {v.color} · Rs {Number(v.price).toLocaleString('en-IN')}
          </option>)}
        </select>
      </label>}
    </div>
  );
}
