// src/components/InputField.jsx
export default function InputField({ field, value, onChange, error }) {
  const baseClass = `input-field ${error ? 'border-red-500/60 focus:border-red-500 focus:shadow-red-500/10' : ''}`;

  return (
    <div className="flex flex-col gap-1.5">
      <label className="text-sm font-medium text-[#94a3b8]">
        {field.label}
        {field.required && <span className="text-cyan-400 ml-1">*</span>}
      </label>

      {field.type === 'number' && (
        <input
          type="number"
          className={baseClass}
          min={field.min}
          max={field.max}
          step={field.step}
          placeholder={field.placeholder}
          value={value ?? ''}
          onChange={(e) => onChange(e.target.value)}
        />
      )}

      {field.type === 'select' && (
        <select
          className={`${baseClass} select`}
          value={value ?? ''}
          onChange={(e) => onChange(e.target.value)}
        >
          <option value="">Select an option…</option>
          {field.options.map((opt) => (
            <option key={opt} value={opt}>{opt}</option>
          ))}
        </select>
      )}

      {field.type === 'textarea' && (
        <textarea
          className={`${baseClass} resize-none`}
          rows={4}
          placeholder={field.placeholder}
          maxLength={field.maxLength}
          value={value ?? ''}
          onChange={(e) => onChange(e.target.value)}
        />
      )}

      {field.type === 'slider' && (
        <div>
          <div className="flex justify-between text-xs text-[#64748b] mb-2">
            <span>{field.min}</span>
            <span className="font-semibold text-white text-sm">{value ?? field.defaultValue ?? field.min}</span>
            <span>{field.max}</span>
          </div>
          <input
            type="range"
            min={field.min}
            max={field.max}
            step={field.step}
            value={value ?? field.defaultValue ?? field.min}
            onChange={(e) => onChange(Number(e.target.value))}
          />
        </div>
      )}

      {error && <p className="text-xs text-red-400">{error}</p>}
    </div>
  );
}

