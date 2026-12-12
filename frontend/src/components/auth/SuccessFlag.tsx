import { useId } from 'react';

const CONFETTI = [
  ['#2c54cf', 'M32 30 43 27 39 38Z'],
  ['#f2b04b', 'M50 10 58 14 50 19Z'],
  ['#8fadf7', 'M152 58 163 55 158 67Z'],
  ['#f2b04b', 'M18 62 26 59 25 68Z'],
  ['#5f86e4', 'M144 24 150 16 154 26Z'],
  ['#a9c1f6', 'M150 92 158 94 152 101Z'],
];

/** A flag just planted on the summit: the mountain pops in, the flag unfurls, paper flies. Decorative. */
export default function SuccessFlag() {
  const id = useId();
  return (
    <svg aria-hidden viewBox="0 0 176 136" className="mb-4.5 -ml-7.5 h-34 w-44 overflow-visible">
      <clipPath id={`${id}-disc`}>
        <circle cx="84" cy="80" r="54" />
      </clipPath>
      <linearGradient id={`${id}-sky`} x2="0" y2="1">
        <stop stopColor="#c3d6fd" />
        <stop offset=".8" stopColor="#eef4ff" />
      </linearGradient>
      <g className="animate-pop-in origin-[84px_80px]">
        <circle cx="84" cy="80" r="54" fill={`url(#${id}-sky)`} />
        <g clipPath={`url(#${id}-disc)`}>
          <path fill="#a9c1f6" d="M20 140 44 96 58 82 84 112 108 88 122 80 150 112V140Z" />
          <path fill="#86a5ec" d="M58 82 84 112 70 140H54L61 108ZM122 80 150 112V140H126L130 108Z" />
          <path fill="#5f86e4" d="M28 140 52 104 62 98 78 68 94 92 104 98 136 140Z" />
          <path fill="#2c54cf" d="M78 68 94 92 104 98 136 140H90L84 120 92 106 80 92Z" />
          <path fill="#fff" d="M78 68 66 90 72 88 76 96 81 86 86 94 94 92Z" />
          <path fill="#cfdcfa" d="M78 68 94 92 86 94 81 86Z" />
        </g>
      </g>
      <g className="animate-grow-up origin-[78px_69px]">
        <path d="M78 69V15" className="stroke-night" strokeWidth="3.4" strokeLinecap="round" />
        <g className="animate-unfurl origin-[79px_33px]">
          <path fill="#f7bd60" d="M79.5 14 130 18 119 33H79.5Z" />
          <path fill="#e99f32" d="M79.5 33H119L130 49 79.5 52Z" />
          <path
            d="M90 33.5 97.5 41 110.5 26"
            pathLength={1}
            fill="none"
            stroke="#fff"
            strokeWidth="5.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeDasharray="1"
            className="animate-tick"
          />
        </g>
      </g>
      {CONFETTI.map(([color, d]) => (
        <path key={d} fill={color} d={d} className="animate-burst origin-[84px_60px]" />
      ))}
    </svg>
  );
}
