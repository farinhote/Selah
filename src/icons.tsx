const paths = {
  Globe:
    'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M2 12h20M12 2c-6 5-6 15 0 20 6-5 6-15 0-20Z',
  Home: 'M3 10 12 3l9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1Z',
  Explore: 'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0 M16 8l-2 6-6 2 2-6Z',
  Saved: 'M6 3h12q1 0 1 1v17l-7-5-7 5V4q0-1 1-1Z',
  Moon: 'M21 14A9 9 0 0 1 10 3a9 9 0 1 0 11 11Z',
  Grateful:
    'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0 M12 1v3m0 16v3M1 12h3m16 0h3M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2',
  Anxious:
    'M2 7q3-3 7 0t7 0q3-2 6-1M2 12q3-3 7 0t7 0q3-2 6-1M2 17q3-3 7 0t7 0q3-2 6-1',
  Lost: 'M12 22c-2-3-8-7-8-12a8 8 0 0 1 16 0c0 5-6 9-8 12Z M15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
  Lonely:
    'M12 21C9 18 2 14 2 8a5.4 5.4 0 0 1 10-2 5.4 5.4 0 0 1 10 2c0 6-7 10-10 13Z',
  Tired: 'M6 18a5 5 0 0 1-.5-10 7 7 0 0 1 13 2 4 4 0 0 1-.5 8Z',
  More: 'M5 12h.2m6.8 0h.2m6.8 0h.2',
  Lock: 'M6 10h12q2 0 2 2v8H4v-8q0-2 2-2ZM8 10V7a4 4 0 0 1 8 0v3M12 14v2',
  Spark: 'M10 4Q11 12 19 13 11 14 10 22 9 14 1 13 9 12 10 4ZM19 1v7m-3.5-3.5h7',
  Arrow: 'M4 12h16m-7-7 7 7-7 7',
  Next: 'M9 5l7 7-7 7',
  Close: 'M5 5l14 14m0-14L5 19',
  Book: 'M12 6Q8 3 2 5v14q6-2 10 1 4-3 10-1V5q-6-2-10 1v14',
  Trash: 'M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7m4-7v7',
  Chat: 'M21 11a9 8 0 0 1-12 8l-6 2 1-6a9 8 0 1 1 17-4Z',
}
export function Icon({
  name,
  size = 19,
  filled = false,
}: {
  name: keyof typeof paths
  size?: number
  filled?: boolean
}) {
  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill={filled ? 'currentColor' : 'none'}
      stroke="currentColor"
      strokeWidth={name === 'More' ? 3 : 1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={paths[name]} />
    </svg>
  )
}
export function Logo() {
  return (
    <svg
      aria-hidden="true"
      width="42"
      height="38"
      viewBox="0 0 48 40"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
    >
      {Array.from({ length: 13 }, (_, i) => (
        <path
          key={i}
          d={i % 2 ? 'M24 7V11' : 'M24 3V11'}
          transform={'rotate(' + (i * 14 - 84) + ' 24 25)'}
        />
      ))}
      <path d="M14 25a10 10 0 0 1 20 0M3 26q10-2 21 3 11-5 21-3M5 31q9-1 19 4 10-5 19-4" />
    </svg>
  )
}
