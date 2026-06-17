import L from 'leaflet'

/** Ronde marker met een emoji/letter erin, in een gekozen kleur. */
export function pinIcon(content: string, color: string): L.DivIcon {
  return L.divIcon({
    className: 'kazou-pin',
    html: `<div style="
      background:${color};
      width:30px;height:30px;border-radius:50% 50% 50% 0;
      transform:rotate(-45deg);
      border:2px solid #fff;
      box-shadow:0 1px 4px rgba(0,0,0,.4);
      display:flex;align-items:center;justify-content:center;">
      <span style="transform:rotate(45deg);font-size:14px;line-height:1;">${content}</span>
    </div>`,
    iconSize: [30, 30],
    iconAnchor: [15, 30],
    popupAnchor: [0, -28],
  })
}

/** Pulserende stip voor de eigen / team-locatie. */
export function dotIcon(color: string): L.DivIcon {
  return L.divIcon({
    className: 'kazou-dot',
    html: `<div style="
      background:${color};
      width:18px;height:18px;border-radius:50%;
      border:3px solid #fff;
      box-shadow:0 0 0 4px ${color}55;"></div>`,
    iconSize: [18, 18],
    iconAnchor: [9, 9],
    popupAnchor: [0, -10],
  })
}
