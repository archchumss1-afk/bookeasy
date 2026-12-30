import { formatDuration, formatPrice } from '../../utils/date.js';

export default function ServicePicker({ services, value, onChange }) {
  return (
    <fieldset>
      <legend className="sr-only">Service</legend>
      <div className="space-y-2">
        {services.map((service) => (
          <label
            key={service._id}
            className="flex cursor-pointer items-start gap-3 rounded-md border border-line p-3 has-[:checked]:border-pine has-[:checked]:bg-pine-tint"
          >
            <input
              type="radio"
              name="service"
              value={service._id}
              checked={value === service._id}
              onChange={() => onChange(service._id)}
              className="mt-1 accent-pine"
            />
            <span className="flex flex-1 flex-wrap items-baseline justify-between gap-x-4">
              <span>
                <span className="block font-medium">{service.name}</span>
                {service.description && <span className="block text-sm text-ink-soft">{service.description}</span>}
              </span>
              <span className="text-sm text-ink-soft tabular-nums">
                {formatDuration(service.durationMinutes)}, {formatPrice(service.price)}
              </span>
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
