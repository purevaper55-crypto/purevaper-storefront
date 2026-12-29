const P = {
  x: "M6 6l12 12M18 6L6 18", heart: "M12 20S4 15 4 9.200A4.200 4.200 0 0 1 12 7a4.200 4.200 0 0 1 8 2.200C20 15 12 20 12 20z", find: "M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14M16 16l5 5", plus: "M12 5v14M5 12h14", minus: "M5 12h14", left: "M15 5l-7 7 7 7", right: "M9 5l7 7-7 7", down: "M6 9l6 6 6-6", tick: "M4 12.500l5 5L20 6.500",
  zoom: "M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14M16 16l5 5M11 8v6M8 11h6", tune: "M4 7h9M17 7h3M4 17h3M11 17h9M15 9.500a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5M9 19.500a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5",
  truck: "M2 6h11v10H2zM13 9h4l4 4v3h-8M6.5 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4M17 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4", back: "M4 9h11a5 5 0 0 1 0 10H8M4 9l4-4M4 9l4 4", chat: "M4 5h16v11H9l-5 4z",
};
export const Svg = ({ n }: { n: keyof typeof P }) => <svg className="i" viewBox="0 0 24 24" aria-hidden="true"><path d={P[n]} /></svg>;
